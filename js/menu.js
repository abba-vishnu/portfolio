//-------------- Menu data: used by both headers and the glass panel -------------
const GAME_URL = "https://abba-vishnu.github.io/chrono_thread";
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const WORK_ITEMS = [
    { label: "Showcase", path: "showcase/index.html", icon: icon('<path d="M8 5v14l11-7z"/>') },
    { label: "Workbook", path: "workbook/index.html", icon: icon('<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>') },
    { label: "Lottie",   path: "lottie/index.html",   icon: icon('<path d="M12 3l9 9-9 9-9-9z"/>') }
];
const NAV_ITEMS = [
    { label: "Capabilities", hash: "capabilities", icon: icon('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>') },
    { label: "Toolkit",      hash: "toolkit",      icon: icon('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>') },
    { label: "Journey",      hash: "journey",      icon: icon('<path d="M5 21V4h12l-2 4 2 4H5"/>') },
    { label: "Contact",      hash: "contact",      icon: icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>') }
];
const GAME_ICON = icon('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><path d="M15.5 11.5h.01M18 13.5h.01"/>');
const EXTERNAL_ICON = icon('<path d="M14 5h5v5"/><path d="M19 5l-8 8"/><path d="M17 14v5H5V7h5"/>');

//-------------- Sticky header and hero header ----------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // --- Links shown inline in both headers (phones use the glass panel instead) ---
    const navLinksHTML = `<button type="button" class="work-toggle" aria-haspopup="true" aria-expanded="false">Work &#9662;</button>`
        + NAV_ITEMS.map(item => `<a href="${rootPath}index.html#${item.hash}">${item.label}</a>`).join("");

    // --- B. Dynamic Navigation Header Injector ---
    const header = document.getElementById("site-header");
    if (header) {
        header.innerHTML = `
            <div class="nav-left">
                <a href="${rootPath}index.html" id="header-brand-link" class="nav-brand" style="display: flex; align-items: center; gap: 12px; text-decoration: none; color: inherit;">
                    <img class="nav-logo" src="${rootPath}assets/images/logo_white.png" alt="Logo" />
                    <span class="nav-brand-text">
                        <span id="brand-name">${SITE_CONFIG.name.toUpperCase()}</span>
                        <span class="nav-separator"></span>
                        <span class="nav-designation" id="nav-designation">${SITE_CONFIG.title}</span>
                    </span>
                </a>
            </div>
            <button class="mobile-menu-toggle" aria-label="Toggle Navigation" aria-expanded="false">
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="3" y1="12" x2="21" y2="12"></line>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
            </button>
            <nav class="nav-links">
                ${navLinksHTML}
            </nav>
        `;


        // Header Scroll Visibility Trigger
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('header-visible');
            } else {
                header.classList.remove('header-visible');
            }
        });
    }

    // --- C. Dynamic Banner Hero Injector ---
    const heroBar = document.getElementById("hero-top-bar");
    if (heroBar) {
        // Automatically grabs from HTML data-badge attribute, or falls back to global config
        const badgeText = heroBar.dataset.badge || SITE_CONFIG.title;
        const taglineText = heroBar.dataset.tagline || "Over a decade of motion design and visual storytelling...";

        heroBar.innerHTML = `
            <a href="${rootPath}index.html" class="hero-left hero-home-link" style="display: flex; align-items: center; gap: 16px; text-decoration: none; color: inherit;">
				<img src="${rootPath}assets/images/logo_white.png" alt="${SITE_CONFIG.name} Logo" style="height: 48px; width: auto; display: block;">
				<h1 class="hero-name" id="hero-name">${SITE_CONFIG.name}</h1>
			</a>
            <div class="hero-separator"></div>
            <div class="hero-right">
                <span class="hero-badge" id="hero-badge">${badgeText}</span>
                <p class="hero-tagline" id="hero-tagline">${taglineText}</p>
            </div>
            <button class="mobile-menu-toggle hero-menu-toggle" aria-label="Toggle Navigation" aria-expanded="false">
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="3" y1="12" x2="21" y2="12"></line>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
            </button>
            <nav class="hero-nav" aria-label="Page sections">
                ${navLinksHTML}
            </nav>
        `;

    }
});

//-------------- Menu panel: the button and its panel are one shape ---------------
// "Work" (wide screens) or the menu button (phones) flows into the panel.
// It lives on <body> so it can sit above either header.
// The shape is drawn once and only faded in, which keeps the animation smooth.
const GlassMenu = (() => {
    const FADE = 160;   // keep in step with the transition in header.css
    const wide = window.matchMedia("(min-width: 900px)");
    let root, fill, outline, path, tab, body;
    let trigger = null, shape = null, timer = null, openedAt = 0;

    const isCurrent = href => {
        const clean = p => p.replace(/index\.html$/, "");
        const url = new URL(href, document.baseURI);
        return !url.hash && clean(url.pathname) === clean(location.pathname);
    };

    function row(href, item) {
        return `<a class="gm-row" href="${href}"${isCurrent(href) ? ' aria-current="page"' : ""}>
            <span class="gm-icon">${item.icon}</span>${item.label}
        </a>`;
    }

    function content(isWide) {
        const work = WORK_ITEMS.map(item => row(rootPath + item.path, item)).join("");
        const sections = isWide ? "" : '<div class="gm-line"></div>'
            + NAV_ITEMS.map(item => row(`${rootPath}index.html#${item.hash}`, item)).join("");
        const game = `<a class="gm-row gm-game" href="${GAME_URL}" target="_blank" rel="noopener noreferrer">
            <span class="gm-icon">${GAME_ICON}</span>Play Chrono-Thread<span class="gm-external">${EXTERNAL_ICON}</span>
        </a>`;
        return work + sections + game;
    }

    function build() {
        root = document.createElement("div");
        root.id = "glass-menu";
        root.hidden = true;
        root.innerHTML = `
            <div class="gm-fill"></div>
            <svg class="gm-outline" aria-hidden="true"><path/></svg>
            <button type="button" class="gm-tab"></button>
            <nav class="gm-body" aria-label="Menu"></nav>`;
        document.body.appendChild(root);
        [fill, outline, tab, body] = root.children;
        path = outline.firstElementChild;
        tab.addEventListener("click", () => close(true));
        body.addEventListener("click", e => { if (e.target.closest("a")) close(); });
        root.addEventListener("focusout", e => { if (e.relatedTarget && !root.contains(e.relatedTarget)) close(); });
    }

    // Work out where the tab and the panel sit, from the button's position
    function measure() {
        const r = trigger.getBoundingClientRect();
        const isWide = wide.matches;
        const screen = document.documentElement.clientWidth;
        const padX = isWide ? 16 : Math.max(0, (44 - r.width) / 2);
        const padY = isWide ? 10 : Math.max(0, (44 - r.height) / 2);
        const s = { l: r.left - padX, r: r.right + padX, t: Math.max(2, r.top - padY), top: r.bottom + padY + 14 };

        const width = Math.min(isWide ? 224 : 240, screen - 24);
        let L = isWide ? (s.l + s.r - width) / 2 : s.r - width;
        L = Math.max(12, Math.min(L, screen - 12 - width));
        let R = L + width;
        if (s.l - L < 32) L = s.l;   // too narrow for a curved shoulder: make that side straight
        if (R - s.r < 32) R = s.r;
        Object.assign(s, { L, R });

        tab.style.cssText = `left:${s.l}px;top:${s.t}px;width:${s.r - s.l}px;height:${r.bottom + padY - s.t}px`;
        body.style.cssText = `left:${L}px;top:${s.top}px;width:${R - L}px;max-height:${window.innerHeight - s.top - 12}px`;
        s.bottom = s.top + body.offsetHeight;
        shape = s;
    }

    // One outline for the whole object
    function draw() {
        const { l, r, t, top, L, R, bottom: B } = shape;
        const k = 12;                                   // tab corners
        const c = 16;                                   // panel corners
        const sl = Math.min(14, (l - L) / 2), sr = Math.min(14, (R - r) / 2);   // curved shoulders
        const cl = Math.min(c, (l - L) / 2), cr = Math.min(c, (R - r) / 2);
        const d = `M${l} ${t + k}Q${l} ${t} ${l + k} ${t}L${r - k} ${t}Q${r} ${t} ${r} ${t + k}`
            + `L${r} ${top - sr}Q${r} ${top} ${r + sr} ${top}L${R - cr} ${top}Q${R} ${top} ${R} ${top + cr}`
            + `L${R} ${B - c}Q${R} ${B} ${R - c} ${B}L${L + c} ${B}Q${L} ${B} ${L} ${B - c}`
            + `L${L} ${top + cl}Q${L} ${top} ${L + cl} ${top}L${l - sl} ${top}Q${l} ${top} ${l} ${top - sl}Z`;
        fill.style.clipPath = `path("${d}")`;
        path.setAttribute("d", d);
    }

    function release() {
        clearTimeout(timer);
        if (!trigger) return;
        trigger.setAttribute("aria-expanded", "false");
        trigger = null;
        root.classList.remove("gm-open");
        root.hidden = true;
    }

    function open(button, byKeyboard) {
        if (!root) build();
        release();
        trigger = button;
        openedAt = window.scrollY;
        const isWide = wide.matches;
        body.innerHTML = content(isWide);
        tab.innerHTML = isWide ? "Work &#9652;" : icon('<path d="M6 6l12 12M18 6L6 18"/>');
        tab.setAttribute("aria-label", "Close menu");
        root.hidden = false;
        measure();
        draw();
        trigger.setAttribute("aria-expanded", "true");
        root.offsetWidth;   // apply the starting state so the fade runs
        root.classList.add("gm-open");
        if (byKeyboard) body.querySelector("a").focus();
    }

    function close(returnFocus) {
        if (!trigger) return;
        const button = trigger;
        root.classList.remove("gm-open");
        clearTimeout(timer);
        timer = setTimeout(() => { release(); if (returnFocus) button.focus(); }, FADE);
    }

    document.addEventListener("click", e => {
        const button = e.target.closest(".work-toggle, .mobile-menu-toggle");
        if (button) open(button, e.detail === 0);
        else if (trigger && !root.contains(e.target)) close();
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(true); });
    window.addEventListener("blur", () => close());   // a click inside the embedded video
    // The headers move when the page scrolls, so the menu closes
    window.addEventListener("scroll", () => { if (trigger && Math.abs(window.scrollY - openedAt) > 12) close(); }, { passive: true });
    let lastWide = wide.matches;
    window.addEventListener("resize", () => {
        if (wide.matches !== lastWide) { lastWide = wide.matches; if (root) release(); }
        else if (trigger) { measure(); draw(); }
    });

    return { close };
})();

//-------------- 9. Logo / name link: go home, or scroll to top if already home ----------
document.addEventListener("DOMContentLoaded", () => {
    const stripIndex = path => path.replace(/index\.html$/, "");

    document.querySelectorAll("#header-brand-link, .hero-home-link").forEach(link => {
        link.addEventListener("click", (e) => {
            const target = new URL(link.href, document.baseURI);
            if (stripIndex(target.pathname) === stripIndex(location.pathname)) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
                history.replaceState(null, "", location.pathname + location.search); // drop any #section from the address
            }
        });
    });
});
