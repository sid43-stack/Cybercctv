# Database Schema

We use an SQLite database to store user authentication data, ingested logs, triggered alerts, incidents, and threat detection rules.

## Schema Layout

### 1. `users`
Tracks authorized users accessing the CyberCCTV console.
- `id` (INTEGER, Primary Key, Auto Increment)
- `name` (VARCHAR(100), Not Null)
- `email` (VARCHAR(100), Unique, Not Null)
- `password` (VARCHAR(255), Not Null) -- Hashed (e.g., bcrypt/scrypt)
- `role` (VARCHAR(20), Default 'User') -- 'Admin' or 'User'
- `created_at` (TIMESTAMP, Default CURRENT_TIMESTAMP)

---

### 2. `log_events`
Stores parsed and ingested log files.
- `id` (INTEGER, Primary Key, Auto Increment)
- `timestamp` (TIMESTAMP) -- Extracted log timestamp or upload time
- `source` (VARCHAR(100)) -- e.g., IP address, username, host
- `log_type` (VARCHAR(50)) -- e.g., 'auth', 'web', 'syslog', 'windows'
- `raw_log` (TEXT, Not Null) -- The original unparsed log line
- `parsed_data` (JSON/TEXT) -- JSON object containing extracted fields (IP, service, action, status, etc.)
- `status` (VARCHAR(20)) -- e.g., 'Processed', 'Failed'

---

### 3. `alerts`
Generated when a log event triggers a matching rule.
- `id` (INTEGER, Primary Key, Auto Increment)
- `event_id` (INTEGER, Foreign Key referencing `log_events(id)`)
- `threat_name` (VARCHAR(100), Not Null) -- e.g., 'SSH Brute Force'
- `severity` (VARCHAR(20), Not Null) -- 'Info', 'Low', 'Medium', 'High', 'Critical'
- `status` (VARCHAR(20), Default 'New') -- 'New', 'Acknowledged', 'Resolved'
- `detected_at` (TIMESTAMP, Default CURRENT_TIMESTAMP)

---

### 4. `incidents`
Tracks the lifecycle and resolution of critical security events.
- `id` (INTEGER, Primary Key, Auto Increment)
- `alert_id` (INTEGER, Foreign Key referencing `alerts(id)`)
- `description` (TEXT) -- Notes, threat assessment, impact
- `resolution` (TEXT) -- Documentation of how the issue was addressed/mitigated
- `assigned_to` (INTEGER, Foreign Key referencing `users(id)`, Nullable)
- `created_at` (TIMESTAMP, Default CURRENT_TIMESTAMP)

---

### 5. `detection_rules`
Regex patterns used by the Detection Engine.
- `id` (INTEGER, Primary Key, Auto Increment)
- `rule_name` (VARCHAR(100), Not Null)
- `pattern` (TEXT, Not Null) -- Regex pattern (e.g., `Failed password for.*from (?P<source>\S+)`)
- `severity` (VARCHAR(20), Not Null) -- Default severity assigned when matched
- `enabled` (BOOLEAN, Default True)
