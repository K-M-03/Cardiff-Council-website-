// Wait for the page to fully load before running
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM loaded!");
    console.log("Form element:", document.getElementById("resourceForm"));

    
    document.getElementById("resourceForm").addEventListener("submit", function(e) {
        e.preventDefault();
        console.log("Form submitted!");

        const orgName = document.getElementById("orgName").value;
        const orgRating = document.getElementById("orgRating").value;
        const orgReview = document.getElementById("orgReview").value;

        console.log("Form data:", { orgName, orgRating, orgReview });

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
