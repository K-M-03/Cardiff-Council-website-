// Add Resource
async function addResource() {
    const data = {
        productType: document.getElementById("productType").value,
        orgName: document.getElementById("orgName").value,
        productDescription: document.getElementById("productDescription").value,
        cost: document.getElementById("cost").value,
        age: document.getElementById("age").value,
        link: document.getElementById("link").value,
        contact: document.getElementById("contact").value,
        level: document.getElementById("level").value
    };

    try {
        const res = await fetch("/api/resource", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
        const result = await res.json();
        alert(result.message || result.error);
        searchResources(); 
    } catch (err) {
        console.error(err);
    }
}
// Search Resources
async function searchResources() {
    const q = document.getElementById("search").value;
    try {
        const res = await fetch(`/api/resource/search?q=${q}`);
        const rows = await res.json();
        renderTable(rows);
    } catch (err) {
        console.error("Search returned invalid data:", err);
    }
}

function renderTable(rows) {
    const table = document.getElementById("results");
    table.innerHTML = "";

    rows.forEach(r => {
        let tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${r.id}</td>
            <td>${r.orgName}</td>
            <td>${r.productType}</td>
            <td><button class="btn btn-danger btn-sm" onclick="deleteResource(${r.id})">Delete</button></td>
        `;
        table.appendChild(tr);
    });
}
// Set up buttons
document.getElementById("submitResource").addEventListener("click", addResource);
document.getElementById("search").addEventListener("input", searchResources);

// Load initial data
searchResources();