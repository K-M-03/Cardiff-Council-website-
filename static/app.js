console.log("APP.JS LOADED!");
alert("APP.JS LOADED!");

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
            <div class="item" data-category="${o.ProductType}">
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
                  <button class="btn">Learn more</button>
                  <button class="btn ghost">Pin Search</button>
                </div>
              </div>
            </div>
          `;

        grid.insertAdjacentHTML("beforeend", html);
      });

      initSpotlight();
      initFilters();
      initModal();
    })
    .catch((err) => console.error("Error loading organisations:", err));
});

// ---------------------- 4) FILTER SYSTEM --------------------------
function initFilters() {
  const filterButtons = document.querySelectorAll(".filter");

  function applyFilter(filter) {
    const cards = document.querySelectorAll(".item");
    let shown = 0;

    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.style.display = match ? "block" : "none";
      if (match) shown++;
    });

    document.getElementById("filter-count").textContent =
      `${shown} shown`;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      applyFilter(btn.dataset.filter);
    });
  });

  applyFilter("all");
}
