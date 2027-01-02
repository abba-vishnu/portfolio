//-------------- 11. Chrono-Thread card: looping illustration drawn in code ----------
document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector(".game-preview");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gaps = [110, 160, 90, 150];   // gap centres, repeated
    const SPACING = 220, SPEED = 110, H = 270;
    let frame = null, t = 1, W = 480, X = 300;

    const gapAt = i => gaps[((i % gaps.length) + gaps.length) % gaps.length];
    const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
    // Height of the thread: eases from one gap to the next
    const pathY = distance => {
        const p = distance / SPACING, i = Math.floor(p), f = p - i;
        return gapAt(i) + (gapAt(i + 1) - gapAt(i)) * f * f * (3 - 2 * f);
    };

    function draw() {
        const run = t * SPEED;
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#0d0f18";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#17202b";
        for (let x = -(run % 40); x < W; x += 40) ctx.fillRect(x, 0, 1, H);
        for (let y = 20; y < H; y += 40) ctx.fillRect(0, y, W, 1);

        ctx.shadowBlur = 14;
        ctx.fillStyle = ctx.shadowColor = "#ff2b86";
        const first = Math.floor(run / SPACING) - 1;
        for (let i = first; i <= first + W / SPACING + 2; i++) {
            const x = i * SPACING - run, y = gapAt(i);
            ctx.fillRect(x - 7, -20, 14, y - 20);            // top wall
            ctx.fillRect(x - 7, y + 40, 14, H - y);          // bottom wall
        }

        const head = pathY(run + X), tail = pathY(run + X - 36);
        ctx.fillStyle = ctx.strokeStyle = ctx.shadowColor = "#fff";
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(X - 36, tail); ctx.lineTo(X, head); ctx.stroke();
        dot(X - 36, tail, 8);
        dot(X, head, 11);

        // Dark fade on the left keeps the card text readable
        ctx.shadowBlur = 0;
        const fade = ctx.createLinearGradient(0, 0, W * 0.75, 0);
        fade.addColorStop(0, "rgba(13,15,24,.96)");
        fade.addColorStop(0.6, "rgba(13,15,24,.8)");
        fade.addColorStop(1, "rgba(13,15,24,0)");
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, W * 0.75, H);
    }

    // Match the drawing to the card's shape, so nothing stretches
    new ResizeObserver(() => {
        const { clientWidth: cw, clientHeight: ch } = canvas;
        if (!cw || !ch) return;
        const ratio = window.devicePixelRatio || 1;
        canvas.width = cw * ratio;
        canvas.height = ch * ratio;
        const scale = canvas.height / H;
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        W = canvas.width / scale;
        X = W * 0.72;
        draw();
    }).observe(canvas);

    draw();
    if (still) return;
    let last = null;
    const tick = now => {
        if (last !== null) t += Math.min(now - last, 50) / 1000;
        last = now;
        draw();
        frame = requestAnimationFrame(tick);
    };
    // Animate only while the card is on screen
    new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        last = null;
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    }).observe(canvas);
});
