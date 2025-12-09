//wait for page to load fully before running
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM loaded!");
    console.log("Form element:", document.getElementById("resourceForm"));

    //listen for submission of resource form - message displayed after submission
    document.getElementById("resourceForm").addEventListener("submit", function(e) {
        e.preventDefault();
        console.log("Form submitted!");
        //retrive header names from table in database
        const orgName = document.getElementById("orgName").value;
        const orgRating = document.getElementById("orgRating").value;
        const orgReview = document.getElementById("orgReview").value;

        console.log("Form data:", { orgName, orgRating, orgReview });
        //send review to backend to be stored inreviews table in database
        fetch("/add_review", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ orgName, orgRating, orgReview })
        })
        .then(res => {
            console.log("Response status:", res.status);
            return res.json();
        })
        .then(data => {
            console.log("Response data:", data);
            alert(data.message || "Review submitted!");
            displaySubmissions(orgName);
            document.getElementById("resourceForm").reset();
        })
        .catch(error => {
            console.error("Error submitting review:", error);
            alert("Error submitting review: " + error);
        });
    });
    function displaySubmissions(orgName) {
        console.log("Fetching reviews for:", orgName);
        
        fetch(`/get_reviews?orgName=${encodeURIComponent(orgName)}`)
            .then(res => {
                console.log("Get reviews response status:", res.status);
                return res.json();
            })
            .then(reviews => {
                console.log("Reviews received:", reviews);
                const container = document.getElementById("submissions");
                container.innerHTML = "";

                if (reviews.length === 0) {
                    container.innerHTML = "<p>No reviews yet for this organization.</p>";
                    return;
                }

                reviews.forEach((item) => {
                    const div = document.createElement("div");
                    div.className = "submission";
                    div.innerHTML = `
                        <strong>${item.orgName}</strong> (Rating: ${item.orgRating}/5)<br>
                        ${item.orgReview}<br>
                        <small>${item.created_at || ''}</small>
                    `;
                    container.appendChild(div);
                });
            })
            .catch(error => {
                console.error("Error fetching reviews:", error);
            });
    }
    document.getElementById("orgName").addEventListener("change", function() {
        console.log("Organization selected:", this.value);
        if (this.value) {
            displaySubmissions(this.value);
        }
    });
});
