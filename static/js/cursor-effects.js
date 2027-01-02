
/* ==========================================
   BEACON SUPPORT
   MIDNIGHT VIOLET MAGICAL CURSOR EFFECTS
   ZYNOVA 6.0 — CHAT STAGE EDITION 🦇💜

   FEATURES:
   - Magical particles throughout the chat stage.
   - Effects work over chat messages and Zynova.
   - No cursor effects outside the chat stage.
   - Magical violet click ripples.
   - Violet and purple particle colours.
   - Smooth particle connections.
   - No decorative bubbles.
   - Double-tapping Zynova disables all effects.
   - Leaving and re-entering Zynova reactivates effects.
   - Does not modify Zynova HTML, CSS or JavaScript.
   - Does not interfere with Zynova's wing animation.
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // -----------------------------------------
    // DEVICE AND MOTION SUPPORT
    // -----------------------------------------

    const supportsMouse = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (!supportsMouse.matches || reducedMotion.matches) {
        return;
    }

    // -----------------------------------------
    // FIND CHAT STAGE AND ZYNOVA
    // -----------------------------------------

    const chatStage = document.querySelector(".chat-stage");
    const chat = document.getElementById("chat");
    const zynova = document.getElementById("zynova");

    if (!chatStage || !chat || !zynova) {

        console.warn(
            "Cursor effects: chat-stage, #chat or #zynova was not found."
        );

        return;
    }

    // -----------------------------------------
    // CREATE PARTICLE CANVAS
    // -----------------------------------------

    const canvas = document.createElement("canvas");

    canvas.className = "cursor-particle-canvas";
    canvas.setAttribute("aria-hidden", "true");

    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        canvas.remove();
        return;
    }

    // -----------------------------------------
    // VARIABLES
    // -----------------------------------------

    let width = 0;
    let height = 0;

    let animationFrame = null;

    let active = false;

    let lastX = 0;
    let lastY = 0;

    let hue = 270;

    // Double-tap tracking.
    let lastTapTime = 0;

    const DOUBLE_TAP_DELAY = 350;

    // Disabled after double-tap.
    let cursorEffectsDisabled = false;

    // Becomes true after leaving Zynova.
    let hasLeftZynova = false;

    const particles = [];
    const ripples = [];

    const MAX_PARTICLES = 100;
    const PARTICLE_LIFE = 65;
    const MAX_RIPPLES = 12;

    // -----------------------------------------
    // CANVAS RESIZE
    // -----------------------------------------

    function resizeCanvas() {

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        ctx.setTransform(
            dpr,
            0,
            0,
            dpr,
            0,
            0
        );
    }

    resizeCanvas();

    window.addEventListener(
        "resize",
        resizeCanvas,
        { passive: true }
    );

    // -----------------------------------------
    // CHECK WHETHER POINTER IS IN CHAT STAGE
    // -----------------------------------------

    function isInsideChatStage(event) {

        return chatStage.contains(event.target);
    }

    // -----------------------------------------
    // CLEAR ALL CURSOR EFFECTS
    // -----------------------------------------

    function clearCursorEffects() {

        particles.length = 0;
        ripples.length = 0;

        active = false;

        if (animationFrame !== null) {

            cancelAnimationFrame(animationFrame);

            animationFrame = null;
        }

        ctx.clearRect(
            0,
            0,
            width,
            height
        );
    }

    // -----------------------------------------
    // DETECT DOUBLE-TAP ON ZYNOVA
    // -----------------------------------------

    function handlePointerDown(event) {

        if (
            event.pointerType !== "mouse" &&
            event.pointerType !== "pen"
        ) {
            return;
        }

        if (cursorEffectsDisabled) {
            return;
        }

        const currentTime = performance.now();

        const timeSinceLastTap =
            currentTime - lastTapTime;

        if (
            lastTapTime > 0 &&
            timeSinceLastTap <= DOUBLE_TAP_DELAY
        ) {

            // DOUBLE-TAP DETECTED!

            cursorEffectsDisabled = true;

            hasLeftZynova = false;

            lastTapTime = 0;

            clearCursorEffects();

            console.log(
                "Zynova double-tap: cursor effects disabled 🦇💜"
            );

            return;
        }

        lastTapTime = currentTime;
    }

    // -----------------------------------------
    // CREATE MAGICAL PARTICLE
    // -----------------------------------------

    function createParticle(x, y, intensity = 1) {

        if (cursorEffectsDisabled) {
            return;
        }

        if (particles.length >= MAX_PARTICLES) {
            particles.shift();
        }

        const life = PARTICLE_LIFE * intensity;

        particles.push({

            x,
            y,

            vx: (Math.random() - 0.5) * 1.8,

            vy: (Math.random() - 0.5) * 1.8,

            size: Math.random() * 3 + 1,

            life,

            maxLife: life,

            hue: hue + Math.random() * 65,

            drift: Math.random() * 0.04

        });
    }

    // -----------------------------------------
    // CREATE MAGICAL RIPPLE
    // -----------------------------------------

    function createRipple(x, y) {

        if (cursorEffectsDisabled) {
            return;
        }

        if (ripples.length >= MAX_RIPPLES) {
            ripples.shift();
        }

        ripples.push({

            x,
            y,

            radius: 2,

            opacity: 0.8,

            speed: 3.2

        });

        // Small magical particle burst.
        for (let i = 0; i < 18; i++) {

            const angle = Math.random() * Math.PI * 2;

            const speed = Math.random() * 3 + 1;

            if (particles.length >= MAX_PARTICLES) {
                particles.shift();
            }

            particles.push({

                x,
                y,

                vx: Math.cos(angle) * speed,

                vy: Math.sin(angle) * speed,

                size: Math.random() * 3 + 1,

                life: 45,

                maxLife: 45,

                hue: hue + Math.random() * 70,

                drift: 0

            });
        }
    }

    // -----------------------------------------
    // POINTER MOVEMENT — ENTIRE CHAT STAGE
    // -----------------------------------------

    function handlePointerMove(event) {

        if (cursorEffectsDisabled) {
            return;
        }

        if (
            event.pointerType !== "mouse" &&
            event.pointerType !== "pen"
        ) {
            return;
        }

        // Never generate effects outside chat-stage.
        if (!isInsideChatStage(event)) {

            active = false;

            return;
        }

        const x = event.clientX;
        const y = event.clientY;

        // First movement inside the chat stage.
        if (!active) {

            lastX = x;
            lastY = y;

            active = true;

            createParticle(x, y, 0.8);

            if (!animationFrame) {
                animate();
            }

            return;
        }

        // Calculate pointer movement distance.
        const distance = Math.hypot(
            x - lastX,
            y - lastY
        );

        const count = Math.min(
            Math.floor(distance / 5),
            8
        );

        // Create particles along pointer path.
        for (let i = 0; i < count; i++) {

            const progress = (i + 1) / (count + 1);

            const px =
                lastX + (x - lastX) * progress;

            const py =
                lastY + (y - lastY) * progress;

            createParticle(px, py);
        }

        lastX = x;
        lastY = y;

        hue = (hue + 0.5) % 360;

        if (!animationFrame) {
            animate();
        }
    }

    // -----------------------------------------
    // CLICK — ENTIRE CHAT STAGE
    // -----------------------------------------

    function handleClick(event) {

        if (cursorEffectsDisabled) {
            return;
        }

        if (!isInsideChatStage(event)) {
            return;
        }

        createRipple(
            event.clientX,
            event.clientY
        );

        if (!animationFrame) {
            animate();
        }
    }

    // -----------------------------------------
    // DRAW PARTICLE
    // -----------------------------------------

    function drawParticle(particle) {

        const alpha = Math.max(
            0,
            particle.life / particle.maxLife
        );

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.size * alpha,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = `hsla(
            ${particle.hue},
            90%,
            65%,
            ${alpha}
        )`;

        ctx.shadowBlur = 14;

        ctx.shadowColor = `hsla(
            ${particle.hue},
            90%,
            65%,
            ${alpha}
        )`;

        ctx.fill();

        ctx.shadowBlur = 0;
    }

    // -----------------------------------------
    // CONNECT NEARBY PARTICLES
    // -----------------------------------------

    function drawConnections() {

        for (let i = 0; i < particles.length; i++) {

            for (
                let j = i + 1;
                j < particles.length;
                j++
            ) {

                const a = particles[i];
                const b = particles[j];

                const distance = Math.hypot(
                    a.x - b.x,
                    a.y - b.y
                );

                if (distance < 75) {

                    const alpha = (
                        1 - distance / 75
                    ) * 0.2;

                    ctx.beginPath();

                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);

                    ctx.strokeStyle =
                        `rgba(167, 139, 250, ${alpha})`;

                    ctx.lineWidth = 1;

                    ctx.stroke();
                }
            }
        }
    }

    // -----------------------------------------
    // DRAW RIPPLE
    // -----------------------------------------

    function drawRipples() {

        for (
            let i = ripples.length - 1;
            i >= 0;
            i--
        ) {

            const ripple = ripples[i];

            ctx.beginPath();

            ctx.arc(
                ripple.x,
                ripple.y,
                ripple.radius,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(167, 139, 250, ${ripple.opacity})`;

            ctx.lineWidth = 2;

            ctx.stroke();

            ctx.beginPath();

            ctx.arc(
                ripple.x,
                ripple.y,
                ripple.radius * 0.65,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(210, 180, 255, ${ripple.opacity * 0.6})`;

            ctx.lineWidth = 1;

            ctx.stroke();

            ripple.radius += ripple.speed;

            ripple.opacity *= 0.96;

            if (ripple.opacity < 0.02) {
                ripples.splice(i, 1);
            }
        }
    }

    // -----------------------------------------
    // MAIN ANIMATION LOOP
    // -----------------------------------------

    function animate() {

        if (cursorEffectsDisabled) {

            clearCursorEffects();

            return;
        }

        // Clear the entire canvas first.
        ctx.clearRect(
            0,
            0,
            width,
            height
        );

        // -------------------------------------
        // CLIP EFFECTS TO CHAT STAGE
        // -------------------------------------

        const rect = chatStage.getBoundingClientRect();

        ctx.save();

        ctx.beginPath();

        ctx.rect(
            rect.left,
            rect.top,
            rect.width,
            rect.height
        );

        ctx.clip();

        // Draw connections.
        drawConnections();

        // Update and draw particles.
        for (
            let i = particles.length - 1;
            i >= 0;
            i--
        ) {

            const particle = particles[i];

            particle.x += particle.vx;
            particle.y += particle.vy;

            particle.vx *= 0.985;
            particle.vy *= 0.985;

            particle.life--;

            drawParticle(particle);

            if (particle.life <= 0) {
                particles.splice(i, 1);
            }
        }

        // Draw magical ripples.
        drawRipples();

        ctx.restore();

        // -------------------------------------
        // CONTINUE ANIMATION WHEN NECESSARY
        // -------------------------------------

        if (
            particles.length > 0 ||
            ripples.length > 0
        ) {

            animationFrame =
                requestAnimationFrame(animate);

        } else {

            animationFrame = null;

            ctx.clearRect(
                0,
                0,
                width,
                height
            );
        }
    }

    // -----------------------------------------
    // POINTER MOVEMENT — DOCUMENT LEVEL
    // -----------------------------------------

    // Events are observed globally, but effects
    // are generated only inside chat-stage.

    document.addEventListener(
        "pointermove",
        handlePointerMove,
        { passive: true }
    );

    // -----------------------------------------
    // CLICK — CHAT STAGE ONLY
    // -----------------------------------------

    document.addEventListener(
        "click",
        handleClick,
        { passive: true }
    );

    // -----------------------------------------
    // DOUBLE-TAP — ZYNOVA ONLY
    // -----------------------------------------

    zynova.addEventListener(
        "pointerdown",
        handlePointerDown,
        { passive: true }
    );

    // -----------------------------------------
    // POINTER LEAVE — ZYNOVA
    // -----------------------------------------

    zynova.addEventListener(
        "pointerleave",
        () => {

            // Remember that the pointer has left Zynova.
            if (cursorEffectsDisabled) {

                hasLeftZynova = true;

            }

            // Reset movement tracking.
            active = false;

            lastTapTime = 0;

        },
        { passive: true }
    );

    // -----------------------------------------
    // POINTER ENTER — ZYNOVA
    // -----------------------------------------

    zynova.addEventListener(
        "pointerenter",
        () => {

            active = false;

            // Reactivate only after:
            // 1. Double-tap disabled the effects.
            // 2. Pointer left Zynova.
            // 3. Pointer entered Zynova again.

            if (
                cursorEffectsDisabled &&
                hasLeftZynova
            ) {

                cursorEffectsDisabled = false;

                hasLeftZynova = false;

                lastTapTime = 0;

                console.log(
                    "Zynova cursor effects reactivated 🦇💜"
                );
            }

        },
        { passive: true }
    );

    // -----------------------------------------
    // TAB VISIBILITY
    // -----------------------------------------

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                active = false;

                lastTapTime = 0;

                clearCursorEffects();
            }
        }
    );

    // -----------------------------------------
    // INITIALIZATION
    // -----------------------------------------

    console.log(
        "Midnight Violet cursor effects activated throughout chat-stage 🦇💜"
    );

});
