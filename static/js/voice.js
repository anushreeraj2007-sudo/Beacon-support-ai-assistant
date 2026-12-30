
// Speech-to-text (Web Speech API) and text-to-speech (SpeechSynthesis)
const Voice = (() => {
  const Recognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const errors = {
    "not-allowed":
      "Microphone permission was denied. Allow it in your browser settings, or type instead.",
    "service-not-allowed":
      "Speech recognition is blocked in this browser. Please type instead.",
    "no-speech":
      "No speech was heard. Press Speak and try again.",
    "audio-capture":
      "No microphone was found.",
    "network":
      "Speech recognition needs a network connection."
  };

  let active = null;
  let button = null;

  // Available voice input languages
  const languages = {
    english: "en-IN",
    tamil: "ta-IN"
  };

  // Default language
  let selectedLanguage = languages.english;

  function setLanguage(language) {
    if (language === "tamil") {
      selectedLanguage = languages.tamil;
    } else {
      selectedLanguage = languages.english;
    }
  }

  function listen({ onText, onState, onError }) {
    if (!Recognition) {
      return onError(
        "Voice input is not supported here. Try Chrome or Edge, or type."
      );
    }

    if (active) {
      active.stop();
      return;
    }

    const rec = new Recognition();

    // Use the selected recognition language
    rec.lang = selectedLanguage;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onresult = e => {
      const transcript = [...e.results]
        .map(result => result[0].transcript)
        .join("");

      onText(transcript);
    };

    rec.onerror = e => {
      if (e.error !== "aborted") {
        onError(
          errors[e.error] ||
          "Voice recognition failed. Please try again."
        );
      }
    };

    rec.onend = () => {
      active = null;
      onState(false);
    };

    try {
      rec.start();
      active = rec;
      onState(true);
    } catch {
      active = null;
      onState(false);
      onError("Could not start the microphone.");
    }
  }

  function stopSpeaking() {
    window.speechSynthesis?.cancel();

    if (button) {
      button.textContent = "▶ Play";
    }

    button = null;
  }

  function toggleSpeech(text, btn) {
    const same = button === btn;

    stopSpeaking();

    if (same) return;

    const speech = new SpeechSynthesisUtterance(text);

    // Select Tamil or English voice based on the text
    speech.lang = /[\u0B80-\u0BFF]/.test(text)
      ? "ta-IN"
      : "en-IN";

    // Try to select a matching installed browser voice
    const voices = window.speechSynthesis.getVoices();

    const matchingVoice = voices.find(voice =>
      voice.lang.toLowerCase().startsWith(
        speech.lang.toLowerCase()
      )
    );

    if (matchingVoice) {
      speech.voice = matchingVoice;
    }

    speech.onend = speech.onerror = () => {
      if (button === btn) {
        stopSpeaking();
      }
    };

    button = btn;
    btn.textContent = "■ Stop";

    window.speechSynthesis.speak(speech);
  }

  return {
    listen,
    setLanguage,
    toggleSpeech,
    stopSpeaking,
    abort: () => active?.abort()
  };
})();
