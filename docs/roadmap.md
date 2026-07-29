# Feature Roadmap

## Phase 1 (MVP)
- **User Authentication**: Secure sign-up, login, and token-based state.
- **Dashboard**: Simple summary statistics cards (Total Logs, Threats, Critical Alerts) and a recent alerts list.
- **Log Upload**: HTTP post endpoint to accept file uploads, parse them, and run detection.
- **Threat Detection**: Initial detection rules loaded in database (regex-based) matching MVP threats.
- **Alert Storage**: Persisting detections as alerts in the SQLite database.

## Phase 2
- **PDF Reports**: Export functional incident reports with a clean layout using ReportLab.
- **Incident Timeline**: A chronological timeline view of an alert's lifecycle (detected -> acknowledged -> assigned -> resolved).
- **Search**: Text search across raw and parsed log logs.
- **Filters**: Filter logs and alerts by date range, severity, threat name, or IP source.

## Phase 3
- **Rule Manager UI**: Interactive CRUD interface to add, edit, or toggle detection rules directly from the dashboard.
- **Live Monitoring**: WebSockets or polling integration to stream log ingestion and alert notifications dynamically without page reloads.
- **Analytics Dashboard**: Advanced charts showing trendlines, distribution of severity, and top attacking IPs.

## Future Phases
- **Email Alerts**: Integration with SMTP/SendGrid to dispatch email alerts on critical threats.
- **AI-Assisted Detection**: Using lightweight ML/embeddings to spot anomalous patterns not covered by regex rules.
- **Threat Intelligence Feeds**: Pulling IP reputation scores from external APIs (e.g., VirusTotal or AlienVault OTX).
- **Cloud Deployment**: Production setup on Vercel (frontend) and Render (backend) with PostgreSQL.
