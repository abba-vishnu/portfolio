document.addEventListener("DOMContentLoaded", () => {
    // --- HOME STATUS BOX (edit in admin.html > Profile) ---
    const statusLine = document.getElementById("status-line");
    const statusDetails = document.getElementById("status-details");
    if (statusLine && statusDetails) {
        // A setting missing from config.js keeps the text written in index.html
        if (typeof SITE_CONFIG.statusLine === "string") statusLine.textContent = SITE_CONFIG.statusLine;
        if (typeof SITE_CONFIG.statusDetails === "string") statusDetails.textContent = SITE_CONFIG.statusDetails;
        statusLine.classList.toggle("availability", SITE_CONFIG.openToWork !== false);
        statusLine.hidden = !statusLine.textContent.trim();
        statusDetails.hidden = !statusDetails.textContent.trim();
        statusLine.parentElement.hidden = statusLine.hidden && statusDetails.hidden;
    }

    // --- HOME JOURNEY INJECTOR ---
    const homeJourneyContainer = document.getElementById("home-journey-container");
    if (homeJourneyContainer && SITE_CONFIG.homeExperience) {
        homeJourneyContainer.innerHTML = SITE_CONFIG.homeExperience.map(item => `
            <div class="journey-item">
                <div class="journey-year" style="color: var(--accent, #d6fa74);">${item.year}</div>
                <div class="journey-content">
                    <h3>${item.title}</h3>
                    <div class="card-tag journey-tag" style="color: var(--accent, #d6fa74);">${item.tag}</div>
                    <p>${item.description}</p>
                </div>
            </div>
        `).join("");
    }
});
