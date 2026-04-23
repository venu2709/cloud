from flask import Flask, request, jsonify, render_template, session
from flask_cors import CORS
import oracledb
from functools import wraps
from datetime import datetime

app = Flask(__name__)
app.secret_key = "uat_dashboard_secret_2024"
CORS(app)

# ── Oracle DB Config ─────────────────────────────────────────────────────────
DB_CONFIG = {
    "user": "dashboard_user",
    "password": "Dashboard1234",
    "dsn": "localhost:1521/XE"
}

# ── Admin Credentials ────────────────────────────────────────────────────────
ADMIN_USER = "admin"
ADMIN_PASS = "Admin@UAT2024"

# ── DB Connection Helper ─────────────────────────────────────────────────────
def get_connection():
    oracledb.init_oracle_client(lib_dir=r"C:\oraclexe\app\oracle\product\11.2.0\server\bin")
    return oracledb.connect(**DB_CONFIG)

# ── Auth Decorator ───────────────────────────────────────────────────────────
def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("X-Admin-Token")
        if token != "UAT_ADMIN_AUTHENTICATED":
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated

# ── Pages ────────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template("index.html")

@app.route("/admin")
def admin():
    return render_template("admin.html")

# ── API: Login ───────────────────────────────────────────────────────────────
@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    if data.get("username") == ADMIN_USER and data.get("password") == ADMIN_PASS:
        return jsonify({"success": True, "token": "UAT_ADMIN_AUTHENTICATED"})
    return jsonify({"success": False, "message": "Invalid credentials"}), 401

# ── API: Get All CRs ─────────────────────────────────────────────────────────
@app.route("/api/crs", methods=["GET"])
def get_crs():
    env    = request.args.get("environment", "")
    group  = request.args.get("user_group", "")
    status = request.args.get("status", "")
    search = request.args.get("search", "")

    query = """
        SELECT CR_ID, CR_NAME, DESCRIPTION, ENVIRONMENT, USER_GROUP,
               STATUS, TO_CHAR(CREATED_DATE,'DD-Mon-YYYY') AS CREATED_DATE,
               TO_CHAR(UPDATED_DATE,'DD-Mon-YYYY') AS UPDATED_DATE
        FROM UAT_CR_TRACKER
        WHERE 1=1
    """
    params = {}
    if env:
        query += " AND UPPER(ENVIRONMENT) = UPPER(:env)"
        params["env"] = env
    if group:
        query += " AND UPPER(USER_GROUP) = UPPER(:grp)"
        params["grp"] = group
    if status:
        query += " AND UPPER(STATUS) = UPPER(:status)"
        params["status"] = status
    if search:
        query += " AND (UPPER(CR_ID) LIKE UPPER(:s) OR UPPER(CR_NAME) LIKE UPPER(:s))"
        params["s"] = f"%{search}%"

    query += " ORDER BY UPDATED_DATE DESC"

    try:
        conn = get_connection()
        cur  = conn.cursor()
        cur.execute(query, params)
        cols = [d[0] for d in cur.description]
        rows = [dict(zip(cols, row)) for row in cur.fetchall()]
        cur.close(); conn.close()
        return jsonify(rows)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── API: Get Single CR ───────────────────────────────────────────────────────
@app.route("/api/crs/<cr_id>", methods=["GET"])
def get_cr(cr_id):
    try:
        conn = get_connection()
        cur  = conn.cursor()
        cur.execute("""
            SELECT CR_ID, CR_NAME, DESCRIPTION, ENVIRONMENT, USER_GROUP,
                   STATUS, TO_CHAR(CREATED_DATE,'DD-Mon-YYYY'),
                   TO_CHAR(UPDATED_DATE,'DD-Mon-YYYY')
            FROM UAT_CR_TRACKER WHERE CR_ID = :id
        """, {"id": cr_id})
        row = cur.fetchone()
        cur.close(); conn.close()
        if row:
            cols = ["CR_ID","CR_NAME","DESCRIPTION","ENVIRONMENT","USER_GROUP",
                    "STATUS","CREATED_DATE","UPDATED_DATE"]
            return jsonify(dict(zip(cols, row)))
        return jsonify({"error": "Not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── API: Stats / KPIs ────────────────────────────────────────────────────────
@app.route("/api/stats", methods=["GET"])
def get_stats():
    try:
        conn = get_connection()
        cur  = conn.cursor()

        # Total count
        cur.execute("SELECT COUNT(*) FROM UAT_CR_TRACKER")
        total = cur.fetchone()[0]

        # By Status
        cur.execute("""
            SELECT STATUS, COUNT(*) AS CNT
            FROM UAT_CR_TRACKER GROUP BY STATUS ORDER BY CNT DESC
        """)
        by_status = [{"status": r[0], "count": r[1]} for r in cur.fetchall()]

        # By Environment
        cur.execute("""
            SELECT ENVIRONMENT, COUNT(*) AS CNT
            FROM UAT_CR_TRACKER GROUP BY ENVIRONMENT ORDER BY ENVIRONMENT
        """)
        by_env = [{"environment": r[0], "count": r[1]} for r in cur.fetchall()]

        # By User Group
        cur.execute("""
            SELECT USER_GROUP, COUNT(*) AS CNT
            FROM UAT_CR_TRACKER GROUP BY USER_GROUP ORDER BY CNT DESC
        """)
        by_group = [{"user_group": r[0], "count": r[1]} for r in cur.fetchall()]

        cur.close(); conn.close()
        return jsonify({
            "total": total,
            "by_status": by_status,
            "by_environment": by_env,
            "by_user_group": by_group
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── API: Dropdown Options ────────────────────────────────────────────────────
@app.route("/api/options", methods=["GET"])
def get_options():
    try:
        conn = get_connection()
        cur  = conn.cursor()
        cur.execute("SELECT DISTINCT ENVIRONMENT FROM UAT_CR_TRACKER ORDER BY ENVIRONMENT")
        envs = [r[0] for r in cur.fetchall()]
        cur.execute("SELECT DISTINCT USER_GROUP FROM UAT_CR_TRACKER ORDER BY USER_GROUP")
        groups = [r[0] for r in cur.fetchall()]
        cur.execute("SELECT DISTINCT STATUS FROM UAT_CR_TRACKER ORDER BY STATUS")
        statuses = [r[0] for r in cur.fetchall()]
        cur.close(); conn.close()
        return jsonify({"environments": envs, "user_groups": groups, "statuses": statuses})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── API: Add CR ──────────────────────────────────────────────────────────────
@app.route("/api/crs", methods=["POST"])
@admin_required
def add_cr():
    data = request.json
    try:
        conn = get_connection()
        cur  = conn.cursor()
        cur.execute("""
            INSERT INTO UAT_CR_TRACKER
            (CR_ID, CR_NAME, DESCRIPTION, ENVIRONMENT, USER_GROUP, STATUS, CREATED_DATE, UPDATED_DATE)
            VALUES (:cr_id, :cr_name, :desc, :env, :grp, :status, SYSDATE, SYSDATE)
        """, {
            "cr_id": data["CR_ID"], "cr_name": data["CR_NAME"],
            "desc": data.get("DESCRIPTION",""), "env": data["ENVIRONMENT"],
            "grp": data["USER_GROUP"], "status": data["STATUS"]
        })
        conn.commit()
        cur.close(); conn.close()
        return jsonify({"success": True, "message": "CR added successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── API: Update CR ───────────────────────────────────────────────────────────
@app.route("/api/crs/<cr_id>", methods=["PUT"])
@admin_required
def update_cr(cr_id):
    data = request.json
    try:
        conn = get_connection()
        cur  = conn.cursor()
        cur.execute("""
            UPDATE UAT_CR_TRACKER SET
                CR_NAME=:cr_name, DESCRIPTION=:desc,
                ENVIRONMENT=:env, USER_GROUP=:grp,
                STATUS=:status, UPDATED_DATE=SYSDATE
            WHERE CR_ID=:cr_id
        """, {
            "cr_name": data["CR_NAME"], "desc": data.get("DESCRIPTION",""),
            "env": data["ENVIRONMENT"], "grp": data["USER_GROUP"],
            "status": data["STATUS"], "cr_id": cr_id
        })
        conn.commit()
        cur.close(); conn.close()
        return jsonify({"success": True, "message": "CR updated successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── API: Delete CR ───────────────────────────────────────────────────────────
@app.route("/api/crs/<cr_id>", methods=["DELETE"])
@admin_required
def delete_cr(cr_id):
    try:
        conn = get_connection()
        cur  = conn.cursor()
        cur.execute("DELETE FROM UAT_CR_TRACKER WHERE CR_ID = :id", {"id": cr_id})
        conn.commit()
        cur.close(); conn.close()
        return jsonify({"success": True, "message": "CR deleted successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
