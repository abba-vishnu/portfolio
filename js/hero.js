//-------------- Hero banner video (home page) -----------------------------------
document.addEventListener("DOMContentLoaded", () => {
    // --- C0. Hero Banner Video (home page only) ---
    const heroIframe = document.getElementById("hero-video-iframe");
    if (heroIframe && SITE_CONFIG.heroVideo && SITE_CONFIG.heroVideo.id) {
        const hv = SITE_CONFIG.heroVideo;
        heroIframe.src = hv.platform === "youtube"
            ? `https://www.youtube-nocookie.com/embed/${hv.id}?autoplay=1&mute=1&loop=1&controls=0&playsinline=1&playlist=${hv.id}`
            : `https://player.vimeo.com/video/${hv.id}?autoplay=1&muted=1&loop=1&controls=0&playsinline=1`;
        heroIframe.referrerPolicy = "strict-origin-when-cross-origin";
    }
    const heroPoster = document.getElementById("hero-poster");
    if (heroPoster && SITE_CONFIG.heroPoster) {
        heroPoster.src = `${rootPath}${SITE_CONFIG.heroPoster}`;
    }
});

//-------------- 8. Header morph: hero bar -> sticky menu ----------
document.addEventListener("DOMContentLoaded", () => {
    const heroBar = document.getElementById("hero-top-bar");
    const heroSection = document.querySelector(".hero-section");
    if (!heroBar || !heroSection) return;   // other pages keep the normal sticky menu

    const WIDE_MIN = 1200;          // width >= this: desktop morph
    const SMALL_MAX = 900;          // width <= this: phone / small-tablet morph (match your hamburger breakpoint)
    const SMALL_ENABLED = true;     // set to false to switch the phone/tablet morph off
    const MORPH_DISTANCE = 160;     // px of scrolling over which the header shrinks

    const mqWide = window.matchMedia(`(min-width: ${WIDE_MIN}px)`);
    const mqSmall = window.matchMedia(`(max-width: ${SMALL_MAX}px)`);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const logo = heroBar.querySelector(".hero-left img");

    let mode = "";          // "", "header-morph" (desktop) or "header-morph-small" (phone/tablet)
    let ticking = false;

    function currentMode() {
        if (mqWide.matches) return "header-morph";
        if (SMALL_ENABLED && mqSmall.matches) return "header-morph-small";
        return "";
    }

    // The phone layout needs the logo's width/height ratio to line things up
    function setLogoAspect() {
        if (logo && logo.naturalWidth && logo.naturalHeight) {
            heroBar.style.setProperty("--logo-aspect", (logo.naturalWidth / logo.naturalHeight).toFixed(4));
        }
    }

    function setProgress() {
        const raw = Math.min(Math.max(window.scrollY / MORPH_DISTANCE, 0), 1);
        const p = reduceMotion.matches ? (raw >= 0.5 ? 1 : 0) : raw;   // snap if reduced motion
        heroBar.style.setProperty("--p", p.toFixed(3));
        heroBar.classList.toggle("is-compact", p >= 0.5);
        ticking = false;
    }

    function onScroll() {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(setProgress);
        }
    }

    // Measure the bar fully expanded (spacer height) and fully collapsed (anchor offset)
    function measure() {
        heroBar.style.setProperty("--p", "0");
        heroBar.classList.remove("is-compact");
        const expandedH = heroBar.offsetHeight;

        heroBar.style.setProperty("--p", "1");
        heroBar.classList.add("is-compact");
        const compactH = heroBar.offsetHeight;

        heroSection.style.setProperty("--hero-bar-h", expandedH + "px");
        document.documentElement.style.setProperty("--header-height", (compactH + 16) + "px");
        setProgress();
    }

    function sync() {
        const next = currentMode();
        if (next === mode) {
            if (mode) measure();
            return;
        }

        if (mode) document.body.classList.remove(mode);
        GlassMenu.close();   // close an open menu when the layout changes
        mode = next;

        if (mode) {
            document.body.classList.add(mode);
            window.addEventListener("scroll", onScroll, { passive: true });
            setLogoAspect();
            measure();
        } else {
            window.removeEventListener("scroll", onScroll);
            heroBar.style.removeProperty("--p");
            heroBar.classList.remove("is-compact");
            heroSection.style.removeProperty("--hero-bar-h");
            if (typeof updateHeaderOffset === "function") updateHeaderOffset();
        }
    }

    if (logo) {
        logo.addEventListener("load", () => {
            setLogoAspect();
            if (mode) measure();
        });
    }

    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("load", sync);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => { if (mode) measure(); });
    }
});
