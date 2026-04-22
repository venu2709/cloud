# UAT CR Tracker Dashboard

A web-based dashboard for tracking **Change Request (CR) testing** across 12 UAT environments in an organisation.

---

## 🚀 Features

- **7 KPI Cards** — Total, In Progress, Moved to Prod, Testing Needed, Planned to Move, On Hold, Failed
- **Doughnut Chart** — CR status distribution
- **Bar Chart** — CR count per UAT environment (UAT01–UAT12)
- **Filterable Table** — Filter by Environment, User Group, Status; Search by CR ID/Name
- **Sortable Columns** with Pagination (10 per page)
- **Color-coded Status Badges**
- **Refresh Popup** — Prompts user to refresh after 5 minutes
- **Admin Panel** — Secure login with full Add/Edit/Delete (CRUD) capability
- **Dark Tech Theme** — Built with Inter + JetBrains Mono fonts

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Database | Oracle Database 11g XE (localhost) |
| Backend | Python 3 + Flask |
| DB Driver | python-oracledb |
| Frontend | HTML5 + CSS3 + Vanilla JS |
| Charts | Chart.js 4.4 |

---

## 📁 Project Structure

```
uat-dashboard/
├── app.py                  # Flask REST API backend
├── requirements.txt        # Python dependencies
├── setup_db.sql            # Oracle table + sample data
├── templates/
│   ├── index.html          # Main dashboard (read-only)
│   └── admin.html          # Admin CRUD panel
└── static/
    ├── style.css           # Dark theme stylesheet
    └── app.js              # Charts, filters, pagination, refresh popup
```

---

## ⚙️ Setup & Run

### 1. Prerequisites
- Oracle Database XE running locally on port `1521`
- Python 3.x installed
- A schema user: `dashboard_user / Dashboard1234` with access to `UAT_CR_TRACKER` table

### 2. Install Python Dependencies
```bash
pip install flask flask-cors oracledb
```

### 3. Set Up Oracle Database
```bash
sqlplus dashboard_user/Dashboard1234@localhost:1521/XE @uat-dashboard/setup_db.sql
```

### 4. Start the Server
```bash
cd uat-dashboard
python app.py
```

### 5. Open in Browser
```
http://localhost:5000          # Main Dashboard
http://localhost:5000/admin    # Admin Panel
```

---

## 🔐 Admin Credentials

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `Admin@UAT2024` |

> ⚠️ Change the admin password in `app.py` before deploying to a shared network.

---

## 🌐 Network Access

The dashboard is accessible from any device on the **same LAN/WiFi**:
```
http://<YOUR-PC-IP>:5000
```
Find your IP with: `ipconfig` (Windows) or `ifconfig` (Linux/Mac)

---

## 📊 CR Status Values

| Status | Colour |
|---|---|
| Testing Needed | 🔵 Blue |
| Testing In Progress | 🟡 Amber |
| Planned To Move | 🟣 Purple |
| Moved To Prod | 🟢 Green |
| On Hold | 🟠 Orange |
| Failed | 🔴 Red |

---

## 📝 Notes

- The two documentation `.txt` files (oracle config & project docs) are excluded from Git via `.gitignore` as they contain passwords.
- The Flask development server is used — for production use, switch to **Gunicorn** or **Waitress**.
