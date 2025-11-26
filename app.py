from flask import Flask, jsonify
import sqlite3

app = Flask(__name__, static_folder="static")

DB_PATH = "Cardiff Council.db"   # <-- make sure this file is in the SAME folder as app.py

# Function to connect to SQLite
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


@app.route('/')
def home():
    return app.send_static_file('organisation.html')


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


if __name__ == '__main__':
    app.run(debug=True)
