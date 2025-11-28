/* FAQ dropdown toggle (this runs when the page loads) */
document.addEventListener("DOMContentLoaded", function() {

  /*getting all the faq buttons*/
  let faqButtons = document.getElementsByClassName("faq-question");

  /*looping through all the buttons*/
  for (let i = 0; i < faqButtons.length; i++) {

    /*adding click event like w3schools accordions*/
    faqButtons[i].addEventListener("click", function() {

      /*this gets the text under the question*/
      let answer = this.nextElementSibling;

      /*this toggles the show/hide style*/
      if (answer.style.display === "block") {
        answer.style.display = "none";
      } else {
        answer.style.display = "block";
      }
    });
  }
});


/*this function checks the form inputs*/
function validateForm() {

  /*getting all the input values*/
  let name = document.getElementById("firstname_and_surname").value;
  let email = document.getElementById("email").value;
  let message = document.getElementById("message").value;

  /*this gets the error message box*/
  let errorBox = document.getElementById("errorBox");

  /*clears previous messages*/
  if (errorBox) {
    errorBox.innerHTML = "";
  }

  /*checking if any fields are empty*/
  if (name == "" || email == "" || message == "") {
    errorBox.innerHTML = "Please fill in all fields.";
    return false; 
  }

  /*checking the email format like w3schools style*/
  if (email.indexOf("@") == -1 || email.indexOf(".") == -1) {
    errorBox.innerHTML = "Please enter a valid email address.";
    return false; 
  }

  return true; 
}
