# CyberCCTV

CyberCCTV is a lightweight Security Operations Center (SOC) simulation platform that continuously monitors system logs and detects predefined cyber threats.

## Features

- **Authentication**: JWT-based secure user registration and login.
- **Dashboard**: Centralized monitoring panel with metrics (total logs, threats, critical alerts) and visualizations (Chart.js).
- **Log Upload**: Upload log files for instant parsing and analysis.
- **Threat Detection**: Rule-based detection engine for identifying threats.
- **Alert Management**: Track, modify severity/status, and manage alerts.
- **Incident Reports**: Detail page for alerts and resolution tracking.
- **PDF Export**: Generate incident reports using ReportLab.
- **Live Monitoring**: View incoming log data in real-time.
- **Detection Rule Manager**: Add, edit, or delete regex-based detection rules.

## Tech Stack

### Frontend
- React
- Tailwind CSS
- Axios
- React Router
- Chart.js

### Backend
- Python (Flask)
- JWT Authentication
- Regex-based Detection Engine
- ReportLab (PDF Generation)

### Database
- SQLite

---

## MVP Threat Detection Coverage

- SSH Brute Force
- SQL Injection
- Directory Traversal
- Port Scan
- Failed Login
- Privilege Escalation
- Suspicious Login
- Log Tampering

---

## Folder Structure

For a detailed view of the workspace layout, see [docs/folder_structure.md](docs/folder_structure.md).

```text
CyberCCTV/
├── frontend/          # React App
├── backend/           # Flask REST API
├── database/          # SQLite database storage
├── reports/           # Generated PDF reports
├── uploads/           # Uploaded log files
├── docs/              # System documentation
└── README.md
```

## Installation & Setup

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\Activate.ps1  # Windows PowerShell
pip install -r requirements.txt
python app.py
```

The frontend uses `http://localhost:5000/api` by default. Set `VITE_API_URL` in `frontend/.env.local` to override it.

On a fresh database, the first registered account becomes the project administrator. All later sign-ups are analyst accounts. Admin users can manage detection rules; analysts can view them.

Password reset works end to end in the local college demo: the one-time token expires after 20 minutes and is shown in the UI when `DEMO_MODE=true` (the default). Keep the API bound to localhost for this mode. For email delivery, set `DEMO_MODE=false` and configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`, and `SMTP_USE_TLS`.

The dashboard refreshes automatically every 30 seconds. Uploaded files are limited to 10 MB and removed after processing; parsed events remain in SQLite.

### Configuration

The backend reads `SECRET_KEY`, `JWT_SECRET_KEY`, `DATABASE_PATH`, `UPLOAD_FOLDER`, `REPORT_FOLDER`, `CORS_ORIGINS`, `HOST`, `PORT`, `FLASK_DEBUG`, `DEMO_MODE`, and optional SMTP settings from the environment. Signing keys are randomly generated for a local run when omitted, so active sessions expire when the server restarts. Keep debug mode off except during local development.
