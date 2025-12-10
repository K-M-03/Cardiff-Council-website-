# Importing required libraries
import sqlite3   # For SQLite database operations
import time      # For retry delays when database is locked
from flask import Flask, request, jsonify, render_template  # Flask web framework

# -------
# This creates the Flask app and tells it where static files are stored
app = Flask(__name__, static_folder="static")

# Initialize Flask app
DATABASE = "Cardiff Council.db"  # Path to SQLite database file


# -----------------------------
# Database Setup & Connection
# -----------------------------

def get_db_connection():
    """
    Create a connection to the SQLite database.
    - timeout=10 ensures it waits if the database is locked.
    - row_factory=sqlite3.Row allows results to be accessed like dictionaries.
    """
    conn = sqlite3.connect(DATABASE, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """
    Initialize the database by creating the 'reviews' table if it does not exist.
    Retries up to 3 times if the database is locked.
    """
    max_retries = 3
    for attempt in range(max_retries):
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
            print("Database initialized successfully!")
            break
        except sqlite3.OperationalError as e:
            # Retry if database is locked
            if attempt < max_retries - 1:
                print(f"Database locked, retrying in 1 second... (attempt {attempt + 1})")
                time.sleep(1)
            else:
                print(f"Failed to initialize database after {max_retries} attempts: {e}")
                raise


# -----------------------------
# Page Routes (HTML templates)
# -----------------------------

@app.route("/resources")
def resources():
    """Render the resources page."""
    return render_template("resources.html")


@app.route("/reviews")
def reviews():
    """
    Render the reviews page.
    Loads distinct organization names from orgProduct table for dropdown selection.
    """
    conn = get_db_connection()
    try:
        orgs = conn.execute("SELECT DISTINCT OrgName FROM orgProduct ORDER BY OrgName").fetchall()
        return render_template("reviews.html", orgs=orgs)
    except Exception as e:
        print(f"Error loading organizations: {e}")
        return render_template("reviews.html", orgs=[])
    finally:
        conn.close()


@app.route("/navbar")
def navbar():
    """Render the navbar component."""
    return render_template("navbar.html")


# -----------------------------
# Resource Management Routes
# -----------------------------

@app.route("/api/resource", methods=["POST"])
def add_resource():
    """
    Add a new resource to the orgProduct table.
    Expects JSON payload with product details.
    """
    try:
        data = request.get_json(force=True)
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(""" 
            INSERT INTO orgProduct
            (ProductType, OrgName, Cost, ProductDescription,
             Age, Link, Contact, Level)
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
    except Exception as e:
        print("Error adding resource:", e)
        return jsonify({"error": str(e)}), 500


@app.route("/api/resource/search")
def search_resource():
    """
    Search for resources by organization name.
    Returns limited fields (id, productType, orgName).
    """
    try:
        q = request.args.get("q", "")
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            SELECT ProdID as id, ProductType, OrgName
            FROM orgProduct
            WHERE OrgName LIKE ?
        """, (f"%{q}%",))
        rows = cur.fetchall()
        results = [
            {"id": r["id"], "productType": r["ProductType"], "orgName": r["OrgName"]}
            for r in rows
        ]
        conn.close()
        return jsonify(results)
    except Exception as e:
        print("Error searching resources:", e)
        return jsonify({"error": str(e)}), 500


@app.route("/api/resource/<int:id>", methods=["DELETE"])
def delete_resource(id):
    """
    Delete a resource from orgProduct table by its ProdID.
    """
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("DELETE FROM orgProduct WHERE ProdID=?", (id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Resource deleted"}), 200
    except Exception as e:
        print("Error deleting resource:", e)
        return jsonify({"error": str(e)}), 500


# -----------------------------
# Review Management Routes
# -----------------------------

@app.route("/add_review", methods=["POST"])
def add_review():
    """
    Add a review for an organization.
    Validates required fields and rating range (1–5).
    """
    try:
        data = request.get_json(force=True)
        print("Received data:", data)

        orgName = data.get("orgName")
        orgRating = data.get("orgRating")
        orgReview = data.get("orgReview")

        # Validate required fields
        if not orgName or not orgRating or not orgReview:
            return jsonify({"error": "Missing required fields"}), 400

        # Validate rating range
        if not (1 <= int(orgRating) <= 5):
            return jsonify({"error": "Rating must be between 1 and 5"}), 400

        conn = get_db_connection()
        conn.execute(
            "INSERT INTO reviews (orgName, orgRating, orgReview) VALUES (?, ?, ?)",
            (orgName, int(orgRating), orgReview),
        )
        conn.commit()
        conn.close()

        print(f"Review added successfully for {orgName}")
        return jsonify({"message": "Review added successfully!"})
    except Exception as e:
        print("Error in add_review:", e)
        return jsonify({"error": str(e)}), 500


@app.route("/get_reviews", methods=["GET"])
def get_reviews():
    """
    Get all reviews for a given organization.
    Returns reviews sorted by creation date (latest first).
    """
    try:
        orgName = request.args.get("orgName", "")
        print(f"Getting reviews for: {orgName}")

        if not orgName:
            return jsonify([])

        conn = get_db_connection()
        rows = conn.execute(
            "SELECT * FROM reviews WHERE orgName = ? ORDER BY created_at DESC",
            (orgName,)
        ).fetchall()
        conn.close()

        print(f"Found {len(rows)} reviews")
        return jsonify([dict(row) for row in rows])
    except Exception as e:
        print(f"Error in get_reviews: {e}")
        return jsonify({"error": str(e)}), 500


# -----------------------------
# Debug / Verification Routes
# -----------------------------

@app.route("/check_db")
def check_db():
    """
    Debug route to inspect database contents:
    - Lists all tables
    - Shows schema of reviews table
    - Displays sample reviews and organizations
    """
    try:
        conn = get_db_connection()
        tables = conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
        reviews_schema = conn.execute("PRAGMA table_info(reviews)").fetchall()
        reviews = conn.execute("SELECT * FROM reviews LIMIT 10").fetchall()
        orgs = conn.execute("SELECT DISTINCT OrgName FROM orgProduct LIMIT 10").fetchall()
        conn.close()
        
        return jsonify({
            "tables": [dict(t) for t in tables],
            "reviews_schema": [dict(s) for s in reviews_schema],
            "sample_reviews": [dict(r) for r in reviews],
            "organizations": [dict(o) for o in orgs]
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/verify_tables")
def verify_tables():
    """
    Debug route to verify table structures and sample data.
    Returns schema and sample rows for orgProduct and reviews tables.
    """
    try:
        conn = get_db_connection()
        orgProduct_schema = conn.execute("PRAGMA table_info(orgProduct)").fetchall()
        orgProduct_data = conn.execute("SELECT * FROM orgProduct LIMIT 3").fetchall()
        reviews_schema = conn.execute("PRAGMA table_info(reviews)").fetchall()
        reviews_data = conn.execute("SELECT * FROM reviews LIMIT 3").fetchall()
        conn.close()
        
        return jsonify({
            "orgProduct": {
                "columns": [dict(c) for c in orgProduct_schema],
                "sample_data": [dict(d) for d in orgProduct_data]
            },
            "reviews": {
                "columns": [dict(c) for c in reviews_schema],
                "sample_data": [dict(d) for d in reviews_data]
            }
        })
    except Exception as e:
        import traceback
        return jsonify({
            "error": str(e),
            "traceback": traceback.format_exc()
        }), 500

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

if __name__ == "__main__":
    init_db()
    app.run(debug=True, use_reloader=False)