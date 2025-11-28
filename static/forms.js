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
    return false; // prevents submission
  }

  /*checking the email format like w3schools style*/
  if (email.indexOf("@") == -1 || email.indexOf(".") == -1) {
    errorBox.innerHTML = "Please enter a valid email address.";
    return false; 
  }

  return true; // allow form to POST to Flask
}
