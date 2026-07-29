# System Architecture Document

## Conceptual Flow
```
                React Frontend
                      │
                      │ REST API (JSON / JWT)
                      ▼
                Flask Backend
                      │
          ┌───────────┼───────────┐
          │           │           │
     Log Parser   Detection    JWT Auth
                     Engine
          │           │
          └──────┬────┘
                 ▼
             SQLite DB
                 │
       Dashboard / Reports
```

## Layers & Components

### 1. Frontend
- **Technology**: React, Tailwind CSS, Axios, React Router, Chart.js.
- **Responsibility**: User authentication UI, interactive dashboard, logs uploading and parsing status, alert management view, rule management, and PDF report triggers.

### 2. Backend
- **Technology**: Python (Flask), Flask-JWT-Extended, SQLite.
- **Responsibility**: REST API endpoints, user authentication and authorization logic, processing of log files, coordination of log parsing, executing the threat detection engine, and database interactions.

### 3. Log Parser
- **Responsibility**: Reading raw log data (standard formats like syslog, Apache/Nginx web logs, Windows Event CSVs, etc.) and converting them into structured JSON format with timestamps, source IPs, actions, and status.

### 4. Detection Engine
- **Responsibility**: Scans structured logs against active regex rules stored in the database. When a pattern matches, it invokes the Severity Engine to classify the risk and trigger the Alert Manager.

### 5. Severity Engine
- **Responsibility**: Analyzes the triggered event and details (e.g., frequency of matches, critical indicators) to assign a severity level: Info, Low, Medium, High, or Critical.

### 6. Alert Manager
- **Responsibility**: Saves the alert in the database, maps it to a new or existing incident, and returns immediate signals to the dashboard frontend.

### 7. SQLite Database
- **Responsibility**: Relational storage for users, log metadata, alerts, threat intelligence rules, and incidents.

### 8. Reporting Engine
- **Responsibility**: Uses ReportLab to compile incident details and metrics into formatted PDF documents for export.
