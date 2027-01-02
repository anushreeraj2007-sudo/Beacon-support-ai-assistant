```javascript
/* ==========================================
   BEACON SUPPORT
   Smart Chat + ZYNOVA Interaction
   DIAGONAL MAGIC SHINE + MESSAGE ANIMATIONS
   ZYNOVA 6.1 🦇💜
   ========================================== */

const $ = id => document.getElementById(id);

const chat = $("chat");
const input = $("input");
const welcome = $("welcome");

const newId = () =>
    Date.now().toString(36) +
    Math.random().toString(36).slice(2);

let session = newId();
let busy = false;
let inputType = "Text";
let retry = null;

let backgroundTimer = null;


// -----------------------------------------
// DIAGONAL SHINE EFFECT
// -----------------------------------------

function backgroundReact(type) {

    const body = document.body;

    if (!body) return;

    body.classList.remove(
        "send-shine",
        "reply-shine"
    );

    // Restart the animation.

    void document.querySelector(".app")?.offsetWidth;

    body.classList.add(
        type === "reply"
            ? "reply-shine"
            : "send-shine"
    );

    clearTimeout(backgroundTimer);

    backgroundTimer = setTimeout(() => {

        body.classList.remove(
            "send-shine",
            "reply-shine"
        );

    }, 1450);

}


// -----------------------------------------
// ZYNOVA SMART EVENTS
// -----------------------------------------

function zynovaReact(eventName, detail = {}) {

    document.dispatchEvent(
        new CustomEvent(eventName, {
            detail,
            bubbles: false
        })
    );

}


// -----------------------------------------
// SHINE EVENT CONNECTION
// -----------------------------------------

document.addEventListener("zynova:chat-sent", () => {

    backgroundReact("send");

});

document.addEventListener("zynova:reply", () => {

    backgroundReact("reply");

});


// -----------------------------------------
// NOTIFICATIONS
// -----------------------------------------

const notice = text => {

    $("notice").textContent = text;

};


// -----------------------------------------
// BUTTON LABELS
// -----------------------------------------

function setButtonLabel(button, label) {

    if (!button) return;

    const span = button.querySelector("span");

    if (span) {
        span.textContent = label;
    }

}


// -----------------------------------------
// RESTART ANIMATION
// -----------------------------------------

function replayAnimation(element, className) {

    if (!element) return;

    element.classList.remove(className);

    void element.offsetWidth;

    element.classList.add(className);

}


// -----------------------------------------
// ADD CHAT MESSAGE
// -----------------------------------------

function add(role, text, time, label, extraClass = "") {

    if (welcome.parentNode) {
        welcome.remove();
    }

    const item = document.createElement("div");

    item.className = "msg " + role;

    if (extraClass) {
        item.classList.add(extraClass);
    }

    const bubble = document.createElement("div");

    bubble.className = "bubble";

    bubble.textContent = text;

    const meta = document.createElement("div");

    meta.className = "meta";

    meta.textContent =
        new Date(time || Date.now()).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        }) +
        (label ? ", " + label : "");


    // -------------------------------------
    // PLAY BUTTON FOR AI RESPONSES
    // -------------------------------------

    if (
        role === "bot" &&
        label !== "typing" &&
        window.speechSynthesis
    ) {

        const play = document.createElement("button");

        play.type = "button";

        play.className = "play-button";

        play.textContent = "▶ Play";

        play.setAttribute(
            "aria-label",
            "Play AI response"
        );

        play.setAttribute(
            "aria-pressed",
            "false"
        );

        play.onclick = () => {

            Voice.toggleSpeech(
                text,
                play,
                notice
            );

        };

        meta.append(play);

    }


    item.append(bubble, meta);

    chat.append(item);


    // -------------------------------------
    // SMOOTH CHAT SCROLL
    // -------------------------------------

    chat.scrollTo({
        top: chat.scrollHeight,
        behavior: "smooth"
    });

    return item;

}


// -----------------------------------------
// SEND MESSAGE TO AI
// -----------------------------------------

async function send(event) {

    event?.preventDefault();

    const message = input.value.trim();

    if (busy) return;

    if (!message) {

        return notice("Please enter a message.");

    }

    Voice.abort();

    Voice.stopSpeaking();

    busy = true;

    const sendButton = $("send");

    const micButton = $("mic");

    sendButton.disabled = true;

    micButton.disabled = true;

    sendButton.classList.add("sending");

    $("form").classList.add("request-active");

    notice("");

    const current = session;

    const kind = inputType;

    const requestId =
        retry?.message === message &&
        retry.kind === kind
            ? retry.id
            : newId();


    // -------------------------------------
    // USER MESSAGE
    // -------------------------------------

    const mine = add(
        "user",
        message,
        Date.now(),
        kind === "Voice" ? "voice" : ""
    );


    // -------------------------------------
    // SEND BUTTON MAGIC ANIMATION
    // -------------------------------------

    replayAnimation(
        sendButton,
        "send-magic"
    );


    // -------------------------------------
    // ZYNOVA SEND ANIMATION + SHINE
    // -------------------------------------

    zynovaReact("zynova:chat-sent", {
        message,
        inputType: kind
    });


    // -------------------------------------
    // AI TYPING INDICATOR
    // -------------------------------------

    const typing = add(
        "bot",
        "Thinking…",
        Date.now(),
        "typing"
    );

    typing.classList.add("typing");

    input.value = "";

    input.classList.remove("input-typing");


    // -------------------------------------
    // API REQUEST
    // -------------------------------------

    try {

        const res = await fetch("/api/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message,
                session_id: current,
                request_id: requestId,
                input_type: kind

            }),

            signal: AbortSignal.timeout(70000)

        });


        const data = await res.json().catch(() => ({}));


        if (!res.ok || !data.reply) {

            throw new Error(
                data.error ||
                "The server returned an error."
            );

        }


        if (current !== session) return;


        // ---------------------------------
        // AI RESPONSE
        // ---------------------------------

        const response = add(
            "bot",
            data.reply,
            data.timestamp || Date.now(),
            "",
            "ai-reply"
        );


        // ---------------------------------
        // ZYNOVA REACTS TO AI RESPONSE
        // Diagonal shine starts here.
        // ---------------------------------

        zynovaReact("zynova:reply", {

            message: data.reply,
            userMessage: message

        });


        // ---------------------------------
        // DATABASE STATUS
        // ---------------------------------

        if (!data.logged) {

            notice(
                "Answered, but this exchange could not be saved to the log."
            );

        }


        $("status").textContent = "AI assistant online";

        retry = null;

        inputType = "Text";


    } catch (err) {

        if (current !== session) return;

        mine.remove();

        input.value = message;

        retry = {
            id: requestId,
            message,
            kind
        };

        $("status").textContent = "Last request failed";

        notice(

            err instanceof TypeError ||
            err.name === "TimeoutError"

                ? "Could not reach the server. Check your connection and press Send again."

                : err.message

        );


    } finally {

        typing.remove();

        if (current === session) {

            busy = false;

            sendButton.disabled = false;

            micButton.disabled = false;

            sendButton.classList.remove("sending");

            $("form").classList.remove("request-active");

            input.focus();

        }

    }

}


// -----------------------------------------
// FORM EVENTS
// -----------------------------------------

$("form").onsubmit = send;


input.onkeydown = event => {

    if (
        event.key === "Enter" &&
        !event.shiftKey &&
        !event.isComposing
    ) {

        send(event);

    }

};


// -----------------------------------------
// INPUT ANIMATION
// -----------------------------------------

input.oninput = () => {

    if (!input.value) {

        inputType = "Text";

        input.classList.remove("input-typing");

        return;

    }

    replayAnimation(input, "input-typing");


    if (inputType !== "Voice") {

        inputType = "Text";

    }

};


// -----------------------------------------
// MICROPHONE BUTTON
// -----------------------------------------

$("mic").onclick = () => {

    Voice.stopSpeaking();

    notice("");

    Voice.listen({

        onText: text => {

            input.value = text.slice(0, 4000);

            inputType = "Voice";

            replayAnimation(
                input,
                "input-typing"
            );

        },

        onError: error => {

            notice(error);

        },

        onState: listening => {

            const mic = $("mic");

            setButtonLabel(
                mic,
                listening ? "Stop" : "Speak"
            );

            mic.setAttribute(
                "aria-pressed",
                String(listening)
            );

            mic.setAttribute(
                "aria-label",
                listening
                    ? "Stop voice input"
                    : "Start voice input"
            );

            mic.classList.toggle(
                "listening",
                listening
            );

            $("status").textContent = listening
                ? "Listening…"
                : "AI assistant ready";

        }

    });

};


// -----------------------------------------
// CLEAR CHAT
// -----------------------------------------

$("clear").onclick = () => {

    session = newId();

    busy = false;

    retry = null;

    inputType = "Text";

    Voice.abort();

    Voice.stopSpeaking();

    input.value = "";

    input.classList.remove("input-typing");

    notice("");


    // -------------------------------------
    // REMOVE ACTIVE SHINE EFFECT
    // -------------------------------------

    clearTimeout(backgroundTimer);

    document.body.classList.remove(
        "send-shine",
        "reply-shine",
        "send-glow",
        "reply-glow"
    );


    // -------------------------------------
    // RESTORE WELCOME SCREEN
    // -------------------------------------

    chat.replaceChildren(welcome);


    // -------------------------------------
    // RESTORE BUTTON STATES
    // -------------------------------------

    $("send").disabled = false;

    $("mic").disabled = false;

    $("send").classList.remove(
        "sending",
        "send-magic"
    );

    $("mic").classList.remove("listening");

    $("form").classList.remove("request-active");


    // -------------------------------------
    // RESTORE MICROPHONE LABEL
    // -------------------------------------

    setButtonLabel(
        $("mic"),
        "Speak"
    );

    $("mic").setAttribute(
        "aria-pressed",
        "false"
    );

    $("mic").setAttribute(
        "aria-label",
        "Start voice input"
    );


    // -------------------------------------
    // RESTORE STATUS
    // -------------------------------------

    $("status").textContent = "AI assistant ready";


    // -------------------------------------
    // WAKE ZYNOVA
    // -------------------------------------

    if (
        window.Zynova &&
        typeof window.Zynova.wake === "function"
    ) {

        window.Zynova.wake();

    }

};


// -----------------------------------------
// INITIALIZATION
// -----------------------------------------

document.addEventListener("DOMContentLoaded", () => {

    $("status").textContent = "AI assistant ready";

});
```