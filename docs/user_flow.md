# User Flow & Page Hierarchy

## Flow Diagram
```
Login / Register
   │
Dashboard
   │
Upload Log ──> Parse Log ──> Detection Engine
                                  │
                          Threat Identified?
                                  │
                      ┌───────────┴───────────┐
                      ▼ Yes                   ▼ No
               Generate Alert            Store Log
                      │                       │
               Assign Severity                ▼
                      │                   Continue
                Save Incident
                      │
              Dashboard Updated
                      │
               Generate Report
```

## Page Hierarchy

### 1. Public Pages
- **Login**: Auth form containing Email, Password inputs. Directs to Register.
- **Register**: Registration form containing Name, Email, Password. Directs back to Login.

### 2. Private Dashboard (Sidebar Navigated)
- **Dashboard**: Core summary charts (Alert Severity distribution, Attacks over time), recent alert feeds, and quick system stats.
- **Upload Logs**: Drag-and-drop or file selector to upload custom logs, showing a processing log viewer and a summary of found threats.
- **Alerts List**: Table of all alerts. Offers filtering by status (New, Under Investigation, Resolved), severity, and type. Click through to detailed analysis.
- **Incident Details**: Action page for a specific alert showing the matched raw log, rule pattern, classification explanation, and fields to assign severity, describe the threat, and resolve it.
- **Reports**: Overview of past incident reports. Ability to select specific incidents or a time range to compile and export a PDF.
- **Rules Manager**: Table of all regex detection rules. Admin user options to toggle enabled/disabled status, edit regex patterns, adjust severity, or add new custom rules.
- **Settings**: System profiles, password management, and database flush tools.
