/*Got help from W3schools to write this code */

function validateForm() {
  /*this code gets information from the input*/
  let name = document.getElementById("firstname_and_surname").value;
  let email = document.getElementById("email").value;
  let message = document.getElementById("message").value;

  /*This code checks for any empty fields to which an error will be shown*/
  if (name == "" || email == "" || message == "") {
    alert("Error: Please fill in all fields.");      /*Windows message*/
    return false;
  }

  /*This code checks if the email has the @ */
  if (email.indexOf("@") == -1 || email.indexOf(".") == -1) {
    alert("Error: Please enter a valid email address.");
    return false;
  }

  alert("Form submitted successfully!"); /*Windows message*/
  return true;
}


/* FAQ dropdown feature with some help from W3Schools*/
let faqButtons = document.getElementsByClassName("faq-question");

for (let i = 0; i < faqButtons.length; i++) {
  faqButtons[i].addEventListener("click", function() {
    let answer = this.nextElementSibling;

    /* Toggle for the visibility of the answer*/
    if (answer.style.display === "block") {
      answer.style.display = "none";
    } else {
      answer.style.display = "block";
    }
  });
}








