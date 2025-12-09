// ================== SEARCH BAR FILTER ============================
function initSearchBar() {
    const searchInput = document.getElementById("searchInput");

    searchInput.addEventListener("input", () => {
        applyAllFilters(); // reapply filters whenever search changes
    });
}

// Extend applyAllFilters to include search
function applyAllFilters() {
    const cards = document.querySelectorAll(".item");
    const searchTerm = (document.getElementById("searchInput")?.value || "").toLowerCase();

    cards.forEach((card) => {
        const category = card.dataset.category || "";
        const costText = (card.querySelector(".chip:nth-child(1)")?.textContent || "").toLowerCase();
        const ageText = (card.querySelector(".chip:nth-child(2)")?.textContent || "").toLowerCase();
        const nameText = (card.querySelector(".ttl")?.textContent || "").toLowerCase();
        const descText = (card.querySelector(".copy")?.textContent || "").toLowerCase();

        let show = true;

        // ORG filter
        if (filterState.org.size > 0 && !filterState.org.has(category)) {
            show = false;
        }

        // COST filter
        if (filterState.cost.size > 0) {
            const matchCost = Array.from(filterState.cost).some((c) =>
                costText.includes(c.toLowerCase())
            );
            if (!matchCost) show = false;
        }

        // AGE filter
        if (filterState.age.size > 0) {
            const matchAge = Array.from(filterState.age).some((a) =>
                ageText.includes(a.toLowerCase())
            );
            if (!matchAge) show = false;
        }

        // SEARCH filter
        if (searchTerm) {
            const combinedText = `${nameText} ${descText} ${costText} ${ageText}`;
            if (!combinedText.includes(searchTerm)) {
                show = false;
            }
        }

        card.style.display = show ? "block" : "none";
    });

    const shown = [...document.querySelectorAll(".item")].filter(
        (c) => c.style.display !== "none"
    ).length;

    const countEl = document.getElementById("filter-count");
    if (countEl) countEl.textContent = `${shown} shown`;
}

// Initialise search bar after DOM load
document.addEventListener("DOMContentLoaded", () => {
    initSearchBar();
});
