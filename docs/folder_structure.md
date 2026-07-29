# Folder Structure

Below is the directory schema for the CyberCCTV repository.

```text
CyberCCTV/
├── frontend/                  # React application
│   ├── public/                # Static assets
│   └── src/
│       ├── assets/            # Images, styles, global stylesheets
│       ├── components/        # Reusable visual components (Sidebar, Charts, Table)
│       ├── hooks/             # Custom React hooks (useAuth, useFetch)
│       ├── pages/             # Layout components for core routes
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx
│       │   ├── UploadLogs.jsx
│       │   ├── Alerts.jsx
│       │   ├── IncidentDetails.jsx
│       │   ├── Reports.jsx
│       │   ├── Rules.jsx
│       │   └── Settings.jsx
│       ├── services/           # Axios networking files (api.js, auth.js)
│       ├── App.jsx            # Main Router setup
│       └── main.jsx           # React app mountpoint
│
├── backend/                   # Flask REST API
│   ├── app/
│   │   ├── routes/            # Blueprint endpoints (auth, logs, alerts, rules, reports)
│   │   ├── models/            # SQLAlchemy database models
│   │   ├── services/          # Supporting services (JWT creation, PDF compiling)
│   │   ├── parser/            # Log parsing module
│   │   ├── detector/          # Regex engine for scans
│   │   ├── __init__.py        # Flask app factory
│   │   └── config.py          # Environment configs
│   ├── requirements.txt       # Python package list
│   └── app.py                 # Startup script
│
├── database/                  # SQLite storage location
├── reports/                   # Generated PDF report storage
├── uploads/                   # Temporary directory for uploaded raw logs
├── docs/                      # General project documentation
└── README.md                  # Landing documentation
```
