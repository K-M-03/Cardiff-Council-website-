from flask import Flask, jsonify, render_template, request
import sqlite3
import time

# -------------------------------------------------------------
# FLASK INITIAL SETUP
# -------------------------------------------------------------
app = Flask(__name__, static_folder="static")

DB_PATH = "Cardiff Council.db"   # Your SQLite database


# -------------------------------------------------------------
# DATABASE CONNECTION HELPERS
# -------------------------------------------------------------
def get_db():
    """Creates a safe SQLite connection for general app routes."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def get_db_connection():
    """Creates a safe SQLite connection (used for reviews section)."""
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Creates reviews table if not exists."""
    for _ in range(3):
        try:
            conn = get_db_connection()
            conn.execute("""
                CREATE TABLE IF NOT EXISTS reviews (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    orgName TEXT NOT NULL,
                    orgRating INTEGER NOT NULL,
                    orgReview TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            conn.commit()
            conn.close()
            break
        except sqlite3.OperationalError:
            time.sleep(1)


# -------------------------------------------------------------
# MAIN PAGES
# -------------------------------------------------------------
@app.route('/')
def home():
    return render_template('organisation.html')


@app.route('/pinned')
def pinned_page():
    return render_template('pinned.html')


@app.route("/resources")
def resources():
    return render_template("resources.html")


@app.route("/reviews")
def reviews():
    conn = get_db_connection()
    orgs = conn.execute(
        "SELECT DISTINCT OrgName FROM orgProduct ORDER BY OrgName"
    ).fetchall()
    conn.close()
    return render_template("reviews.html", orgs=orgs)


@app.route("/navbar")
def navbar():
    return render_template("navbar.html")


# -------------------------------------------------------------
# ORGANISATION FILTER + DATA ENDPOINTS
# -------------------------------------------------------------
@app.route('/org-options')
def org_options():
    conn = get_db()
    rows = conn.execute("SELECT DISTINCT ProductType FROM orgProduct").fetchall()
    conn.close()
    return jsonify([row["ProductType"] for row in rows if row["ProductType"]])


@app.route('/orgs', methods=['GET'])
def get_orgs():
    conn = get_db()
    rows = conn.execute("SELECT * FROM orgProduct").fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])


@app.route('/cost-options')
def cost_options():
    conn = get_db()
    rows = conn.execute("SELECT DISTINCT Cost FROM orgProduct").fetchall()
    conn.close()
    return jsonify([row["Cost"] for row in rows if row["Cost"]])


@app.route('/age-options')
def age_options():
    conn = get_db()
    rows = conn.execute("SELECT DISTINCT Age FROM orgProduct").fetchall()
    conn.close()
    return jsonify([row["Age"] for row in rows if row["Age"]])


# -------------------------------------------------------------
# PINNED ORGANISATIONS SYSTEM
# -------------------------------------------------------------
@app.route('/pin', methods=['POST'])
def pin_item():
    """Pins an organisation for a user."""
    data = request.get_json()
    user_id = data["userId"]
    prod_id = data["prodId"]

    conn = get_db()
    conn.execute("""
        INSERT INTO PinnedItems (UserID, ProdID)
        VALUES (?, ?)
    """, (user_id, prod_id))

    conn.commit()
    conn.close()

    return jsonify({"message": "Pinned successfully!"})


@app.route('/pinned/<int:user_id>', methods=['GET'])
def get_pinned(user_id):
    """Returns all pinned items for a specific user."""
    conn = get_db()
    rows = conn.execute("""
        SELECT orgProduct.*
        FROM PinnedItems
        JOIN orgProduct ON PinnedItems.ProdID = orgProduct.ProdID
        WHERE PinnedItems.UserID = ?
    """, (user_id,)).fetchall()

    conn.close()
    return jsonify([dict(row) for row in rows])


# -------------------------------------------------------------
# RESOURCE MANAGEMENT (from your 2nd file)
# -------------------------------------------------------------
@app.route("/api/resource", methods=["POST"])
def add_resource():
    data = request.get_json(force=True)

    conn = get_db_connection()
    conn.execute("""
        INSERT INTO orgProduct
        (ProductType, OrgName, Cost, ProductDescription, Age, Link, Contact, Level)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data["productType"],
        data["orgName"],
        int(data["cost"]),
        data["productDescription"],
        data["age"],
        data.get("link"),
        data["contact"],
        data["level"]
    ))
    conn.commit()
    conn.close()
    return jsonify({"message": "Resource added"}), 201


@app.route("/api/resource/search")
def search_resource():
    q = request.args.get("q", "")
    conn = get_db_connection()
    rows = conn.execute("""
        SELECT ProdID AS id, ProductType, OrgName
        FROM orgProduct
        WHERE OrgName LIKE ?
    """, (f"%{q}%",)).fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])


@app.route("/api/resource/<int:id>", methods=["DELETE"])
def delete_resource(id):
    conn = get_db_connection()
    conn.execute("DELETE FROM orgProduct WHERE ProdID=?", (id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Resource deleted"})


# -------------------------------------------------------------
# REVIEW SYSTEM
# -------------------------------------------------------------
@app.route("/add_review", methods=["POST"])
def add_review():
    data = request.get_json(force=True)

    conn = get_db_connection()
    conn.execute("""
        INSERT INTO reviews (orgName, orgRating, orgReview)
        VALUES (?, ?, ?)
    """, (data["orgName"], int(data["orgRating"]), data["orgReview"]))
    conn.commit()
    conn.close()

    return jsonify({"message": "Review added successfully!"})


@app.route("/get_reviews", methods=["GET"])
def get_reviews():
    orgName = request.args.get("orgName", "")
    if not orgName:
        return jsonify([])

    conn = get_db_connection()
    rows = conn.execute("""
        SELECT * FROM reviews
        WHERE orgName = ?
        ORDER BY created_at DESC
    """, (orgName,)).fetchall()
    conn.close()

    return jsonify([dict(row) for row in rows])


# -------------------------------------------------------------
# DEBUG ROUTES
# -------------------------------------------------------------
@app.route("/verify_tables")
def verify_tables():
    conn = get_db_connection()
    org_schema = conn.execute("PRAGMA table_info(orgProduct)").fetchall()
    review_schema = conn.execute("PRAGMA table_info(reviews)").fetchall()
    org_data = conn.execute("SELECT * FROM orgProduct LIMIT 3").fetchall()
    review_data = conn.execute("SELECT * FROM reviews LIMIT 3").fetchall()
    conn.close()

    return jsonify({
        "orgProduct": {
            "columns": [dict(c) for c in org_schema],
            "sample": [dict(r) for r in org_data]
        },
        "reviews": {
            "columns": [dict(c) for c in review_schema],
            "sample": [dict(r) for r in review_data]
        }
    })


# -------------------------------------------------------------
# RUN FLASK
# -------------------------------------------------------------
if __name__ == "__main__":
    init_db()
    app.run(debug=True, use_reloader=False)
