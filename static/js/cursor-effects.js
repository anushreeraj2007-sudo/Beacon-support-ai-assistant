
/* ==========================================
   BEACON SUPPORT - AURORA CURSOR EFFECTS
   Interactive particles, energy trails and ripples
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {
    const chat = document.getElementById("chat");

    if (!chat) return;

    const supportsMouse = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (!supportsMouse.matches || reducedMotion.matches) return;

    // Create the animation canvas.
    const canvas = document.createElement("canvas");
    canvas.className = "cursor-particle-canvas";
    canvas.setAttribute("aria-hidden", "true");

    chat.prepend(canvas);

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        canvas.remove();
        return;
    }

    let width = 0;
    let height = 0;
    let animationFrame = null;
    let active = false;
    let lastX = 0;
    let lastY = 0;
    let hue = 170;

    const particles = [];
    const ripples = [];

    const MAX_PARTICLES = 100;
    const PARTICLE_LIFE = 65;

    // Canvas sizing.
    function resizeCanvas() {
        const rect = chat.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = rect.width;
        height = rect.height;

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(chat);

    // Create a glowing particle.
    function createParticle(x, y, intensity = 1) {
        if (particles.length >= MAX_PARTICLES) {
            particles.shift();
        }

        particles.push({
            x,
            y,

            vx: (Math.random() - 0.5) * 1.8,
            vy: (Math.random() - 0.5) * 1.8,

            size: Math.random() * 3 + 1,
            life: PARTICLE_LIFE * intensity,
            maxLife: PARTICLE_LIFE * intensity,

            hue: hue + Math.random() * 65,
            drift: Math.random() * 0.04
        });
    }

    // Create an expanding click ripple.
    function createRipple(x, y) {
        ripples.push({
            x,
            y,
            radius: 2,
            opacity: 0.8,
            speed: 3.2
        });

        // Add a small burst of particles.
        for (let i = 0; i < 18; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;

            if (particles.length < MAX_PARTICLES) {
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
    }

    // Mouse movement.
    function handlePointerMove(event) {
        if (event.pointerType !== "mouse" &&
            event.pointerType !== "pen") {
            return;
        }

        const rect = chat.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        if (!active) {
            lastX = x;
            lastY = y;
            active = true;
            chat.classList.add("cursor-active");
        }

        const distance = Math.hypot(x - lastX, y - lastY);

        // Add particles along the cursor path.
        const count = Math.min(
            Math.floor(distance / 5),
            8
        );

        for (let i = 0; i < count; i++) {
            const progress = (i + 1) / (count + 1);

            const px = lastX + (x - lastX) * progress;
            const py = lastY + (y - lastY) * progress;

            createParticle(px, py);
        }

        lastX = x;
        lastY = y;

        hue = (hue + 0.5) % 360;

        if (!animationFrame) {
            animate();
        }
    }

    // Mouse enters.
    function handlePointerEnter(event) {
        if (event.pointerType !== "mouse" &&
            event.pointerType !== "pen") {
            return;
        }

        active = true;
        chat.classList.add("cursor-active");
    }

    // Mouse leaves.
    function handlePointerLeave() {
        active = false;
        chat.classList.remove("cursor-active");
    }

    // Click creates energy ripple.
    function handleClick(event) {
        const rect = chat.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        createRipple(x, y);

        if (!animationFrame) {
            animate();
        }
    }

    // Draw a particle.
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

        ctx.fillStyle = `hsla(${particle.hue}, 90%, 65%, ${alpha})`;

        ctx.shadowBlur = 14;
        ctx.shadowColor = `hsla(${particle.hue}, 90%, 65%, ${alpha})`;

        ctx.fill();

        ctx.shadowBlur = 0;
    }

    // Connect nearby particles.
    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const a = particles[i];
                const b = particles[j];

                const distance = Math.hypot(
                    a.x - b.x,
                    a.y - b.y
                );

                if (distance < 75) {
                    const alpha = (1 - distance / 75) * 0.2;

                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);

                    ctx.strokeStyle =
                        `rgba(55, 150, 175, ${alpha})`;

                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
    }

    // Draw expanding ripples.
    function drawRipples() {
        for (let i = ripples.length - 1; i >= 0; i--) {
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
                `rgba(30, 145, 160, ${ripple.opacity})`;

            ctx.lineWidth = 2;
            ctx.stroke();

            // Second softer ring.
            ctx.beginPath();

            ctx.arc(
                ripple.x,
                ripple.y,
                ripple.radius * 0.65,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                `rgba(135, 115, 210, ${ripple.opacity * 0.6})`;

            ctx.lineWidth = 1;
            ctx.stroke();

            ripple.radius += ripple.speed;
            ripple.opacity *= 0.96;

            if (ripple.opacity < 0.02) {
                ripples.splice(i, 1);
            }
        }
    }

    // Main animation loop.
    function animate() {
        ctx.clearRect(0, 0, width, height);

        // Draw particle connections.
        drawConnections();

        // Update and draw particles.
        for (let i = particles.length - 1; i >= 0; i--) {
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

        // Continue while particles or ripples remain.
        if (particles.length > 0 || ripples.length > 0) {
            animationFrame = requestAnimationFrame(animate);
        } else {
            animationFrame = null;
            ctx.clearRect(0, 0, width, height);
        }
    }

    // Events.
    chat.addEventListener("pointerenter", handlePointerEnter);
    chat.addEventListener("pointermove", handlePointerMove);
    chat.addEventListener("pointerleave", handlePointerLeave);
    chat.addEventListener("click", handleClick);

    // Clean up if the page is hidden.
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            active = false;
            chat.classList.remove("cursor-active");

            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
                animationFrame = null;
            }

            particles.length = 0;
            ripples.length = 0;

            ctx.clearRect(0, 0, width, height);
        }
    });
});
