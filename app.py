from flask import Flask, jsonify, render_template, request
import sqlite3
# This creates the Flask app and tells it where static files are stored
app = Flask(__name__, static_folder="static")

DB_PATH = "Cardiff Council.db"   # <-- make sure this file is in the SAME folder as app.py

# Function to connect to SQLite
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


from flask import Flask, jsonify, render_template
@app.route('/')
def home():
    return render_template('organisation.html')


@app.route('/org-options')
def org_options():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT ProductType FROM orgProduct")
    rows = cursor.fetchall()
    conn.close()

    unique_types = [row["ProductType"] for row in rows if row["ProductType"]]
    return jsonify(unique_types)



@app.route('/orgs', methods=['GET'])
def get_orgs():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM orgProduct")
    rows = cursor.fetchall()

    conn.close()

    # Convert SQLite rows to dictionaries
    result = [dict(row) for row in rows]

    return jsonify(result)

@app.route('/pinned')
def pinned_page():
    return render_template('pinned.html')


@app.route('/cost-options')
def cost_options():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT Cost FROM orgProduct")
    rows = cursor.fetchall()
    conn.close()

    # Convert rows to a list of strings
    unique_costs = [row["Cost"] for row in rows if row["Cost"]]

    return jsonify(unique_costs)

@app.route('/age-options')
def age_options():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT Age FROM orgProduct")
    rows = cursor.fetchall()
    conn.close()

    unique_ages = [row["Age"] for row in rows if row["Age"]]
    return jsonify(unique_ages)

@app.route('/pin', methods=['POST'])
def pin_item():
    data = request.get_json()
    user_id = data["userId"]
    prod_id = data["prodId"]

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO PinnedItems (UserID, ProdID) 
        VALUES (?, ?)
    """, (user_id, prod_id))

    conn.commit()
    conn.close()

    return jsonify({"message": "Pinned successfully!"})

    # Gets all the pinned items for the user.
@app.route('/pinned/<int:user_id>', methods=['GET'])
def get_pinned(user_id):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT orgProduct.* 
        FROM PinnedItems
        JOIN orgProduct ON PinnedItems.ProdID = orgProduct.ProdID
        WHERE PinnedItems.UserID = ?
    """, (user_id,))

    rows = cursor.fetchall()
    conn.close()

    return jsonify([dict(row) for row in rows])


if __name__ == '__main__':
    app.run(debug=True)
