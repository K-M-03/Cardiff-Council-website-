from flask import Flask, render_template, request

app = Flask(__name__)

@app.route("/", methods=["GET", "POST"])
def index():
    message = ""

    # if the form was submitted
    if request.method == "POST":
        name = request.form.get("firstname_and_surname")
        email = request.form.get("email")
        message_text = request.form.get("message")

        # simple server-side validation
        if not name or not email or not message_text:
            message = "Please fill in all fields."
        elif "@" not in email or "." not in email:
            message = "Please enter a valid email address."
        else:
            message = "Form submitted successfully."

    return render_template("contact.html", message=message)

if __name__ == "__main__":
    app.run(debug=True)





            