from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
import sqlite3
import time

# -------------------------------------------------------------
# FLASK INITIAL SETUP
# -------------------------------------------------------------
app = Flask(__name__, static_folder="static")
CORS(app)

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
    return render_template('home.html')


@app.route('/organisations')
def organisations():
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


# Signup page
@app.route("/signup")
def signup_page():
    return render_template("signup.html")


# Login page
@app.route("/user-login")
def login_page():
    return render_template("login.html")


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

@app.route("/contact", methods=["GET", "POST"])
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
# RESOURCE MANAGEMENT
# -------------------------------------------------------------
# # route to add a resource to the table orgProduct
@app.route("/api/resource", methods=["POST"])
def add_resource():
    try:
        data = request.get_json(force=True)
        conn = get_db_connection()
        cur = conn.cursor()
        #inserting into orgProudct table, with header names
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

# route to search for resource (for deleting)
@app.route("/api/resource/search")
def search_resource():
    try:
        q = request.args.get("q", "")
        conn = get_db_connection()
        cur = conn.cursor()
        #selecting varaibles/data from table - only certain  columns of data need to be displayed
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

# route to delete rows (resources) from orgProduct table
@app.route("/api/resource/<int:id>", methods=["DELETE"])
def delete_resource(id):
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
# USER AUTHENTICATION (SIGNUP & LOGIN)
# -------------------------------------------------------------
@app.route('/signup', methods=['POST'])
def signup():
    try:
        data = request.json
        access_level = data.get('accessLevel')
        full_name = data.get('fullName', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '')
        phone = data.get('phone', '').strip()
       
        # Validate inputs
        if access_level not in [1, 2, 3]:
            return jsonify({'success': False, 'message': 'Please select a valid role'})
       
        if not full_name or not email or not password:
            return jsonify({'success': False, 'message': 'Name, email and password are required'})
       
        if len(password) < 6:
            return jsonify({'success': False, 'message': 'Password must be at least 6 characters'})
       
        # Connect to SQLite database
        conn = get_db()
        cursor = conn.cursor()
       
        # Check if email already exists
        cursor.execute("SELECT UserID FROM users WHERE Email = ?", (email,))
        if cursor.fetchone():
            conn.close()
            return jsonify({'success': False, 'message': 'Email already registered. Go to login'})
       
        # Insert new user into your table with AccessLevel column
        query = "INSERT INTO users (Name, Email, Passkey, Phone, AccessLevel) VALUES (?, ?, ?, ?, ?)"
        cursor.execute(query, (full_name, email, password, phone, access_level))
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()
       
        # Map access level back to role name for logging
        role_names = {1: 'Student', 2: 'Teacher', 3: 'Organisation'}
        print(f"User created: {full_name} ({email}) - Role: {role_names[access_level]} - UserID: {user_id}")
       
        return jsonify({
            'success': True,
            'message': 'Account created successfully!',
            'userId': user_id
        })
   
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        return jsonify({'success': False, 'message': f'Database error: {str(e)}'})
   
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'success': False, 'message': f'Error: {str(e)}'})


@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.json
        email = data.get('email', '').strip()
        password = data.get('password', '')
       
        # Validate inputs
        if not email or not password:
            return jsonify({'success': False, 'message': 'Email and password are required'})
       
        # Connect to SQLite database
        conn = get_db()
        cursor = conn.cursor()
       
        # Check if user exists with matching email and password
        cursor.execute("SELECT UserID, Name, AccessLevel FROM users WHERE Email = ? AND Passkey = ?", (email, password))
        user = cursor.fetchone()
        conn.close()
       
        if user:
            user_id = user['UserID']
            name = user['Name']
            access_level = user['AccessLevel']
            role_names = {1: 'Student', 2: 'Teacher', 3: 'Organisation'}
            print(f"User logged in: {name} ({email}) - Role: {role_names.get(access_level, 'Unknown')} - UserID: {user_id}")
           
            return jsonify({
                'success': True,
                'message': f'Welcome back, {name}!',
                'userId': user_id,
                'accessLevel': access_level,
                'name': name
            })
        else:
            return jsonify({'success': False, 'message': 'Invalid email or password'})
   
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        return jsonify({'success': False, 'message': f'Database error: {str(e)}'})
   
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'success': False, 'message': f'Error: {str(e)}'})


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