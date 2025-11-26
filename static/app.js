// ==================== LOAD ORGANISATIONS FROM REST API ======================

document.addEventListener("DOMContentLoaded", function () {

    // Fetch organisations from Flask API
    fetch("/orgs")
        .then(response => response.json())
        .then(data => {
            const grid = document.getElementById("grid");
            grid.innerHTML = ""; // Clear existing cards

            // Loop through each org and create a card
            data.forEach(function (o) {

                const html = `
                    <div class="item" data-category="${o.ProductType}">
                        <img class="card-img" src="${o.Image || 'https://via.placeholder.com/300'}" alt="Organisation Image">

                        <div class="desc">
                            <div class="ttl">${o.OrgName}</div>
                            <div class="copy">${o.ProductDescription}</div>

                            <div class="meta">
                                <span class="chip">Cost: ${o.Cost}</span>
                                <span class="chip">Age: ${o.Age}</span>
                            </div>

                            <div class="actions">
                                <button class="btn learn-more-btn" onclick="window.location='/org/${o.ProdID}'">Learn more</button>
                                <button class="btn ghost">Pin Search</button>
                            </div>
                        </div>
                    </div>
                `;

                // Insert card into the grid
                grid.insertAdjacentHTML("beforeend", html);
            });

            // Enable filters now that cards exist
            initFilters();
        })
        .catch(err => {
            console.error("Error loading organisations:", err);
        });
});


// ==================== FILTER SYSTEM ======================

function initFilters() {
    const filterButtons = document.querySelectorAll(".filter");
    const cards = document.querySelectorAll(".item");
    const countEl = document.getElementById("filter-count");

    function applyFilter(filter) {
        let shown = 0;

        cards.forEach(card => {
            const match = (filter === "all" || card.dataset.category === filter);
            card.style.display = match ? "block" : "none";
            if (match) shown++;
        });

        // Show "X of Y" text
        countEl.textContent = `${shown} of ${cards.length}`;
    }

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {

            // Update selected filter button style
            filterButtons.forEach(b => b.classList.remove("is-active"));
            btn.classList.add("is-active");

            // Apply the filter
            applyFilter(btn.dataset.filter);
        });
    });

    // Default filter: "all"
    applyFilter("all");
}
