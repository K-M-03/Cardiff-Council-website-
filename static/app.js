

/* ========= Spotlight + Modal + Filters + Dynamic Loading ======== */

const HOVER_R = 180;

// ---------------------- 1) CREATE SPOTLIGHT -----------------------
function initSpotlight() {
  document.querySelectorAll(".item").forEach((card) => {
    const svg = card.querySelector("svg");
    const circle = svg.querySelector("clipPath circle");
    const pt = svg.createSVGPoint();

    const setPos = (e) => {
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      circle.setAttribute("cx", p.x);
      circle.setAttribute("cy", p.y);
    };

    card.addEventListener("pointerenter", (e) => {
      setPos(e);
      circle.setAttribute("r", HOVER_R);
    });
    card.addEventListener("pointermove", setPos);
    card.addEventListener("pointerleave", () => circle.setAttribute("r", 0));

    // Modal on image click
    card.addEventListener("click", (evt) => {
      if (evt.target.closest(".btn")) return;
      const img = card.querySelector("image");
      const src =
        img.getAttribute("href") ||
        img.getAttributeNS("http://www.w3.org/1999/xlink", "href");

      const modal = document.getElementById("modal");
      const modalImage = document.getElementById("modal-image");
      modalImage.src = src;
      modal.classList.add("active");
    });
  });
}

// ---------------------- 2) SIMPLE MODAL ---------------------------
function initModal() {
  const modal = document.getElementById("modal");
  const close = document.getElementById("close-modal");

  close.addEventListener("click", () => modal.classList.remove("active"));

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("active");
  });
}

// ---------------------- 3) LOAD CARDS FROM API --------------------
document.addEventListener("DOMContentLoaded", function () {
  fetch("/orgs")
    .then((response) => response.json())
    .then((data) => {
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
<image href="https://via.placeholder.com/300"
       width="100%" height="100%" preserveAspectRatio="xMidYMid slice"></image>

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

document.addEventListener("DOMContentLoaded", function () {
  fetch("/orgs")
    .then((response) => response.json())
    .then((data) => {
      const grid = document.getElementById("grid");
      grid.innerHTML = "";

      data.forEach((o, index) => {
        const html = `
            <div class="item" data-id="${o.ProdID}" data-category="${o.ProductType}">
                ...
                <div class="actions">
                    <a href="${o.Link}" target="_blank" class="btn">Learn more</a>
                    <button class="btn ghost pin-btn">Pin Search</button>
                </div>
            </div>
        `;
        grid.insertAdjacentHTML("beforeend", html);
      });

      /* ⭐ STEP 7 GOES RIGHT HERE ⭐ */
      document.querySelectorAll(".pin-btn").forEach(btn => {
        btn.addEventListener("click", async (e) => {
            const card = e.target.closest(".item");
            const prodID = card.dataset.id;
            const userID = localStorage.getItem("UserID");

            if (!userID) {
                alert("Please log in to save pins.");
                return;
            }

            const res = await fetch("/pin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userID, prodID })
            });

            const data = await res.json();
            alert(data.message);
        });
      });

      initFilters();
      initModal();
    })
    .catch((err) => console.error("Error loading organisations:", err));
});

      initFilters();
      initModal();
    })
    .catch((err) => console.error("Error loading organisations:", err));
});


// ---------------------- 4) FILTER SYSTEM --------------------------
function initFilters() {
  const filterButtons = document.querySelectorAll(".filter");
  const dropdownLabel = document.getElementById("dropdownLabel");

  function applyFilter(filter) {
    const cards = document.querySelectorAll(".item");
    let shown = 0;

    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.style.display = match ? "block" : "none";
      if (match) shown++;
    });

    document.getElementById("filter-count").textContent = `${shown} shown`;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Set active button
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      // Change dropdown text to the selected option
      dropdownLabel.textContent = btn.textContent;

      // Apply filter
      applyFilter(btn.dataset.filter);
    });
  });

  applyFilter("all");
}
// ---------------------- 4) MULTI-SELECT FILTERS --------------------------

function loadCostFilters() {
    fetch("/cost-options")
        .then(res => res.json())
        .then(costs => {
            const container = document.getElementById("costOptions");
            container.innerHTML = "";

            costs.forEach(cost => {
                const cleanValue = cost.trim();

                const html = `
                    <label class="filter-check">
                        <input type="checkbox" class="filter-cost" value="${cleanValue}">
                        ${cleanValue}
                    </label>
                `;

                container.insertAdjacentHTML("afterbegin", html);
            });

            // Add the Clear button after checkboxes
            container.insertAdjacentHTML("beforeend", `
                <button id="clearCost" class="btn btn-sm btn-secondary mt-2">Clear All</button>
            `);

            initCostFiltering(); // Activate filtering after creating checkboxes
        });
}


function initCostFiltering() {
    const checkboxes = document.querySelectorAll(".filter-cost");
    const dropdownLabel = document.getElementById("costDropdownLabel");
    const clearBtn = document.getElementById("clearCost");

    function updateLabel() {
        const selected = [...checkboxes]
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        if (selected.length === 0) dropdownLabel.textContent = "Cost";
        else if (selected.length === 1) dropdownLabel.textContent = selected[0];
        else dropdownLabel.textContent = `${selected.length} filters`;
    }

    function applyFilter() {
        const selected = [...checkboxes]
            .filter(cb => cb.checked)
            .map(cb => cb.value.toLowerCase());

        const cards = document.querySelectorAll(".item");

        cards.forEach(card => {
            const cost = (card.querySelector(".chip").textContent || "").toLowerCase();

            if (selected.length === 0) {
                card.style.display = "block"; // No filters → show all
            } else {
                // Show card if ANY selected cost matches the card's cost text
                const matches = selected.some(sel => cost.includes(sel));
                card.style.display = matches ? "block" : "none";
            }
        });

        // Update count
        const shown = [...document.querySelectorAll(".item")]
            .filter(c => c.style.display !== "none").length;
        document.getElementById("filter-count").textContent = `${shown} shown`;
    }

    // Event listeners
    checkboxes.forEach(cb => {
        cb.addEventListener("change", () => {
            updateLabel();
            applyFilter();
        });
    });

    clearBtn.addEventListener("click", () => {
        checkboxes.forEach(cb => cb.checked = false);
        updateLabel();
        applyFilter();
    });

    updateLabel();
    applyFilter();
}


// Load filters after page loads
document.addEventListener("DOMContentLoaded", loadCostFilters);

async function loadAgeFilters() {
    const res = await fetch("/age-options");
    const ageList = await res.json();

    const container = document.getElementById("ageOptions");

    container.innerHTML = "";

    ageList.forEach(age => {
        const html = `
            <label class="filter-check">
                <input type="checkbox" class="age-filter" value="${age}">
                ${age}
            </label>
        `;
        container.insertAdjacentHTML("beforeend", html);
    });

    container.insertAdjacentHTML("beforeend",
        `<button id="clearAge" class="btn btn-sm btn-secondary mt-2">Clear All</button>`
    );

    initAgeFilterLogic();
}
async function loadOrgFilters() {
    const res = await fetch("/org-options");
    const list = await res.json();

    const container = document.getElementById("orgOptions");
    container.innerHTML = "";

    list.forEach(type => {
        const clean = type.trim();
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

// AGE FILTER SYSTEM
function initAgeFilterLogic() {
    const checkboxes = document.querySelectorAll(".age-filter");
    const dropdownLabel = document.getElementById("ageDropdownLabel");
    const clearBtn = document.getElementById("clearAge");

    function updateLabel() {
        const selected = [...checkboxes]
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        if (selected.length === 0) dropdownLabel.textContent = "Age";
        else if (selected.length === 1) dropdownLabel.textContent = selected[0];
        else dropdownLabel.textContent = `${selected.length} filters`;
    }

    function applyAgeFilter() {
        const selected = [...checkboxes]
            .filter(cb => cb.checked)
            .map(cb => cb.value.toLowerCase());

        const cards = document.querySelectorAll(".item");

        cards.forEach(card => {
            const ageChip = card.querySelector(".chip:nth-child(2)").textContent.toLowerCase();

            if (selected.length === 0) {
                card.style.display = "block";
            } else {
                const matches = selected.some(sel => ageChip.includes(sel));
                card.style.display = matches ? "block" : "none";
            }
        });

        const shown = [...document.querySelectorAll(".item")]
            .filter(c => c.style.display !== "none").length;

        document.getElementById("filter-count").textContent = `${shown} shown`;
    }

    checkboxes.forEach(cb => {
        cb.addEventListener("change", () => {
            updateLabel();
            applyAgeFilter();
        });
    });

    clearBtn.addEventListener("click", () => {
        checkboxes.forEach(cb => cb.checked = false);
        updateLabel();
        applyAgeFilter();
    });

    updateLabel();
    applyAgeFilter();
}
function initOrgFilterLogic() {
    const checkboxes = document.querySelectorAll(".org-filter");
    const label = document.getElementById("orgDropdownLabel");
    const clearBtn = document.getElementById("clearOrg");

    function updateLabel() {
        const selected = [...checkboxes]
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        if (selected.length === 0) label.textContent = "Organisations";
        else if (selected.length === 1) label.textContent = selected[0];
        else label.textContent = `${selected.length} filters`;
    }

    function applyFilter() {
        const selected = [...checkboxes]
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        const cards = document.querySelectorAll(".item");

        cards.forEach(card => {
            const category = card.dataset.category;

            if (selected.length === 0) {
                card.style.display = "block";
            } else {
                card.style.display = selected.includes(category)
                    ? "block"
                    : "none";
            }
        });

        const shown = [...document.querySelectorAll(".item")]
            .filter(c => c.style.display !== "none").length;

        document.getElementById("filter-count").textContent = `${shown} shown`;
    }

    checkboxes.forEach(cb => {
        cb.addEventListener("change", () => {
            updateLabel();
            applyFilter();
        });
    });

    clearBtn.addEventListener("click", () => {
        checkboxes.forEach(cb => cb.checked = false);
        updateLabel();
        applyFilter();
    });

    updateLabel();
    applyFilter();
}
document.addEventListener("DOMContentLoaded", () => {
    loadOrgFilters();
    loadCostFilters();
    loadAgeFilters();
});
document.addEventListener("click", function (e) {
    if (e.target.classList.contains("pin-btn")) {
        
        const card = e.target.closest(".item");
        const prodId = card.dataset.id;

        // TODO: Replace with REAL logged-in user ID later
        const userId = 1;  

        fetch("/pin", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ userId, prodId })
        })
        .then(res => res.json())
        .then(msg => {
            alert("Pinned!");
        });
    }
});


// Load age filter options
document.addEventListener("DOMContentLoaded", loadAgeFilters);


