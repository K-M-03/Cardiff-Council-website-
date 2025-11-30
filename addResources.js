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
