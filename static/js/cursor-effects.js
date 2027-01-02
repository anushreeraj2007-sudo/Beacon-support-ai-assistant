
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

    // Create the canvas directly under body.
    // This keeps it independent of the chat's scrolling area.
    const canvas = document.createElement("canvas");

    canvas.className = "cursor-particle-canvas";
    canvas.setAttribute("aria-hidden", "true");

    document.body.appendChild(canvas);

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
    let hue = 270;

    const particles = [];
    const ripples = [];

    const MAX_PARTICLES = 100;
    const PARTICLE_LIFE = 65;
    const MAX_RIPPLES = 12;

    // Match the canvas to the browser viewport.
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

    window.addEventListener("resize", resizeCanvas, {
        passive: true
    });

    // Create a magical particle.
    function createParticle(x, y, intensity = 1) {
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

    // Create a magical click ripple.
    function createRipple(x, y) {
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

    // Pointer movement works across the entire page.
    function handlePointerMove(event) {
        if (
            event.pointerType !== "mouse" &&
            event.pointerType !== "pen"
        ) {
            return;
        }

        const x = event.clientX;
        const y = event.clientY;

        if (!active) {
            lastX = x;
            lastY = y;
            active = true;
        }

        const distance = Math.hypot(
            x - lastX,
            y - lastY
        );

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

    // Click anywhere on the page to create a ripple.
    function handleClick(event) {
        createRipple(
            event.clientX,
            event.clientY
        );

        if (!animationFrame) {
            animate();
        }
    }

    // Draw an individual particle.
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

    // Draw expanding magical ripples.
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

    // Main animation loop.
    function animate() {
        ctx.clearRect(
            0,
            0,
            width,
            height
        );

        drawConnections();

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

    // Listen on the document, not the chat container.
    document.addEventListener(
        "pointermove",
        handlePointerMove,
        { passive: true }
    );

    document.addEventListener(
        "click",
        handleClick,
        { passive: true }
    );

    // Reset pointer tracking when the pointer leaves the viewport.
    document.addEventListener(
        "pointerout",
        (event) => {
            if (event.relatedTarget === null) {
                active = false;
            }
        },
        { passive: true }
    );

    document.addEventListener(
        "pointerover",
        (event) => {
            if (
                event.pointerType === "mouse" ||
                event.pointerType === "pen"
            ) {
                active = false;
            }
        },
        { passive: true }
    );

    // Stop animation when the browser tab is hidden.
    document.addEventListener(
        "visibilitychange",
        () => {
            if (document.hidden) {
                active = false;

                if (animationFrame) {
                    cancelAnimationFrame(animationFrame);
                    animationFrame = null;
                }

                particles.length = 0;
                ripples.length = 0;

                ctx.clearRect(
                    0,
                    0,
                    width,
                    height
                );
            }
        }
    );
});
