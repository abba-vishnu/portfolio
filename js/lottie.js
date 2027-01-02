// Replaces a Lottie container's contents with the fallback image
function showLottieFallback(container) {
    container.innerHTML = "";
    const img = document.createElement("img");
    img.src = FALLBACK_SRC;
    img.alt = "Missing animation";
    img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
    container.appendChild(img);
}

// Loads a Lottie file; shows the fallback if the JSON is missing or broken
function loadLottieSafely(container, path, loop = true, autoplay = true) {
    if (typeof lottie === "undefined") {
        console.warn("lottie.js is not loaded. Check the <script> tag in the page.");
        showLottieFallback(container);
        return;
    }
    try {
        const anim = lottie.loadAnimation({ container, renderer: "svg", loop, autoplay, path });
        anim.addEventListener("data_failed", () => {
            console.error(
                `Lottie file could not be loaded: ${new URL(path, document.baseURI).href}\n` +
                `If this page's address starts with file://, open the site through a local server instead (see notes).`
            );
            showLottieFallback(container);
        });
    } catch (err) {
        console.error("Lottie rendering failed for:", path, err);
        showLottieFallback(container);
    }
}

//-------------- 3b. Lottie Card List Generator (lottie/index.html) -------------
document.addEventListener("DOMContentLoaded", () => {
    const lottieContainer = document.getElementById("lottie-grid-container");
    if (!lottieContainer || !SITE_CONFIG.lottieFiles) return;

    lottieContainer.innerHTML = "";

    // Only start each animation when its card scrolls into view
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);

            loadLottieSafely(entry.target, entry.target.dataset.src);
        });
    }, { rootMargin: "600px 0px", threshold: 0.01 }); // starts loading well before it's visible, but only once nearby — never during initial render

    // data-limit="6" on the container shows only the first 6; no attribute shows all
    const isHome = "limit" in lottieContainer.dataset;
    lottieContainer.style.setProperty("--showcase-video-columns",
        isHome ? HOME_COLUMNS : gridSetting(SITE_CONFIG.lottieColumns, 3));
    const lottieList = isHome ? homePick(SITE_CONFIG.lottieFiles) : SITE_CONFIG.lottieFiles;

    // Normalise a Lottie entry: accepts both the legacy plain-string format and the
    // new object format { file, tag, title }.
    const normalizeLottieEntry = (entry, i) => {
        if (typeof entry === "string") {
            return { file: entry, tag: "LOTTIE", title: entry.replace(/\.json$/i, "") };
        }
        return {
            file:  entry.file  || "",
            tag:   entry.tag   || "LOTTIE",
            title: entry.title || (entry.file || "").replace(/\.json$/i, "") || `Animation ${i + 1}`
        };
    };

    lottieList.forEach((rawEntry, i) => {
        const entry = normalizeLottieEntry(rawEntry, i);

        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <div class="lottie-thumb"></div>
            <div class="card-content">
                <div class="card-tag">${entry.tag}</div>
                <h3>${entry.title}</h3>
            </div>
        `;

        const stage = card.querySelector(".lottie-thumb");
        stage.dataset.src = `${rootPath}${SITE_CONFIG.lottiePath}${entry.file}`;

        lottieContainer.appendChild(card);
        observer.observe(stage);
    });
});

//-------------- 7. Automatic Lottie Animation Injector ------------------------------

// --- Bulletproof & Lazy-Loaded Custom Lottie Web Component ---
class LottieBox extends HTMLElement {
    connectedCallback() {
        try {
            // 1. Safe Styling Setup
            this.style.display = 'block';
            this.style.width = this.getAttribute('width') || '100%';
            this.style.maxWidth = this.getAttribute('max-width') || '800px';
            this.style.height = this.getAttribute('height') || '600px';
            this.style.margin = this.getAttribute('margin') || '0 auto';

            const jsonFile = this.getAttribute('src') || 'MazeAnim.json';
            // Uses the global rootPath variable established at the top of your script
            const jsonPath = jsonFile.startsWith('http') ? jsonFile : `${rootPath}${jsonFile}`;
            
            const loopVal = this.getAttribute('loop') !== 'false';
            const autoplayVal = this.getAttribute('autoplay') !== 'false';

            // 2. Intersection Observer for Performance & Viewport Triggering
            const observerOptions = {
                root: null,
                rootMargin: '600px 0px', // Starts loading well before it enters the screen, so it's ready by the time you scroll to it
                threshold: 0.01
            };

            const observer = new IntersectionObserver((entries, observerInstance) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        observerInstance.unobserve(entry.target); // Stop observing once triggered
                        
                        // 3. Safe Execution Check
                        loadLottieSafely(this, jsonPath, loopVal, autoplayVal);
                    }
                });
            }, observerOptions);

            observer.observe(this);

        } catch (initError) {
            console.error("LottieBox component failed to initialize:", initError);
        }
    }
}

// Register the custom element safely
if (!customElements.get('lottie-box')) {
    customElements.define('lottie-box', LottieBox);
}
