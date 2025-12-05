document.addEventListener("DOMContentLoaded", async () => {
    const userId = localStorage.getItem("UserID");

    if (!userId) {
        document.body.innerHTML = "<h2>Please sign in first.</h2>";
        return;
    }

    const res = await fetch(`/pinned/${userId}`);
    const items = await res.json();

    const grid = document.getElementById("pinnedGrid");

    if (items.length === 0) {
        grid.innerHTML = "<p>No pinned items yet.</p>";
        return;
    }

    items.forEach(o => {
        grid.insertAdjacentHTML("beforeend", `
            <div class="item">
                <h3>${o.OrgName}</h3>
                <p>${o.ProductDescription}</p>
                <a href="${o.Link}" target="_blank" class="btn">View Organisation</a>
            </div>
        `);
    });
});


