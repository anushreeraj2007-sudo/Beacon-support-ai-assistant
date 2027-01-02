
/* =====================================================
   BEACON SUPPORT - ZYNOVA 6.1
   WRAPPED-WING MIDNIGHT VAMPIRE BABY BAT 🦇💜

   UPDATED:
   - Expanded random cute tap messages
   - Sweet, funny and magical reactions
   - No favourite-human or kisses messages
   - Double-tap Zynova to flap wings
   - Small magical send animation preserved
   - Send and receive reactions preserved
   - NO floating cursor bubbles
   - NO decorative bubbles after double-tap

   EXISTING FEATURES:
   - Slim body and smaller head
   - Wrapped resting wings
   - Extra-wide double-tap wing spread
   - Purple eye details and eye tracking
   - Natural idle eye glances
   - Natural blinking
   - Gentle breathing
   - Sharp vampire fangs
   - Original giggle sounds
   - Touch and hold reactions
   - Smart chat reactions
   - Idle personality
   - Keyboard accessibility
   - Reduced-motion support
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const mascot = document.getElementById("zynova");
    const character = document.getElementById("zynova-character");
    const giggle = document.getElementById("zynova-giggle");

    const sendButton = document.getElementById("send");

    if (!mascot || !character || !giggle) {
        console.warn("Zynova elements not found.");
        return;
    }

    /* ELEMENTS */

    const body = character.querySelector(".zynova-body");
    const head = character.querySelector(".zynova-head");
    const leftWing = character.querySelector(".left-wing");
    const rightWing = character.querySelector(".right-wing");
    const gem = character.querySelector(".zynova-gem");

    const legs = [
        ...character.querySelectorAll(".zynova-leg")
    ];

    const pupils = character.querySelector(".zynova-pupils");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* CONFIGURATION */

    const MAX_DISTANCE = 190;
    const CLOSE_DISTANCE = 85;

    const DOUBLE_TAP_DELAY = 350;
    const DOUBLE_TAP_DISTANCE = 65;

    const MAX_EYE_X = 4.2;
    const MAX_EYE_Y = 3.8;

    const WING_ANIMATION_DURATION = 1350;
    const SEND_ANIMATION_DURATION = 650;

    let touching = false;
    let touchTimer = null;
    let giggleTimer = null;
    let idleTimer = null;
    let reactionTimer = null;
    let eyeIdleTimer = null;
    let sendAnimationTimer = null;
    let sendButtonTimer = null;

    let lastTapTime = 0;
    let lastTapPosition = null;
    let lastPointerActivity = Date.now();

    let audioContext = null;
    let lastSound = 0;

    let movementStarted = false;

    const animations = [];

    /* EYE MOVEMENT STATE */

    let targetEyeX = 0;
    let targetEyeY = 0;

    let currentEyeX = 0;
    let currentEyeY = 0;

    let eyeFrameId = null;
    let eyeMovementActive = false;

    if (pupils) {
        pupils.style.transformBox = "fill-box";
        pupils.style.transformOrigin = "center";
        pupils.style.willChange = "transform";
    }

    /* SVG HELPER */

    function svgElement(name, attributes = {}) {

        const element = document.createElementNS(
            "http://www.w3.org/2000/svg",
            name
        );

        Object.entries(attributes).forEach(([key, value]) => {
            element.setAttribute(key, value);
        });

        return element;
    }

    /* WING LAYERING */

    function positionWings() {

        if (!head || !leftWing || !rightWing) return;

        character.insertBefore(leftWing, head);
        character.insertBefore(rightWing, head);
    }

    /* SLIM BODY */

    function upgradeBody() {

        if (!body) return;

        body.setAttribute(
            "transform",
            "translate(120 137) scale(0.48 0.76) translate(-120 -137)"
        );

        if (body.querySelector(".zynova-extra-fur")) return;

        const fur = svgElement("g", {
            class: "zynova-extra-fur",
            fill: "none",
            "stroke-linecap": "round",
            "pointer-events": "none"
        });

        const furPaths = [
            "M99 111 Q104 105 111 105",
            "M94 119 Q99 114 105 114",
            "M145 111 Q151 115 153 122",
            "M148 124 Q154 132 151 140",
            "M96 143 Q99 151 106 156",
            "M143 149 Q137 157 131 159",
            "M108 165 Q119 171 131 165",
            "M115 106 Q120 103 125 106",
            "M105 135 Q110 130 115 132",
            "M126 145 Q132 141 137 145"
        ];

        furPaths.forEach((path, index) => {

            fur.appendChild(
                svgElement("path", {
                    d: path,
                    stroke: index % 2 === 0
                        ? "#a99ab8"
                        : "#776783",
                    "stroke-width": index % 2 === 0
                        ? "1.1"
                        : ".8",
                    opacity: index % 2 === 0
                        ? ".48"
                        : ".38"
                })
            );

        });

        [
            [103, 108],
            [110, 104],
            [132, 107],
            [140, 112],
            [100, 151],
            [138, 155],
            [119, 169]
        ].forEach(([x, y]) => {

            fur.appendChild(
                svgElement("circle", {
                    cx: x,
                    cy: y,
                    r: ".8",
                    fill: "#c0aecb",
                    opacity: ".55"
                })
            );

        });

        body.appendChild(fur);
    }

    /* HEAD - 10% SMALLER */

    function upgradeHead() {

        if (!head) return;

        head.style.transformBox = "fill-box";
        head.style.transformOrigin = "center bottom";

        let headShape = head.querySelector(
            ":scope > .zynova-head-scale"
        );

        if (!headShape) {

            headShape = svgElement("g", {
                class: "zynova-head-scale",
                transform:
                    "translate(120 65) scale(0.90) translate(-120 -65)"
            });

            while (head.firstChild) {
                headShape.appendChild(head.firstChild);
            }

            head.appendChild(headShape);
        }
    }

    /* SHARP VAMPIRE FANGS */

    function sharpenFangs() {

        const fangs = [
            {
                selector: 'path[d^="M110 89"]',
                path: "M110 89 Q113 91 116 90 L113 96 Z"
            },
            {
                selector: 'path[d^="M124 91"]',
                path: "M124 90 Q127 91 130 89 L127 96 Z"
            }
        ];

        fangs.forEach(({ selector, path }) => {

            const fang = character.querySelector(selector);

            if (!fang) return;

            fang.setAttribute("d", path);
            fang.setAttribute("fill", "#fff8f6");
            fang.setAttribute("stroke", "#d8bfd1");
            fang.setAttribute("stroke-width", ".45");
        });
    }

    /* PURPLE EYE DETAILS */

    function upgradeEyes() {

        if (!pupils) return;

        if (pupils.querySelector(".zynova-eye-details")) return;

        const details = svgElement("g", {
            class: "zynova-eye-details",
            "pointer-events": "none"
        });

        [
            [103, 62],
            [139, 62]
        ].forEach(([cx, cy]) => {

            details.appendChild(
                svgElement("ellipse", {
                    cx,
                    cy,
                    rx: "7.1",
                    ry: "9.7",
                    fill: "none",
                    stroke: "#e5c9ff",
                    "stroke-width": ".65",
                    opacity: ".65"
                })
            );

            details.appendChild(
                svgElement("path", {
                    d: `M${cx - 5} ${cy + 5} Q${cx} ${cy + 9} ${cx + 5} ${cy + 5}`,
                    fill: "none",
                    stroke: "#f0dfff",
                    "stroke-width": ".7",
                    opacity: ".55"
                })
            );

            details.appendChild(
                svgElement("circle", {
                    cx: cx + 4,
                    cy: cy + 4,
                    r: "1.1",
                    fill: "#ffffff",
                    opacity: ".9"
                })
            );

            details.appendChild(
                svgElement("circle", {
                    cx: cx - 4,
                    cy: cy + 7,
                    r: ".7",
                    fill: "#d9baff",
                    opacity: ".9"
                })
            );

        });

        pupils.appendChild(details);
    }

    /* FACE HIGHLIGHTS */

    function upgradeFace() {

        if (!head) return;

        const headShape = head.querySelector(
            ":scope > .zynova-head-scale"
        );

        const target = headShape || head;

        if (target.querySelector(".zynova-face-highlights")) {
            return;
        }

        const highlights = svgElement("g", {
            class: "zynova-face-highlights",
            fill: "none",
            "stroke-linecap": "round",
            "pointer-events": "none"
        });

        [
            {
                d: "M91 49 Q96 43 104 42",
                stroke: "#c6a9d9",
                opacity: ".35"
            },
            {
                d: "M136 42 Q146 43 151 50",
                stroke: "#c6a9d9",
                opacity: ".35"
            },
            {
                d: "M81 65 Q82 76 88 82",
                stroke: "#b79acb",
                opacity: ".25"
            },
            {
                d: "M159 65 Q158 76 152 82",
                stroke: "#b79acb",
                opacity: ".25"
            }
        ].forEach(item => {

            highlights.appendChild(
                svgElement("path", {
                    d: item.d,
                    stroke: item.stroke,
                    "stroke-width": "1.2",
                    opacity: item.opacity
                })
            );

        });

        target.appendChild(highlights);
    }

    function upgradeAppearance() {

        positionWings();
        upgradeBody();
        upgradeHead();
        sharpenFangs();
        upgradeEyes();
        upgradeFace();
    }

    /* BAT PERSONALITY */

    /* Every ordinary tap chooses a random phrase. */

    const messages = [

        /* Sweet and adorable */

        "Eep! You found me! 🦇",
        "Hiii! 💜",
        "Sending you bat hugs!",
        "Hehe, tickles!",
        "Stay magical! ✨",
        "Boop! 🥺",
        "A tiny hug for you! 🤗",
        "You make me blush! 💜",
        "Hehe, I'm shy!",
        "Don't forget to smile! 🌸",
        "I'm happy you're here!",
        "Tiny bat says hello!",
        "Awww, hi there!",
        "Squeaky cuddles! 💜",

        /* Funny little vampire bat */

        "Boo! Did I scare you? 👻",
        "I'm just a tiny bat!",
        "No biting today… maybe! 🦇",
        "Fangs for visiting! 😁",
        "Caught you looking at me!",
        "I'm too cute to be scary!",
        "Bat mode: ACTIVATED!",
        "Can I have a cookie? 🍪",
        "Squeak squeak! Hehe!",
        "I'm awake! I'm awake!",
        "Who's the cutest bat? ME!",
        "Tiny wings, BIG feelings!",
        "Hehehe, that tickles!",
        "Again! Tap me again!",
        "I'm a little troublemaker!",
        "Psst! I have tiny fangs!",
        "Did somebody say snacks?",

        /* Magical Zynova */

        "Sprinkling purple magic! ✨",
        "You're glowing today! 💜",
        "A little sparkle for you!",
        "Magic hugs incoming!",
        "The moon says hello! 🌙",
        "A little magic never hurts!",
        "Midnight sparkle activated!",
        "Twinkle twinkle! ✨",
        "Purple magic everywhere!",
        "Sending a little sunshine!",
        "Let's make today magical!",
        "Moonlight and bat wings! 🌙",

        /* Extra baby-bat energy */

        "Pick me up! 🥺",
        "Pat pat! More attention!",
        "I missed youuu!",
        "Hehehe, that tickles!",
        "I live for head pats!",
        "Batty little wiggles!",
        "Squeak! More attention!",
        "My wings are sleepy!",
        "Tiny bat, big adventure!",
        "I need a tiny nap!",
        "Flap flap! Look at me!",
        "Hehe, I'm adorable!",
        "Can we play? 🦇",
        "I'm your little chaos bat!",
        "Eeeee! Happy squeaks!",
        "Awww, you're back!"
    ];

    const happyMessages = [
        "YAYYYY! 💜",
        "Bat-tastic! 🦇",
        "My wings are happy!",
        "You're amazing! ✨",
        "Wheeeee! Flap flap!",
        "Squeak squeak! 💜"
    ];

    function randomItem(array) {
        return array[
            Math.floor(Math.random() * array.length)
        ];
    }

    /* ANIMATION UTILITIES */

    function restartAnimation(element, keyframes, options) {

        if (!element || reducedMotion || document.hidden) {
            return;
        }

        const animation = element.animate(
            keyframes,
            options
        );

        animations.push(animation);

        return animation;
    }

    function removeTemporaryClasses() {

        mascot.classList.remove(
            "idle-blink",
            "idle-happy",
            "idle-wiggle",
            "excited",
            "curious",
            "very-curious"
        );
    }

    /* MAGICAL SEND ANIMATION */

    function playSendAnimation() {

        if (document.hidden) return;

        if (mascot.classList.contains("dragon-roll")) {
            return;
        }

        clearTimeout(sendAnimationTimer);
        clearTimeout(sendButtonTimer);

        mascot.classList.remove("send-react");

        if (sendButton) {
            sendButton.classList.remove("send-magic");
        }

        void mascot.offsetWidth;

        if (sendButton) {
            void sendButton.offsetWidth;
        }

        if (!reducedMotion) {

            mascot.classList.add("send-react");

            if (sendButton) {
                sendButton.classList.add("send-magic");
            }
        }

        sendAnimationTimer = setTimeout(() => {

            mascot.classList.remove("send-react");

        }, SEND_ANIMATION_DURATION);

        sendButtonTimer = setTimeout(() => {

            if (sendButton) {
                sendButton.classList.remove("send-magic");
            }

        }, SEND_ANIMATION_DURATION);
    }

    /* SMOOTH EYE MOVEMENT */

    function applyEyePosition(x, y) {

        if (!pupils) return;

        pupils.style.transform =
            `translate(${x}px, ${y}px)`;

        mascot.style.setProperty("--eye-x", `${x}px`);
        mascot.style.setProperty("--eye-y", `${y}px`);
    }

    function setEyeTarget(x, y) {

        targetEyeX = Math.max(
            -MAX_EYE_X,
            Math.min(MAX_EYE_X, x)
        );

        targetEyeY = Math.max(
            -MAX_EYE_Y,
            Math.min(MAX_EYE_Y, y)
        );

        if (reducedMotion) {

            currentEyeX = targetEyeX;
            currentEyeY = targetEyeY;

            applyEyePosition(currentEyeX, currentEyeY);

            return;
        }

        startEyeMovement();
    }

    function animateEyes() {

        if (!eyeMovementActive || document.hidden) {
            eyeFrameId = null;
            return;
        }

        currentEyeX += (targetEyeX - currentEyeX) * 0.14;
        currentEyeY += (targetEyeY - currentEyeY) * 0.14;

        applyEyePosition(currentEyeX, currentEyeY);

        const differenceX = Math.abs(
            targetEyeX - currentEyeX
        );

        const differenceY = Math.abs(
            targetEyeY - currentEyeY
        );

        if (differenceX < 0.025 && differenceY < 0.025) {

            currentEyeX = targetEyeX;
            currentEyeY = targetEyeY;

            applyEyePosition(currentEyeX, currentEyeY);

            eyeFrameId = null;
            return;
        }

        eyeFrameId = requestAnimationFrame(animateEyes);
    }

    function startEyeMovement() {

        if (
            reducedMotion ||
            document.hidden ||
            !pupils
        ) return;

        eyeMovementActive = true;

        if (eyeFrameId !== null) return;

        eyeFrameId = requestAnimationFrame(animateEyes);
    }

    function stopEyeMovement() {

        eyeMovementActive = false;

        if (eyeFrameId !== null) {
            cancelAnimationFrame(eyeFrameId);
            eyeFrameId = null;
        }
    }

    function resetGaze() {

        setEyeTarget(0, 0);

        mascot.style.setProperty("--head-tilt", "0deg");

        mascot.classList.remove(
            "curious",
            "very-curious"
        );
    }

    function updateEyeTargetFromPoint(clientX, clientY) {

        const rect = mascot.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const dx = clientX - centerX;
        const dy = clientY - centerY;

        const distance = Math.hypot(dx, dy);

        if (distance > MAX_DISTANCE) {
            resetGaze();
            return;
        }

        setEyeTarget(
            (dx / MAX_DISTANCE) * MAX_EYE_X,
            (dy / MAX_DISTANCE) * MAX_EYE_Y
        );

        mascot.classList.add("curious");

        mascot.classList.toggle(
            "very-curious",
            distance < CLOSE_DISTANCE
        );
    }

    /* IDLE EYE GLANCES */

    function startIdleEyeGlances() {

        clearInterval(eyeIdleTimer);

        eyeIdleTimer = setInterval(() => {

            if (
                document.hidden ||
                touching ||
                mascot.classList.contains("dragon-roll") ||
                Date.now() - lastPointerActivity < 2500
            ) return;

            setEyeTarget(
                (Math.random() * 2 - 1) * 2.5,
                (Math.random() * 2 - 1) * 1.8
            );

            setTimeout(() => {

                if (
                    !touching &&
                    Date.now() - lastPointerActivity >= 2500
                ) {
                    setEyeTarget(0, 0);
                }

            }, 900);

        }, 3200);
    }

    /* BODY AND HEAD ANIMATION */

    function startDragonMovement() {

        if (
            reducedMotion ||
            document.hidden ||
            movementStarted
        ) return;

        movementStarted = true;

        restartAnimation(
            body,
            [
                { scale: "1 1" },
                { scale: "1.025 1.025" },
                { scale: "1 1" }
            ],
            {
                duration: 2800,
                iterations: Infinity,
                easing: "ease-in-out"
            }
        );

        restartAnimation(
            body,
            [
                {
                    translate: "0px 0px",
                    rotate: "-0.3deg"
                },
                {
                    translate: "1px -1px",
                    rotate: "0.4deg"
                },
                {
                    translate: "-1px 0px",
                    rotate: "-0.3deg"
                }
            ],
            {
                duration: 4800,
                iterations: Infinity,
                easing: "ease-in-out"
            }
        );

        restartAnimation(
            head,
            [
                { rotate: "-1deg" },
                { rotate: "1.2deg" },
                { rotate: "-1deg" }
            ],
            {
                duration: 4200,
                iterations: Infinity,
                easing: "ease-in-out"
            }
        );

        legs.forEach((leg, index) => {

            const direction = index % 2 === 0 ? 1 : -1;

            restartAnimation(
                leg,
                [
                    { rotate: "0deg" },
                    { rotate: `${direction * 1.5}deg` },
                    { rotate: "0deg" }
                ],
                {
                    duration: 2800 + index * 180,
                    iterations: Infinity,
                    easing: "ease-in-out"
                }
            );
        });

        restartAnimation(
            gem,
            [
                { opacity: .8, scale: 1 },
                { opacity: 1, scale: 1.08 },
                { opacity: .8, scale: 1 }
            ],
            {
                duration: 1900,
                iterations: Infinity,
                easing: "ease-in-out"
            }
        );
    }

    /* STOP ANIMATIONS */

    function stopDragonMovement() {

        animations.forEach(animation => {
            try {
                animation.cancel();
            } catch (_) {}
        });

        animations.length = 0;
        movementStarted = false;
    }

    /* MOUSE FOLLOWING EYES - NO BUBBLE GENERATION */

    document.addEventListener("pointermove", event => {

        if (
            event.pointerType === "touch" ||
            touching ||
            document.hidden
        ) return;

        lastPointerActivity = Date.now();

        updateEyeTargetFromPoint(
            event.clientX,
            event.clientY
        );

    });

    /* AUDIO SYSTEM */

    function getAudioContext() {

        const AudioClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioClass) return null;

        if (!audioContext) {
            audioContext = new AudioClass();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume().catch(() => {});
        }

        return audioContext;
    }

    function playGiggleSound() {

        if (Date.now() - lastSound < 700) return;

        lastSound = Date.now();

        try {

            const audio = getAudioContext();

            if (!audio) return;

            const notes = [650, 820, 980, 1150];

            notes.forEach((frequency, index) => {

                const oscillator = audio.createOscillator();
                const gain = audio.createGain();

                const start =
                    audio.currentTime + index * 0.075;

                oscillator.type = "sine";

                oscillator.frequency.setValueAtTime(
                    frequency,
                    start
                );

                oscillator.frequency.exponentialRampToValueAtTime(
                    frequency * 1.15,
                    start + 0.13
                );

                gain.gain.setValueAtTime(.0001, start);

                gain.gain.exponentialRampToValueAtTime(
                    .035,
                    start + .025
                );

                gain.gain.exponentialRampToValueAtTime(
                    .0001,
                    start + .18
                );

                oscillator.connect(gain);
                gain.connect(audio.destination);

                oscillator.start(start);
                oscillator.stop(start + .19);
            });

        } catch (error) {
            console.warn("Zynova sound unavailable:", error);
        }
    }

    /* SPEECH BUBBLE */

    function showGiggle(message, playSound = true) {

        giggle.textContent = message;

        giggle.classList.remove("show");

        void giggle.offsetWidth;

        giggle.classList.add("show");

        clearTimeout(giggleTimer);

        giggleTimer = setTimeout(() => {
            giggle.classList.remove("show");
        }, 1900);

        if (playSound) {
            playGiggleSound();
        }
    }

    /* HAPPY REACTION */

    function celebrate(message) {

        removeTemporaryClasses();

        mascot.classList.add("excited");

        showGiggle(
            message || randomItem(happyMessages)
        );

        clearTimeout(reactionTimer);

        reactionTimer = setTimeout(() => {
            mascot.classList.remove("excited");
        }, 1800);
    }

    /* MAGICAL DOUBLE WING FLAP */

    function magicalRoll(message = "Flap flap! ✨🦇") {

        clearTimeout(touchTimer);
        clearTimeout(reactionTimer);
        clearTimeout(sendAnimationTimer);

        touching = false;

        mascot.classList.remove(
            "touched",
            "held",
            "excited",
            "idle-blink",
            "idle-happy",
            "idle-wiggle",
            "dragon-fire",
            "send-react"
        );

        if (sendButton) {
            sendButton.classList.remove("send-magic");
        }

        resetGaze();

        stopDragonMovement();

        mascot.classList.remove("dragon-roll");

        void mascot.offsetWidth;

        mascot.classList.add("dragon-roll");

        mascot.setAttribute("aria-pressed", "false");

        /* Floating bubbles are intentionally disabled. */

        showGiggle("Flap flap! Look at my wings! 🦇💜");

        reactionTimer = setTimeout(() => {

            mascot.classList.remove("dragon-roll");

            mascot.classList.add("idle-happy");

            startDragonMovement();

            setTimeout(() => {
                mascot.classList.remove("idle-happy");
            }, 1000);

        }, WING_ANIMATION_DURATION + 80);
    }

    /* DOUBLE TAP DETECTION */

    function detectDoubleTap(event) {

        const now = Date.now();

        const position = {
            x: event.clientX,
            y: event.clientY
        };

        const timeDifference = now - lastTapTime;

        let distance = Infinity;

        if (lastTapPosition) {

            distance = Math.hypot(
                position.x - lastTapPosition.x,
                position.y - lastTapPosition.y
            );
        }

        const isDoubleTap =
            timeDifference <= DOUBLE_TAP_DELAY &&
            distance <= DOUBLE_TAP_DISTANCE;

        lastTapTime = now;
        lastTapPosition = position;

        return isDoubleTap;
    }

    /* IDLE PERSONALITY */

    function startIdlePersonality() {

        clearInterval(idleTimer);

        idleTimer = setInterval(() => {

            if (
                document.hidden ||
                touching ||
                mascot.classList.contains("dragon-roll") ||
                mascot.classList.contains("send-react")
            ) return;

            const reactions = [
                "idle-blink",
                "idle-happy",
                "idle-wiggle"
            ];

            const reaction = randomItem(reactions);

            mascot.classList.remove(...reactions);

            void mascot.offsetWidth;

            mascot.classList.add(reaction);

            setTimeout(() => {
                mascot.classList.remove(reaction);
            }, 1200);

        }, 5500);
    }

    /* TOUCH POSITION */

    function setTouchOrigin(event) {

        const rect = mascot.getBoundingClientRect();

        mascot.style.setProperty(
            "--touch-x",
            `${event.clientX - rect.left}px`
        );

        mascot.style.setProperty(
            "--touch-y",
            `${event.clientY - rect.top}px`
        );

        updateEyeTargetFromPoint(
            event.clientX,
            event.clientY
        );
    }

    /* START INTERACTION */

    function startTouch(event) {

        if (
            event.pointerType !== "touch" &&
            event.button !== 0
        ) return;

        if (detectDoubleTap(event)) {

            magicalRoll();

            return;
        }

        if (touching) return;

        touching = true;

        lastPointerActivity = Date.now();

        clearTimeout(touchTimer);

        removeTemporaryClasses();

        setTouchOrigin(event);

        mascot.classList.add(
            "touched",
            "curious"
        );

        mascot.setAttribute("aria-pressed", "true");

        /* Random cute reaction on every ordinary tap. */

        showGiggle(randomItem(messages));

        touchTimer = setTimeout(() => {

            if (touching) {

                mascot.classList.add("held");

                showGiggle("Awww! Bat cuddles! 💜");
            }

        }, 700);

        if (event.pointerType === "touch") {

            try {
                mascot.setPointerCapture(event.pointerId);
            } catch (_) {}
        }
    }

    function moveTouch(event) {

        if (touching) {
            setTouchOrigin(event);
        }
    }

    /* END INTERACTION */

    function endTouch() {

        if (!touching) return;

        touching = false;

        clearTimeout(touchTimer);

        touchTimer = null;

        mascot.classList.remove(
            "touched",
            "held"
        );

        mascot.setAttribute("aria-pressed", "false");

        setTimeout(() => {

            if (!touching) {
                resetGaze();
            }

        }, 400);
    }

    /* POINTER EVENTS */

    mascot.addEventListener("pointerdown", startTouch);
    mascot.addEventListener("pointermove", moveTouch);
    mascot.addEventListener("pointerup", endTouch);
    mascot.addEventListener("pointercancel", endTouch);
    mascot.addEventListener("lostpointercapture", endTouch);

    /* KEYBOARD ACCESSIBILITY */

    mascot.addEventListener("keydown", event => {

        if (
            event.key !== "Enter" &&
            event.key !== " "
        ) return;

        event.preventDefault();

        if (event.repeat || touching) return;

        touching = true;

        mascot.classList.add("touched");

        mascot.setAttribute("aria-pressed", "true");

        showGiggle(randomItem(messages));

        clearTimeout(touchTimer);

        touchTimer = setTimeout(endTouch, 600);
    });

    mascot.addEventListener("keyup", event => {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {
            endTouch();
        }
    });

    mascot.addEventListener("blur", endTouch);

    /* CHAT EVENTS */

    document.addEventListener(
        "zynova:chat-sent",
        () => {
            playSendAnimation();
        }
    );

    document.addEventListener(
        "zynova:reply",
        () => {
            celebrate("Here's your answer! 🦇");
        }
    );

    /* PUBLIC API */

    window.Zynova = {

        celebrate,

        roll: magicalRoll,

        sendAnimation: playSendAnimation,

        say(message) {

            if (
                typeof message === "string" &&
                message.trim()
            ) {
                showGiggle(message.trim());
            }
        },

        /*
         * Kept for compatibility with older code.
         * Floating bubbles are permanently disabled.
         */

        bubbles() {
            return false;
        },

        sleep() {

            removeTemporaryClasses();

            mascot.classList.add("idle-blink");
        },

        wake() {

            mascot.classList.remove("idle-blink");

            celebrate("I'm awake! Good morning! 🦇");
        }
    };

    /* VISIBILITY */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                endTouch();

                resetGaze();

                stopEyeMovement();

                clearTimeout(giggleTimer);
                clearTimeout(reactionTimer);
                clearTimeout(sendAnimationTimer);
                clearTimeout(sendButtonTimer);

                giggle.classList.remove("show");

                mascot.classList.remove(
                    "dragon-roll",
                    "dragon-fire",
                    "excited",
                    "send-react"
                );

                if (sendButton) {
                    sendButton.classList.remove("send-magic");
                }

                stopDragonMovement();

            } else {

                startDragonMovement();
                startEyeMovement();
            }
        }
    );

    /* CLEANUP */

    window.addEventListener("pagehide", () => {

        clearTimeout(touchTimer);
        clearTimeout(giggleTimer);
        clearTimeout(reactionTimer);
        clearTimeout(sendAnimationTimer);
        clearTimeout(sendButtonTimer);

        clearInterval(idleTimer);
        clearInterval(eyeIdleTimer);

        stopEyeMovement();
        stopDragonMovement();

        if (
            audioContext &&
            audioContext.state !== "closed"
        ) {
            audioContext.close().catch(() => {});
        }
    });

    /* INITIALIZE */

    upgradeAppearance();

    startDragonMovement();

    startEyeMovement();

    startIdlePersonality();

    startIdleEyeGlances();

    console.log(
        "ZYNOVA 6.1 activated! Cute tap reactions enabled. Wing flap enabled. Floating bubbles disabled! 🦇💜"
    );

});
