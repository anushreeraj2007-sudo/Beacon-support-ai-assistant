const $ = id => document.getElementById(id);
const chat = $("chat"), input = $("input"), welcome = $("welcome");
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
let session = newId(), busy = false, inputType = "Text", retry = null;

const notice = text => $("notice").textContent = text;

function add(role, text, time, label) {
  welcome.remove();
  const item = document.createElement("div");
  item.className = "msg " + role;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text; // textContent prevents HTML injection
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + (label ? ", " + label : "");
  if (role === "bot" && label !== "typing" && window.speechSynthesis) {
    const play = document.createElement("button");
    play.type = "button";
    play.textContent = "▶ Play";
    play.onclick = () => Voice.toggleSpeech(text, play);
    meta.append(play);
  }
  item.append(bubble, meta);
  chat.append(item);
  chat.scrollTop = chat.scrollHeight;
  return item;
}

async function send(event) {
  event?.preventDefault();
  const message = input.value.trim();
  if (busy) return;
  if (!message) return notice("Please enter a message.");
  Voice.abort();
  busy = true;
  $("send").disabled = $("mic").disabled = true;
  notice("");
  const current = session, kind = inputType;
  const requestId = retry?.message === message && retry.kind === kind ? retry.id : newId();
  const mine = add("user", message, Date.now(), kind === "Voice" ? "voice" : "");
  const typing = add("bot", "Thinking…", Date.now(), "typing");
  typing.classList.add("typing");
  input.value = "";
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, session_id: current, request_id: requestId, input_type: kind }),
      signal: AbortSignal.timeout(70000)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.reply) throw new Error(data.error || "The server returned an error.");
    if (current !== session) return;
    add("bot", data.reply, data.timestamp);
    if (!data.logged) notice("Answered, but this exchange could not be saved to the log.");
    $("status").textContent = "AI assistant online";
    retry = null;
    inputType = "Text";
  } catch (err) {
    if (current !== session) return;
    mine.remove();
    input.value = message;
    retry = { id: requestId, message, kind };
    $("status").textContent = "Last request failed";
    notice(err instanceof TypeError || err.name === "TimeoutError"
      ? "Could not reach the server. Check your connection and press Send again." : err.message);
  } finally {
    typing.remove();
    if (current === session) {
      busy = false;
      $("send").disabled = $("mic").disabled = false;
    }
  }
}

$("form").onsubmit = send;
input.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) send(e); };
input.oninput = () => { if (!input.value) inputType = "Text"; };
$("mic").onclick = () => {
  Voice.stopSpeaking();
  notice("");
  Voice.listen({
    onText: text => { input.value = text.slice(0, 4000); inputType = "Voice"; },
    onError: notice,
    onState: on => {
      $("mic").textContent = on ? "■ Stop" : "🎤 Speak";
      $("mic").setAttribute("aria-pressed", on);
      $("status").textContent = on ? "Listening…" : "AI assistant ready";
    }
  });
};
$("clear").onclick = () => {
  session = newId();
  busy = false;
  retry = null;
  inputType = "Text";
  Voice.abort();
  Voice.stopSpeaking();
  input.value = "";
  notice("");
  chat.replaceChildren(welcome);
  $("send").disabled = $("mic").disabled = false;
};
