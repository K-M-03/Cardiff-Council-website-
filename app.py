from flask import Flask, render_template, request

app = Flask(__name__)

@app.route("/", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        # get form values (still works)
        name = request.form.get("firstname_and_surname")
        email = request.form.get("email")
        enquiry_type = request.form.get("enquiry_type")
        message = request.form.get("message")

        # DO NOT save to database yet
        # simply return success message to page
        return render_template("contact.html", success=True)

    return render_template("contact.html")


@app.route("/admin")
def admin():
    # for now: no database, no enquiries list
    return render_template("admin.html")


if __name__ == "__main__":
    app.run(debug=True)


import sqlite3():

    conn = sqlite3.connect("Cardiff Council.db")
    cursor = conn.cursor()
    cursor.execute("""
CREATE TABLE IF NOT EXISTS enquiry (
    EnquiryID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name TEXT NOT NULL,
    Email TEXT NOT NULL,
    Enquiry_Type TEXT NOT NULL,
    Message TEXT NOT NULL
);
""")

conn.commit()
conn.close()

print("Database created successfully!")
