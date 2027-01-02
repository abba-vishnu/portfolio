//-------------- Root path: worked out from where this file was loaded ----------
// Pages use "js/core.js" or "../js/core.js"; everything before "js/" is the site root.
const rootPath = (document.currentScript.getAttribute("src").split("js/core.js")[0]) || "./";

//-------------- 2. Universal Favicon Injector -----------------------------------
// Only for pages that don't set their own icons; uses the same config values as index.html
if (!document.querySelector('link[rel="icon"]')) {
    [["light", SITE_CONFIG.faviconLight, "logo_white"], ["dark", SITE_CONFIG.faviconDark, "logo_black"]]
        .forEach(([scheme, custom, logo]) => {
            const icon = document.createElement("link");
            icon.rel = "icon";
            icon.href = rootPath + (custom || SITE_CONFIG.faviconNeutral || `assets/images/${logo}.png`);
            icon.media = `(prefers-color-scheme: ${scheme})`;
            document.head.appendChild(icon);
        });
}

// Grid settings and home page picks
const gridSetting = (value, fallback) => Math.max(1, Math.min(8, parseInt(value, 10) || fallback));
const HOME_COLUMNS = gridSetting(SITE_CONFIG.homeColumns, 3);
const HOME_SLOTS = HOME_COLUMNS * gridSetting(SITE_CONFIG.homeRows, 2);
// Featured first (in list order), then the rest from the top
const homePick = list => [...list.filter(e => e.featured), ...list.filter(e => !e.featured)].slice(0, HOME_SLOTS);


//-------------- 2b. Universal Missing-Asset Fallback ----------------------------
// Any <img> that fails to load (on any page) is swapped for the fallback image.
const FALLBACK_SRC = `${rootPath}${SITE_CONFIG.fallbackImage}`;
const FALLBACK_ABS = new URL(FALLBACK_SRC, document.baseURI).href;

function applyImageFallback(img) {
    if (img.src === FALLBACK_ABS) return; // already the fallback: avoid an endless loop
    img.removeAttribute("srcset");
    img.src = FALLBACK_SRC;
}

// "error" events don't bubble, but they can be caught in the capture phase.
// This also covers images that are added later by JavaScript.
document.addEventListener("error", (e) => {
    if (e.target && e.target.tagName === "IMG") applyImageFallback(e.target);
}, true);

// Catch images that already failed before this script started running
window.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("img").forEach(img => {
        if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) {
            applyImageFallback(img);
        }
    });
});

//-------------- Back button and config data binding ----------------------------
document.addEventListener("DOMContentLoaded", () => {
    // --- Back button ---
    const backContainer = document.getElementById("back-button-container");
    if (backContainer) {
        const pathToHome = `${rootPath}index.html`;

        backContainer.innerHTML = `
            <a href="${pathToHome}" class="btn" style="display: inline-flex; width: auto; padding: 10px 20px; font-size: 0.9rem; align-items: center; gap: 8px; text-decoration: none;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                Back
            </a>
        `;
    }

    // --- D. Global Config Data Binding (Titles, Names, Links) ---
    const pageTitle = document.getElementById("page-title");
    if (pageTitle) pageTitle.textContent = `${SITE_CONFIG.name} — ${SITE_CONFIG.title}`;

    const brandName = document.getElementById("brand-name");
    if (brandName) brandName.textContent = SITE_CONFIG.name.toUpperCase();

    const heroName = document.getElementById("hero-name");
    if (heroName) heroName.textContent = SITE_CONFIG.name;

    // Footer: built entirely from config so every page just needs an empty .footer-bottom div
    document.querySelectorAll(".footer-bottom").forEach(el => {
        const year = new Date().getFullYear();
        const tagline = SITE_CONFIG.footerText || "Visual design, in motion.";
        el.innerHTML = `<p>&copy; ${year} ${SITE_CONFIG.name} &bull; ${tagline}</p>`;
    });

    // Contact & Social Data Binding
    document.querySelectorAll(".contact-location").forEach(el => {
        el.textContent = SITE_CONFIG.location;
    });

    document.querySelectorAll(".contact-email").forEach(el => {
        el.textContent = SITE_CONFIG.email;
        el.href = `mailto:${SITE_CONFIG.email}`;
    });

    document.querySelectorAll(".resume-pdf-btn").forEach(el => {
        const fileUrl = `${rootPath}${SITE_CONFIG.resumePdf}`;
        el.href = fileUrl;

        el.addEventListener('click', function(e) {
            e.preventDefault(); // Prevent browser from navigating or opening it inline
            const fileName = fileUrl.substring(fileUrl.lastIndexOf('/') + 1) || 'Abba_Vishnu_Resume.pdf';

            fetch(fileUrl)
                .then(response => response.blob())
                .then(blob => {
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.style.display = 'none';
                    a.href = url;
                    a.download = fileName;
                    document.body.appendChild(a);
                    a.click();
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                })
                .catch(() => {
                    // Fallback: opens in a new tab if strict CORS policies block the fetch
                    window.open(fileUrl, '_blank');
                });
        });
    });

	document.querySelectorAll(".resume-docx-btn").forEach(el => {
		el.href = `${rootPath}${SITE_CONFIG.resumeDocx}`;
	});

    document.querySelectorAll("a[href^='tel:']").forEach(el => {
        el.textContent = SITE_CONFIG.phone;
        el.href = `tel:${SITE_CONFIG.phoneRaw}`;
    });

    document.querySelectorAll("a[href*='linkedin.com']").forEach(el => {
        el.href = SITE_CONFIG.socials.linkedin;
    });

    document.querySelectorAll("a[href*='vimeo.com']").forEach(el => {
        el.href = SITE_CONFIG.socials.vimeo;
    });
});

//-------------- 4. Dynamic Header Height Calculator ----------------------------
function updateHeaderOffset() {
    const header = document.getElementById('site-header');
    if (header) {
        const headerHeight = header.offsetHeight + 16;
        document.documentElement.style.setProperty('--header-height', `${headerHeight}px`);
    }
}

window.addEventListener('load', updateHeaderOffset);
window.addEventListener('resize', updateHeaderOffset);
