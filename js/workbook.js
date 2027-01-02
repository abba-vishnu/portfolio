document.addEventListener("DOMContentLoaded", () => {
    // --- F. Workbook Image Cards ---
    // Homepage preview (has data-limit): fixed 16:9 card, matching the Showcase/Lottie cards.
    // Full workbook page (no data-limit): masonry, image-only, auto aspect ratio — unchanged.
    const workbookContainer = document.getElementById("workbook-grid-container");

    if (workbookContainer && SITE_CONFIG.workbookImages) {
        const masonryColumns = Number.parseInt(SITE_CONFIG.workbookMasonryColumns, 10);
        if (!Number.isNaN(masonryColumns) && masonryColumns > 0) {
            workbookContainer.style.setProperty("--workbook-masonry-columns", String(Math.min(8, masonryColumns)));
        }
        const isPreview = "limit" in workbookContainer.dataset;
        if (isPreview) workbookContainer.style.setProperty("--showcase-video-columns", HOME_COLUMNS);
        const images = isPreview ? homePick(SITE_CONFIG.workbookImages) : SITE_CONFIG.workbookImages;
        const fallbackSrc = `${rootPath}${SITE_CONFIG.fallbackImage}`;

        // Normalise an entry: accepts both the legacy plain-string format and the new
        // object format { file, tag, title }.
        const normalizeEntry = (entry, i) => {
            if (typeof entry === "string") {
                // Legacy: derive a human title from the filename
                let base = entry.replace(/\.[^.]+$/, "");
                base = base.replace(/^\d{4,8}(-\d{1,6})?-/, "");
                base = base.replace(/[-_]+/g, " ").trim();
                return { file: entry, tag: "WORKBOOK", title: base || entry };
            }
            return {
                file:  entry.file  || "",
                tag:   entry.tag   || "WORKBOOK",
                title: entry.title || entry.file || `Image ${i + 1}`
            };
        };

        // .webm and .mp4 files are shown as silent looping videos (a lighter replacement for GIFs)
        const isVideoFile = name => /\.(webm|mp4)$/i.test(name || "");

        // One shared watcher: a video plays only while it is on screen, and pauses when scrolled away
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(en => {
                const v = en.target;
                if (en.isIntersecting) {
                    const p = v.play();
                    if (p && p.catch) p.catch(() => {});
                } else {
                    v.pause();
                }
            });
        }, { rootMargin: "200px 0px", threshold: 0.01 });

        workbookContainer.innerHTML = "";

        images.forEach((rawEntry, i) => {
            const entry = normalizeEntry(rawEntry, i);
            const isVideo = isVideoFile(entry.file);

            const card = document.createElement("div");
            const thumb = document.createElement("div");
            const media = document.createElement(isVideo ? "video" : "img");
            const fileSrc = `${rootPath}${SITE_CONFIG.workbookPath}${entry.file}`;

            media.classList.add("js-lightbox");

            let usingFallback = false;

            if (isVideo) {
                media.muted = true;
                media.setAttribute("muted", "");
                media.loop = true;
                media.playsInline = true;
                media.setAttribute("playsinline", "");
                media.preload = "metadata";
                media.setAttribute("aria-label", entry.title);

                // If the video file is missing or broken, swap in the fallback image
                media.addEventListener("error", () => {
                    if (usingFallback) return;
                    usingFallback = true;
                    videoObserver.unobserve(media);
                    const fb = document.createElement("img");
                    fb.className = media.className;
                    fb.alt = entry.title;
                    fb.src = fallbackSrc;
                    media.replaceWith(fb);
                });
                media.src = fileSrc;
            } else {
                media.loading = "lazy";
                media.decoding = "async";
                media.fetchPriority = "low";
                media.alt = entry.title;

                media.addEventListener("error", () => {
                    if (usingFallback) return;
                    usingFallback = true;
                    media.src = fallbackSrc;
                });
                media.src = fileSrc;
            }

            if (isPreview) {
                // Homepage preview: fixed 16:9 card matching Showcase/Lottie cards
                card.className = "card";
                thumb.className = "thumb-container";

                const content = document.createElement("div");
                content.className = "card-content";
                content.innerHTML = `
                    <div class="card-tag">${entry.tag}</div>
                    <h3>${entry.title}</h3>
                `;

                thumb.appendChild(media);
                card.appendChild(thumb);
                card.appendChild(content);
            } else {
                // Full workbook page: masonry tile, natural aspect ratio, light bg,
                // tag + title shown below image
                card.className = "card image-card";
                thumb.className = "thumb-container image-thumb";

                // Let CSS masonry determine the column width; the media keeps its
                // natural aspect ratio and the card avoids splitting across columns.

                const showTag = SITE_CONFIG.workbookShowTags !== false;
                const showTitle = SITE_CONFIG.workbookShowTitles !== false;
                let contentHTML = "";
                if (showTag) contentHTML += `<div class="card-tag card-tag--image">${entry.tag}</div>`;
                if (showTitle) contentHTML += `<h3>${entry.title}</h3>`;

                thumb.appendChild(media);
                card.appendChild(thumb);
                if (contentHTML) {
                    const content = document.createElement("div");
                    content.className = "card-content";
                    content.innerHTML = contentHTML;
                    card.appendChild(content);
                }
            }

            workbookContainer.appendChild(card);
            if (isVideo) videoObserver.observe(media);
        });
    }
});
