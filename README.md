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
source venv/bin/activate  # Or venv\Scripts\activate on Windows
pip install -r requirements.txt
python app.py
```
