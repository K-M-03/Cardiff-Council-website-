// Add Resource
async function addResource() {
    const data = {
        //collecting data from all of the input fields
        productType: document.getElementById("productType").value,
        orgName: document.getElementById("orgName").value,
        productDescription: document.getElementById("productDescription").value,
        cost: document.getElementById("cost").value,
        age: document.getElementById("age").value,
        link: document.getElementById("link").value,
        contact: document.getElementById("contact").value,
        level: document.getElementById("level").value
    };
    //sends a POST command with the JSON data
    try {
        const res = await fetch("/api/resource", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
        const result = await res.json();
        //alert user with error or success message (depends if inputs meets validation constraints)
        alert(result.message || result.error);
        searchResources(); // refreshes the table
    } catch (err) {
        console.error(err);
    }
}

// Search Resources
async function searchResources() {
    //reads the search input field
    const q = document.getElementById("search").value;
    try {
        const res = await fetch(`/api/resource/search?q=${q}`);//sending GET request (connection between search box and database search)
        const rows = await res.json();
        renderTable(rows); //calls render table to update the databse table with the new results
    } catch (err) {
        console.error("Search returned invalid data:", err);
    }
}

function renderTable(rows) {
    const table = document.getElementById("results");
    table.innerHTML = ""; //clears entire table body
    rows.forEach(r => { //loop through rows and individually add back into table
        let tr = document.createElement("tr");
        //adding a delete button for each row/resource displayed to user
        tr.innerHTML = `
            <td>${r.id}</td>
            <td>${r.orgName}</td>
            <td>${r.productType}</td>
            <td><button class="btn btn-danger btn-sm" onclick="deleteResource(${r.id})">Delete</button></td>
        `;
        table.appendChild(tr);
    });
}
//setting uo buttons and input - to get the correct fucntion to be called
document.getElementById("submitResource").addEventListener("click", addResource);
document.getElementById("search").addEventListener("input", searchResources);

// initial load of all resoruces on the screen
searchResources();
