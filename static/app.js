// ================== MODAL (you can keep or ignore) ==================
function initModal() {
    const modal = document.getElementById("modal");
    if (!modal) return;

    const close = document.getElementById("close-modal");

    close.addEventListener("click", () => modal.classList.remove("active"));

    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("active");
    });
}

// ================== LOAD CARDS FROM /orgs ==========================
async function loadCards() {
    try {
        const res = await fetch("/orgs");
        const data = await res.json();

        const grid = document.getElementById("grid");
        grid.innerHTML = "";

        data.forEach((o, index) => {
            const html = `
                <div class="item" 
                     data-id="${o.ProdID}" 
                     data-category="${o.ProductType}">
                  <svg viewBox="0 0 300 375" preserveAspectRatio="xMidYMid slice">
                    <defs>
                      <clipPath id="clip-${index}">
                        <circle cx="150" cy="187.5" r="0"></circle>
                      </clipPath>
                    </defs>
                    <text class="svg-text" x="50%" y="50%" dy=".3em">
                      ${o.OrgName}
                    </text>
                    <g clip-path="url(#clip-${index})">
                        <rect width="100%" height="100%" fill="#0B616D"></rect>
                        <text class="svg-masked-text" x="50%" y="50%" dy=".3em">
                            ${o.OrgName}
                        </text>
                    </g>
                  </svg>

                  <div class="desc">
                    <div class="ttl">${o.OrgName}</div>
                    <div class="copy">${o.ProductDescription}</div>

                    <div class="meta">
                      <span class="chip">Cost: ${o.Cost}</span>
                      <span class="chip">Age: ${o.Age}</span>
                    </div>

                    <div class="actions">
                      <a href="${o.Link}" target="_blank" class="btn">Learn more</a>
                      <button class="btn ghost pin-btn">Pin Search</button>
                    </div>
                  </div>
                </div>
            `;
            grid.insertAdjacentHTML("beforeend", html);
        });

        enablePinButtons();
    } catch (err) {
        console.error("Error loading organisations:", err);
    }
}

// ================== PIN SEARCH BUTTONS ============================
function enablePinButtons() {
    const buttons = document.querySelectorAll(".pin-btn");

    buttons.forEach((btn) => {
        btn.addEventListener("click", async (e) => {
            const card = e.target.closest(".item");
            const prodId = card.dataset.id;

            // TODO: replace with real logged-in user later
            const userId = 1;

            try {
                const res = await fetch("/pin", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId, prodId }),
                });

                if (!res.ok) {
                    console.error("Pin failed:", res.status);
                    alert("Could not pin item. Please try again.");
                    return;
                }

                const data = await res.json();
                alert(data.message || "Pinned!");
            } catch (err) {
                console.error("Error calling /pin:", err);
                alert("Error pinning item.");
            }
        });
    });
}

// ================== FILTER STATE & APPLY FUNCTION =================
const filterState = {
    org: new Set(),
    cost: new Set(),
    age: new Set(),
};

function applyAllFilters() {
    const cards = document.querySelectorAll(".item");

    cards.forEach((card) => {
        const category = card.dataset.category || "";

        const costText = (card.querySelector(".chip:nth-child(1)")?.textContent || "")
            .toLowerCase(); // "Cost: Free"
        const ageText = (card.querySelector(".chip:nth-child(2)")?.textContent || "")
            .toLowerCase(); // "Age: 11-13"

        let show = true;

        // ORG filter
        if (filterState.org.size > 0 && !filterState.org.has(category)) {
            show = false;
        }

        // COST filter (substring match)
        if (filterState.cost.size > 0) {
            const matchCost = Array.from(filterState.cost).some((c) =>
                costText.includes(c.toLowerCase())
            );
            if (!matchCost) show = false;
        }

        // AGE filter (substring match)
        if (filterState.age.size > 0) {
            const matchAge = Array.from(filterState.age).some((a) =>
                ageText.includes(a.toLowerCase())
            );
            if (!matchAge) show = false;
        }

        card.style.display = show ? "block" : "none";
    });

    const shown = [...document.querySelectorAll(".item")].filter(
        (c) => c.style.display !== "none"
    ).length;

    const countEl = document.getElementById("filter-count");
    if (countEl) countEl.textContent = `${shown} shown`;
}

// ================== LOAD & WIRE ORG FILTER =======================
async function loadOrgFilters() {
    const res = await fetch("/org-options");
    const types = await res.json();

    const container = document.getElementById("orgOptions");
    container.innerHTML = "";

    types.forEach((type) => {
        const clean = (type || "").trim();
        if (!clean) return;

        const html = `
            <label class="filter-check">
                <input type="checkbox" class="org-filter" value="${clean}">
                ${clean}
            </label>
        `;
        container.insertAdjacentHTML("beforeend", html);
    });

    container.insertAdjacentHTML(
        "beforeend",
        `<button id="clearOrg" class="btn btn-sm btn-secondary mt-2">Clear All</button>`
    );

    initOrgFilterLogic();
}

function initOrgFilterLogic() {
    const checkboxes = document.querySelectorAll(".org-filter");
    const label = document.getElementById("orgDropdownLabel");
    const clearBtn = document.getElementById("clearOrg");

    function updateLabel() {
        const selected = [...checkboxes]
            .filter((cb) => cb.checked)
            .map((cb) => cb.value);

        if (selected.length === 0) label.textContent = "Organisations";
        else if (selected.length === 1) label.textContent = selected[0];
        else label.textContent = `${selected.length} filters`;
    }

    checkboxes.forEach((cb) => {
        cb.addEventListener("change", () => {
            if (cb.checked) filterState.org.add(cb.value);
            else filterState.org.delete(cb.value);

            updateLabel();
            applyAllFilters();
        });
    });

    clearBtn.addEventListener("click", () => {
        checkboxes.forEach((cb) => (cb.checked = false));
        filterState.org.clear();
        updateLabel();
        applyAllFilters();
    });

    updateLabel();
}

// ================== LOAD & WIRE COST FILTER ======================
async function loadCostFilters() {
    const res = await fetch("/cost-options");
    const costs = await res.json();

    const container = document.getElementById("costOptions");
    container.innerHTML = "";

    costs.forEach((cost) => {
        const clean = (cost || "").trim();
        if (!clean) return;

        const html = `
            <label class="filter-check">
                <input type="checkbox" class="cost-filter" value="${clean}">
                ${clean}
            </label>
        `;
        container.insertAdjacentHTML("beforeend", html);
    });

    container.insertAdjacentHTML(
        "beforeend",
        `<button id="clearCost" class="btn btn-sm btn-secondary mt-2">Clear All</button>`
    );

    initCostFilterLogic();
}

function initCostFilterLogic() {
    const checkboxes = document.querySelectorAll(".cost-filter");
    const label = document.getElementById("costDropdownLabel");
    const clearBtn = document.getElementById("clearCost");

    function updateLabel() {
        const selected = [...checkboxes]
            .filter((cb) => cb.checked)
            .map((cb) => cb.value);

        if (selected.length === 0) label.textContent = "Cost";
        else if (selected.length === 1) label.textContent = selected[0];
        else label.textContent = `${selected.length} filters`;
    }

    checkboxes.forEach((cb) => {
        cb.addEventListener("change", () => {
            if (cb.checked) filterState.cost.add(cb.value);
            else filterState.cost.delete(cb.value);

            updateLabel();
            applyAllFilters();
        });
    });

    clearBtn.addEventListener("click", () => {
        checkboxes.forEach((cb) => (cb.checked = false));
        filterState.cost.clear();
        updateLabel();
        applyAllFilters();
    });

    updateLabel();
}

// ================== LOAD & WIRE AGE FILTER =======================
async function loadAgeFilters() {
    const res = await fetch("/age-options");
    const ages = await res.json();

    const container = document.getElementById("ageOptions");
    container.innerHTML = "";

    ages.forEach((age) => {
        const clean = (age || "").trim();
        if (!clean) return;

        const html = `
            <label class="filter-check">
                <input type="checkbox" class="age-filter" value="${clean}">
                ${clean}
            </label>
        `;
        container.insertAdjacentHTML("beforeend", html);
    });

    container.insertAdjacentHTML(
        "beforeend",
        `<button id="clearAge" class="btn btn-sm btn-secondary mt-2">Clear All</button>`
    );

    initAgeFilterLogic();
}

function initAgeFilterLogic() {
    const checkboxes = document.querySelectorAll(".age-filter");
    const label = document.getElementById("ageDropdownLabel");
    const clearBtn = document.getElementById("clearAge");

    function updateLabel() {
        const selected = [...checkboxes]
            .filter((cb) => cb.checked)
            .map((cb) => cb.value);

        if (selected.length === 0) label.textContent = "Age";
        else if (selected.length === 1) label.textContent = selected[0];
        else label.textContent = `${selected.length} filters`;
    }

    checkboxes.forEach((cb) => {
        cb.addEventListener("change", () => {
            if (cb.checked) filterState.age.add(cb.value);
            else filterState.age.delete(cb.value);

            updateLabel();
            applyAllFilters();
        });
    });

    clearBtn.addEventListener("click", () => {
        checkboxes.forEach((cb) => (cb.checked = false));
        filterState.age.clear();
        updateLabel();
        applyAllFilters();
    });

    updateLabel();
}

// ================== PAGE INITIALISATION ==========================
document.addEventListener("DOMContentLoaded", async () => {
    await loadCards();       // build cards from /orgs
    initModal();             // modal (if you want it)
    await loadOrgFilters();  // dynamic org types
    await loadCostFilters(); // dynamic costs
    await loadAgeFilters();  // dynamic ages
    applyAllFilters();       // initial count
});
