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
        answer.style.display = "block" ;
      }
    });
  }
});


/*this function checks the form inputs*/
function validateForm() {

  let name = document.getElementById("firstname_and_surname").value;
  let email = document.getElementById("email").value;
  let message = document.getElementById("message").value;
  let enquiryType = document.getElementById("enquiry_type").value;

  let errorBox = document.getElementById("errorBox");
  if (errorBox) errorBox.innerHTML = "";

  // check empty fields
  if (name === "" || email === "" || enquiryType === "" || message === "") {
    errorBox.innerHTML = "Please fill in all fields, including enquiry type.";
    return false;
  }

  // check email format
  if (email.indexOf("@") === -1 || email.indexOf(".") === -1) {
    errorBox.innerHTML = "Please enter a valid email address.";
    return false;
  }

  return true;
}










