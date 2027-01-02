
/* ==========================================
   BEACON SUPPORT
   Smart Chat + ZYNOVA Interaction
   DIAGONAL MAGIC SHINE + MESSAGE ANIMATIONS
   ZYNOVA 6.3 🦇💜

   FIXES:
   - Text messages work even if voice.js fails.
   - Safe voice-function checks.
   - Improved API error handling.
   - Better network and timeout handling.
   - Preserves Zynova animations and reactions.
   - Preserves retry behaviour.
   - Prevents duplicate form submissions.
   ========================================== */

const $ = id => document.getElementById(id);

const chat = $("chat");
const input = $("input");
const welcome = $("welcome");
const form = $("form");

const newId = () =>
    Date.now().toString(36) +
    Math.random().toString(36).slice(2);

let session = newId();
let busy = false;
let inputType = "Text";
let retry = null;

let backgroundTimer = null;


// -----------------------------------------
// SAFE VOICE FUNCTION
// -----------------------------------------

function voiceCall(method, ...args) {

    try {

        const voice = window.Voice;

        if (
            voice &&
            typeof voice[method] === "function"
        ) {

            return voice[method](...args);

        }

    } catch (error) {

        console.warn(
            "Beacon voice feature error:",
            error
        );

    }

    return null;

}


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

const notice = message => {

    const element = $("notice");

    if (element) {

        element.textContent = message;

    }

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

    if (!chat) {

        throw new Error("Chat container was not found.");

    }

    if (welcome?.parentNode) {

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

            voiceCall(
                "toggleSpeech",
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
// API ERROR MESSAGE
// -----------------------------------------

async function getApiError(response) {

    let data = {};

    try {

        data = await response.json();

    } catch {

        try {

            const text = await response.text();

            if (text) {

                data.error = text.slice(0, 300);

            }

        } catch {

            // Response body unavailable.

        }

    }

    if (!response.ok) {

        return (
            data.error ||
            data.detail ||
            `Server error (${response.status}).`
        );

    }

    if (!data.reply) {

        return (
            data.error ||
            data.detail ||
            "The server did not return an AI response."
        );

    }

    return null;

}


// -----------------------------------------
// SEND MESSAGE TO AI
// -----------------------------------------

async function send(event) {

    event?.preventDefault();

    if (busy) return;

    if (!input) {

        notice("Message input was not found.");

        return;

    }

    const message = input.value.trim();

    if (!message) {

        notice("Please enter a message.");

        return;

    }


    // -------------------------------------
    // SAFE VOICE CLEANUP
    // -------------------------------------

    voiceCall("abort");

    voiceCall("stopSpeaking");


    // -------------------------------------
    // PREPARE REQUEST
    // -------------------------------------

    busy = true;

    const sendButton = $("send");

    const micButton = $("mic");

    if (sendButton) {

        sendButton.disabled = true;

        sendButton.classList.add("sending");

    }

    if (micButton) {

        micButton.disabled = true;

    }

    form?.classList.add("request-active");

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

    let mine = null;

    let typing = null;

    try {

        mine = add(
            "user",
            message,
            Date.now(),
            kind === "Voice" ? "voice" : ""
        );


        // ---------------------------------
        // SEND BUTTON MAGIC ANIMATION
        // ---------------------------------

        replayAnimation(
            sendButton,
            "send-magic"
        );


        // ---------------------------------
        // ZYNOVA SEND ANIMATION + SHINE
        // ---------------------------------

        zynovaReact("zynova:chat-sent", {

            message,
            inputType: kind

        });


        // ---------------------------------
        // AI TYPING INDICATOR
        // ---------------------------------

        typing = add(
            "bot",
            "Thinking…",
            Date.now(),
            "typing"
        );

        typing.classList.add("typing");

        input.value = "";

        input.classList.remove("input-typing");


        // ---------------------------------
        // API REQUEST
        // ---------------------------------

        const controller = new AbortController();

        const timeout = setTimeout(() => {

            controller.abort();

        }, 70000);


        let res;

        try {

            res = await fetch("/api/chat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },

                body: JSON.stringify({

                    message,

                    session_id: current,

                    request_id: requestId,

                    input_type: kind

                }),

                signal: controller.signal

            });

        } finally {

            clearTimeout(timeout);

        }


        // ---------------------------------
        // READ SERVER RESPONSE
        // ---------------------------------

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {

            throw new Error(

                data.error ||
                data.detail ||
                `Server error (${res.status}).`

            );

        }

        if (!data.reply) {

            throw new Error(

                data.error ||
                data.detail ||
                "The server returned an empty AI response."

            );

        }


        // ---------------------------------
        // CHECK CURRENT SESSION
        // ---------------------------------

        if (current !== session) return;


        // ---------------------------------
        // AI RESPONSE
        // ---------------------------------

        add(
            "bot",
            data.reply,
            data.timestamp || Date.now(),
            "",
            "ai-reply"
        );


        // ---------------------------------
        // ZYNOVA REACTS TO AI RESPONSE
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


        // ---------------------------------
        // SUCCESS
        // ---------------------------------

        if ($("status")) {

            $("status").textContent = "AI assistant online";

        }

        retry = null;

        inputType = "Text";


    } catch (err) {

        if (current !== session) return;


        // ---------------------------------
        // REMOVE FAILED USER MESSAGE
        // ---------------------------------

        mine?.remove();

        input.value = message;

        retry = {

            id: requestId,

            message,

            kind

        };


        // ---------------------------------
        // ERROR STATUS
        // ---------------------------------

        if ($("status")) {

            $("status").textContent = "Last request failed";

        }

        console.error(
            "Beacon chat request failed:",
            err
        );


        // ---------------------------------
        // USER-FRIENDLY ERROR
        // ---------------------------------

        if (
            err.name === "AbortError" ||
            err.name === "TimeoutError"
        ) {

            notice(
                "The request timed out. Check your connection and try again."
            );

        } else if (
            err instanceof TypeError
        ) {

            notice(
                "Could not reach the server. Check your deployment and connection."
            );

        } else {

            notice(
                err.message ||
                "Something went wrong. Please try again."
            );

        }


    } finally {

        typing?.remove();

        if (current === session) {

            busy = false;

            if (sendButton) {

                sendButton.disabled = false;

                sendButton.classList.remove("sending");

            }

            if (micButton) {

                micButton.disabled = false;

            }

            form?.classList.remove("request-active");

            input.focus();

        }

    }

}


// -----------------------------------------
// FORM EVENTS
// -----------------------------------------

if (form) {

    form.addEventListener("submit", send);

}


// -----------------------------------------
// INPUT EVENTS
// -----------------------------------------

if (input) {

    input.addEventListener("keydown", event => {

        if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.isComposing
        ) {

            event.preventDefault();

            send();

        }

    });


    // -------------------------------------
    // INPUT ANIMATION
    // -------------------------------------

    input.addEventListener("input", () => {

        if (!input.value) {

            inputType = "Text";

            input.classList.remove("input-typing");

            return;

        }

        replayAnimation(
            input,
            "input-typing"
        );

        if (inputType !== "Voice") {

            inputType = "Text";

        }

    });

}


// -----------------------------------------
// MICROPHONE BUTTON
// -----------------------------------------

if ($("mic")) {

    $("mic").onclick = () => {

        voiceCall("stopSpeaking");

        notice("");

        const voice = window.Voice;

        if (
            !voice ||
            typeof voice.listen !== "function"
        ) {

            notice(
                "Voice input is unavailable. You can still type your message."
            );

            return;

        }

        voiceCall("listen", {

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

                if ($("status")) {

                    $("status").textContent = listening
                        ? "Listening…"
                        : "AI assistant ready";

                }

            }

        });

    };

}


// -----------------------------------------
// CLEAR CHAT
// -----------------------------------------

if ($("clear")) {

    $("clear").onclick = () => {

        session = newId();

        busy = false;

        retry = null;

        inputType = "Text";

        voiceCall("abort");

        voiceCall("stopSpeaking");

        input.value = "";

        input.classList.remove("input-typing");

        notice("");


        // ---------------------------------
        // REMOVE ACTIVE SHINE EFFECT
        // ---------------------------------

        clearTimeout(backgroundTimer);

        document.body.classList.remove(
            "send-shine",
            "reply-shine",
            "send-glow",
            "reply-glow"
        );


        // ---------------------------------
        // RESTORE WELCOME SCREEN
        // ---------------------------------

        chat.replaceChildren();

        if (welcome) {

            chat.append(welcome);

        }


        // ---------------------------------
        // RESTORE BUTTON STATES
        // ---------------------------------

        $("send").disabled = false;

        $("mic").disabled = false;

        $("send").classList.remove(
            "sending",
            "send-magic"
        );

        $("mic").classList.remove("listening");

        form.classList.remove("request-active");


        // ---------------------------------
        // RESTORE MICROPHONE LABEL
        // ---------------------------------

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


        // ---------------------------------
        // RESTORE STATUS
        // ---------------------------------

        $("status").textContent = "AI assistant ready";


        // ---------------------------------
        // WAKE ZYNOVA
        // ---------------------------------

        if (
            window.Zynova &&
            typeof window.Zynova.wake === "function"
        ) {

            window.Zynova.wake();

        }

    };

}


// -----------------------------------------
// INITIALIZATION
// -----------------------------------------

if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", () => {

        if ($("status")) {

            $("status").textContent = "AI assistant ready";

        }

    });

} else {

    if ($("status")) {

        $("status").textContent = "AI assistant ready";

    }

}
