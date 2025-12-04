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