# Tasks & Milestones

The development schedule is structured across 4 key phases (weeks) to achieve a fully functioning platform.

## Week 1: Core Foundation & Database
- [ ] Initialize git repository.
- [ ] Setup Flask backend application structure.
- [ ] Implement database models in SQLite (users, rules, logs, alerts).
- [ ] Implement user registration, login, and JWT credential validation.
- [ ] Establish initial REST authentication endpoints.

## Week 2: Ingestion & Threat Detection
- [ ] Create frontend project structure (Vite + React).
- [ ] Create file upload component in the frontend.
- [ ] Develop log parsing logic on Flask (convert files to structured JSON lines).
- [ ] Develop detection engine applying active regex expressions to parsed logs.
- [ ] Integrate severity engine to categorize matches and dispatch database alerts.

## Week 3: Dashboard & Alerts Management
- [ ] Connect React routing and secure route guards.
- [ ] Build central dashboard layout (sidebar navigation, summary cards).
- [ ] Integrate Chart.js visual graphs (severity ratios, log volume metrics).
- [ ] Design alert list table and interactive triage modal/page.
- [ ] Implement endpoint to edit alert status or severity classifications.

## Week 4: PDF Reporting & Rule Customization
- [ ] Create backend PDF compilation templates using ReportLab.
- [ ] Develop reports management UI to view/trigger exports.
- [ ] Implement rules management dashboard enabling custom regex creation and rule toggles.
- [ ] Perform system integration testing with multi-attacker log simulation.
- [ ] Prepare deploy configurations (Vercel, Render).
