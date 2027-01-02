
/* ==========================================
   BEACON SUPPORT
   SPEECH RECOGNITION + TEXT TO SPEECH
   ZYNOVA 6.3 🦇💜

   FIXES:
   - Exposes Voice globally for chat.js.
   - Fixes AI response Play button.
   - Supports Play and Stop.
   - Prevents overlapping speech.
   - Supports English and Tamil voices.
   - Preserves microphone functionality.
   ========================================== */

const Voice = (() => {

    const Recognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    const LANGUAGES = {
        english: "en-IN",
        tamil: "ta-IN"
    };

    const errors = {
        "not-allowed":
            "Microphone permission denied. Allow microphone access in browser settings.",

        "service-not-allowed":
            "Speech recognition is blocked by your browser.",

        "no-speech":
            "No speech detected. Please try speaking again.",

        "audio-capture":
            "No microphone detected.",

        "network":
            "Speech recognition requires an internet connection.",

        "language-not-supported":
            "This language is not supported by your speech recognition service."
    };

    let activeRecognition = null;
    let activeButton = null;
    let activeUtterance = null;
    let speechRequest = 0;

    // -----------------------------------------
    // SPEECH RECOGNITION
    // -----------------------------------------

    function listen({ onText, onState, onError }) {

        if (!Recognition) {
            onError(
                "Voice recognition is unavailable. Please use a supported browser."
            );
            return;
        }

        if (activeRecognition) {
            stopListening();
            return;
        }

        const recognition = new Recognition();

        recognition.lang = LANGUAGES.english;
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        activeRecognition = recognition;

        recognition.onstart = () => {
            onState(true);
        };

        recognition.onresult = event => {

            let transcript = "";

            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }

            onText(transcript);
        };

        recognition.onerror = event => {

            if (event.error !== "aborted") {
                onError(
                    errors[event.error] ||
                    "Speech recognition failed. Please try again."
                );
            }
        };

        recognition.onend = () => {

            if (activeRecognition === recognition) {
                activeRecognition = null;
                onState(false);
            }
        };

        try {
            recognition.start();

        } catch (error) {

            activeRecognition = null;
            onState(false);

            onError(
                "Could not start microphone. Please try again."
            );
        }
    }

    function stopListening() {

        if (!activeRecognition) return;

        try {
            activeRecognition.stop();

        } catch (error) {
            console.warn(
                "Could not stop recognition:",
                error
            );
        }
    }

    function abort() {

        const recognition = activeRecognition;

        activeRecognition = null;

        if (recognition) {
            try {
                recognition.abort();

            } catch (error) {
                console.warn(
                    "Could not abort recognition:",
                    error
                );
            }
        }
    }

    // -----------------------------------------
    // LANGUAGE DETECTION
    // -----------------------------------------

    function containsTamil(text) {
        return /[\u0B80-\u0BFF]/.test(text);
    }

    function getAvailableVoices() {

        if (!("speechSynthesis" in window)) {
            return [];
        }

        return window.speechSynthesis.getVoices();
    }

    function waitForVoices() {

        return new Promise(resolve => {

            const voices = getAvailableVoices();

            if (voices.length > 0) {
                resolve(voices);
                return;
            }

            const synthesis = window.speechSynthesis;

            let finished = false;

            const complete = () => {

                if (finished) return;

                finished = true;

                synthesis.removeEventListener(
                    "voiceschanged",
                    handleVoicesChanged
                );

                resolve(getAvailableVoices());
            };

            const handleVoicesChanged = () => {
                complete();
            };

            synthesis.addEventListener(
                "voiceschanged",
                handleVoicesChanged
            );

            setTimeout(complete, 2000);
        });
    }

    function findTamilVoice(voices) {

        return (
            voices.find(voice =>
                voice.lang.toLowerCase() === "ta-in"
            ) ||

            voices.find(voice =>
                voice.lang.toLowerCase().startsWith("ta-")
            )
        );
    }

    function findEnglishVoice(voices) {

        return (
            voices.find(voice =>
                voice.lang.toLowerCase() === "en-in"
            ) ||

            voices.find(voice =>
                voice.lang.toLowerCase().startsWith("en-")
            )
        );
    }

    // -----------------------------------------
    // PLAY BUTTON ANIMATION
    // -----------------------------------------

    function setPlaying(button) {

        if (!button) return;

        button.textContent = "■ Stop";

        button.classList.add("playing");

        button.setAttribute(
            "aria-pressed",
            "true"
        );

        button.setAttribute(
            "aria-label",
            "Stop AI response"
        );
    }

    function resetButton(button) {

        if (!button) return;

        button.textContent = "▶ Play";

        button.classList.remove("playing");

        button.setAttribute(
            "aria-pressed",
            "false"
        );

        button.setAttribute(
            "aria-label",
            "Play AI response"
        );
    }

    // -----------------------------------------
    // STOP PLAYBACK
    // -----------------------------------------

    function stopSpeaking() {

        speechRequest++;

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        resetButton(activeButton);

        activeButton = null;
        activeUtterance = null;
    }

    // -----------------------------------------
    // PLAY AI RESPONSE
    // -----------------------------------------

    async function toggleSpeech(
        text,
        button,
        onWarning = () => {}
    ) {

        if (!("speechSynthesis" in window)) {

            onWarning(
                "Text-to-speech is not supported by this browser."
            );

            return;
        }

        if (!text || !String(text).trim()) {

            onWarning(
                "There is no text available to read."
            );

            return;
        }

        if (activeButton === button) {
            stopSpeaking();
            return;
        }

        // Stop any previous response.
        stopSpeaking();

        const request = speechRequest;

        const tamil = containsTamil(text);

        activeButton = button;

        setPlaying(button);

        try {

            const voices = await waitForVoices();

            // Ignore outdated speech requests.
            if (request !== speechRequest) return;

            const selectedVoice = tamil
                ? findTamilVoice(voices)
                : findEnglishVoice(voices);

            if (tamil && !selectedVoice) {

                stopSpeaking();

                onWarning(
                    "Tamil voice is not available in this browser. Please use Microsoft Edge or install a Tamil speech voice."
                );

                return;
            }

            const utterance =
                new SpeechSynthesisUtterance(String(text));

            utterance.lang = tamil
                ? LANGUAGES.tamil
                : LANGUAGES.english;

            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 1;

            if (selectedVoice) {
                utterance.voice = selectedVoice;
            }

            activeUtterance = utterance;

            utterance.onstart = () => {

                if (request === speechRequest) {
                    setPlaying(button);
                }
            };

            utterance.onend = () => {

                if (
                    request === speechRequest &&
                    activeUtterance === utterance
                ) {
                    stopSpeaking();
                }
            };

            utterance.onerror = event => {

                if (
                    request === speechRequest &&
                    activeUtterance === utterance
                ) {

                    stopSpeaking();

                    if (
                        event.error !== "canceled" &&
                        event.error !== "interrupted"
                    ) {
                        onWarning(
                            "Could not play the audio. Please try again."
                        );
                    }
                }
            };

            window.speechSynthesis.speak(utterance);

        } catch (error) {

            if (request === speechRequest) {

                stopSpeaking();

                console.error(
                    "Beacon text-to-speech error:",
                    error
                );

                onWarning(
                    "Could not start speech playback. Please try again."
                );
            }
        }
    }

    // -----------------------------------------
    // PUBLIC FUNCTIONS
    // -----------------------------------------

    return {
        listen,
        stopListening,
        abort,
        toggleSpeech,
        stopSpeaking,
        containsTamil,

        isSupported: () => Boolean(Recognition),

        getAvailableVoices
    };

})();

// -----------------------------------------
// IMPORTANT: GLOBAL VOICE CONNECTION
// -----------------------------------------
// chat.js accesses window.Voice.
// Without this assignment, the Play button
// cannot access toggleSpeech().

window.Voice = Voice;
