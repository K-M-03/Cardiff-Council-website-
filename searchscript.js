function searchOrganisations() {
  // Declare variables
  var input, filter, cards, title, i;
  input = document.getElementById("myInput");
  filter = input.value.toLowerCase();
  cards = document.getElementsByClassName("flip-card");

  // Loops through all cards and hides those that don't match the search query
  for (i = 0; i < cards.length; i++) {
    title = cards[i].querySelector(".flip-card-back h1");
    if (title) {
      if (title.innerHTML.toLowerCase().indexOf(filter) > -1) {
        cards[i].style.display = "";
      } else {
        cards[i].style.display = "none";
      }
    }
  }
}

// Runs the function when the user types in the search bar --REFERENCES FROM LEARNING CENTRAL-
document.addEventListener("DOMContentLoaded", function () {
  var input = document.getElementById("myInput");
  if (input) {
    input.addEventListener("keyup", searchOrganisations);
  }
});

