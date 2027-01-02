
/* ==========================================
   BEACON SUPPORT
   ZYNOVA-ONLY MAGICAL CURSOR EFFECTS
   MIDNIGHT VIOLET EDITION 🦇💜

   FEATURES:
   - Particles appear only over Zynova.
   - No cursor trail across the website.
   - Magical click ripple around Zynova.
   - Violet and purple particle colours.
   - Smooth particle connections.
   - No decorative bubbles.
   - Double-tap disables all cursor effects.
   - Cursor effects reactivate after leaving
     and re-entering Zynova.
   - Does not interfere with wing animations.
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const supportsMouse = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (!supportsMouse.matches || reducedMotion.matches) {
        return;
    }

    // Find Zynova.
    const zynova = document.getElementById("zynova");

    if (!zynova) {
        console.warn(
            "Zynova cursor effects: #zynova was not found."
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

    // Cursor effects are disabled after double-tap
    // until the pointer leaves and re-enters Zynova.
    let cursorEffectsDisabled = false;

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
    // DETECT DOUBLE-TAP
    // -----------------------------------------

    function handlePointerDown(event) {

        if (
            event.pointerType !== "mouse" &&
            event.pointerType !== "pen"
        ) {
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
            // Immediately disable cursor effects.

            cursorEffectsDisabled = true;

            clearCursorEffects();

            lastTapTime = 0;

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
    // POINTER MOVEMENT — ZYNOVA ONLY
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

        const x = event.clientX;
        const y = event.clientY;

        // First movement after entering Zynova.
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
    // CLICK — ZYNOVA ONLY
    // -----------------------------------------

    function handleClick(event) {

        if (cursorEffectsDisabled) {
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

        // Safety check.
        if (cursorEffectsDisabled) {

            clearCursorEffects();

            return;
        }

        ctx.clearRect(
            0,
            0,
            width,
            height
        );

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

        drawRipples();

        // Continue only while effects exist.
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
    // ATTACH EVENTS TO ZYNOVA ONLY
    // -----------------------------------------

    // Detect double-tap without preventing
    // Zynova's own double-tap animation.
    zynova.addEventListener(
        "pointerdown",
        handlePointerDown,
        { passive: true }
    );

    // Cursor movement over Zynova.
    zynova.addEventListener(
        "pointermove",
        handlePointerMove,
        { passive: true }
    );

    // Clicking Zynova creates a ripple,
    // unless double-tap has disabled effects.
    zynova.addEventListener(
        "click",
        handleClick,
        { passive: true }
    );

    // -----------------------------------------
    // POINTER LEAVE — REACTIVATE EFFECTS
    // -----------------------------------------

    zynova.addEventListener(
        "pointerleave",
        () => {

            active = false;

            // Allow effects again after leaving
            // Zynova following a double-tap.
            if (cursorEffectsDisabled) {

                cursorEffectsDisabled = false;

                lastTapTime = 0;

                console.log(
                    "Zynova cursor effects reactivated 🦇💜"
                );
            }

        },
        { passive: true }
    );

    // -----------------------------------------
    // POINTER ENTER
    // -----------------------------------------

    zynova.addEventListener(
        "pointerenter",
        () => {

            active = false;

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

    console.log(
        "Zynova magical cursor effects activated 🦇💜"
    );

});
