document.addEventListener("DOMContentLoaded", () => {
    // --- E. Automatic Mixed Showcase Generator (YouTube & Vimeo) ---
    const container = document.getElementById("vimeo-grid-container");
    
    if (container && typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG.showcaseVideos) {
        container.innerHTML = ""; // Clear existing placeholder content
		
		// data-limit marks the home page preview
        const isHome = "limit" in container.dataset;
        container.style.setProperty("--showcase-video-columns",
            isHome ? HOME_COLUMNS : gridSetting(SITE_CONFIG.showcaseVideoColumns, 3));
        const videos = isHome ? homePick(SITE_CONFIG.showcaseVideos) : SITE_CONFIG.showcaseVideos;

        videos.forEach(video => {
            let thumbSrc = "";
            let dataAttr = "";

            if (video.platform === "youtube") {
                thumbSrc = `https://img.youtube.com/vi/${video.id}/hqdefault.jpg`;
            } else if (video.platform === "vimeo") {
                thumbSrc = `https://vumbnail.com/${encodeURIComponent(video.id)}.jpg`;
                dataAttr = `data-vimeo-id="${video.id}"`;
            }

            const previewSrc = video.preview ? `${rootPath}${video.preview}` : "";
            // The thumbnail is always there; the preview (if any) is layered on top of it
            const mediaHTML = `<img src="${thumbSrc}" ${dataAttr} alt="${video.title}" loading="lazy" decoding="async">`
                + (previewSrc
                    ? `<video class="card-preview-video" src="${previewSrc}" muted loop playsinline preload="none" aria-hidden="true"></video>`
                    : "");

            const cardHTML = `
                <div class="card">
                    <a href="${video.link}" target="_blank" rel="noopener" class="card-link">
                        <div class="thumb-container">
                            ${mediaHTML}
                            <div class="play-overlay">
                                <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                            </div>
                        </div>
                        <div class="card-content">
                            <div class="card-tag">${video.tag}</div>
                            <h3>${video.title}</h3>
                        </div>
                    </a>
                </div>
            `;
            container.innerHTML += cardHTML;
        });

    }

    // Hover / focus behaviour for every preview, on any page
    const players = new Map();   // card -> { start, stop }
    document.querySelectorAll("video.card-preview-video").forEach(vid => {
        const card = vid.closest(".card");
        let wanted = false; // true while the pointer or keyboard focus is on the card
        vid.muted = true;   // required for play() without a click

        const start = () => {
            wanted = true;
            vid.play().catch(() => {});
        };
        const stop = () => {
            wanted = false;
            card.classList.remove("is-previewing"); // thumbnail shows again
            vid.pause();
            vid.currentTime = 0;
        };

        // Reveal only once frames are really playing, so there is no black flash
        vid.addEventListener("playing", () => {
            if (wanted) card.classList.add("is-previewing");
        });
        // Missing or broken preview file: drop it and keep the thumbnail
        vid.addEventListener("error", () => {
            card.classList.remove("is-previewing");
            vid.remove();
        }, { once: true });

        players.set(card, { start, stop });

        // Mouse only here: a tap on a phone just opens the video. Touch screens are handled below.
        card.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") start(); });
        card.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") stop(); });
        card.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) start(); });
        card.addEventListener("focusout", stop);
    });

    // --- Touch screens: highlight and play the card nearest the middle of the screen ---
    const touch = window.matchMedia("(hover: none)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!container || !players.size) return;
    let current = null, timer = null;

    function nearestCard() {
        const midX = window.innerWidth / 2, midY = window.innerHeight / 2;
        let best = null, bestDistance = Infinity;
        container.querySelectorAll(".card").forEach(card => {
            const r = card.getBoundingClientRect();
            const x = r.left + r.width / 2, y = r.top + r.height / 2;
            if (y < window.innerHeight * 0.2 || y > window.innerHeight * 0.8) return;
            const distance = Math.hypot(x - midX, y - midY);
            if (distance < bestDistance) { best = card; bestDistance = distance; }
        });
        return best;
    }

    function pick() {
        const next = touch.matches && !calm.matches && !document.hidden ? nearestCard() : null;
        if (current && current !== next) {
            current.classList.remove("is-centred");
            players.get(current)?.stop();
        }
        current = next;
        if (current) {
            current.classList.add("is-centred");
            players.get(current)?.start();   // one preview at a time
        }
    }

    // Wait for the scroll to settle, so cards flicked past are never downloaded
    const pickSoon = () => {
        if (!touch.matches && !current) return;
        clearTimeout(timer);
        timer = setTimeout(pick, 150);
    };
    window.addEventListener("scroll", pickSoon, { passive: true });
    window.addEventListener("resize", pickSoon);
    window.addEventListener("load", pickSoon);
    document.addEventListener("visibilitychange", pick);   // pause in the background, resume on return
    pickSoon();
});
