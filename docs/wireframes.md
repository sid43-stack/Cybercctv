# UI Wireframes & Layouts

This document defines the raw interface layout for the key pages.

## 1. Login Page
```text
---------------------------------------------------------
|                      CyberCCTV                        |
|                                                       |
|   Email:       [ john@example.com                ]   |
|   Password:    [ ****************                ]   |
|                                                       |
|                [       Login      ]                   |
|                                                       |
|   Don't have an account? Register here.               |
---------------------------------------------------------
```

## 2. Dashboard View
```text
-------------------------------------------------------------------------------------
| CyberCCTV | Dashboard   [Logs]   [Alerts]   [Reports]   [Rules]    (User Profile)  |
-------------------------------------------------------------------------------------
|                                                                                   |
|  Quick Metrics:                                                                   |
|  +--------------------+  +--------------------+  +--------------------+           |
|  | Total Logs Parsed  |  | Active Alerts      |  | Critical Incidents |           |
|  |     14,204         |  |      24            |  |      3             |           |
|  +--------------------+  +--------------------+  +--------------------+           |
|                                                                                   |
|  Visualizations:                                                                  |
|  [ Chart: Logs over Time (Line) ]       [ Chart: Severity Distribution (Pie) ]     |
|                                                                                   |
|  Recent Detections:                                                               |
|  ID   | Timestamp           | Threat Type        | Source IP     | Severity | Act |
|  004  | 2026-07-28 15:30:12 | SQL Injection      | 185.220.101.4 | Critical | View|
|  003  | 2026-07-28 15:28:45 | SSH Brute Force    | 192.168.1.105 | High     | View|
|                                                                                   |
-------------------------------------------------------------------------------------
```

## 3. Log Upload Page
```text
-------------------------------------------------------------------------------------
| CyberCCTV | Dashboard   [Logs]   [Alerts]   [Reports]   [Rules]                   |
-------------------------------------------------------------------------------------
|                                                                                   |
|  Upload Log Files                                                                 |
|  +-------------------------------------------------------------+                  |
|  |                                                             |                  |
|  |           Drag and drop log files here, or click to browse   |                  |
|  |                                                             |                  |
|  +-------------------------------------------------------------+                  |
|                                                                                   |
|  Status: [ Ingesting auth.log.txt - 42% parsed ]                                  |
|                                                                                   |
|  Summary of uploaded file detections:                                             |
|  - Log entries processed: 1,500                                                   |
|  - Threats found: 12 (SSH Brute Force: 10, Privilege Escalation: 2)               |
|                                                                                   |
-------------------------------------------------------------------------------------
```

## 4. Incident & Alert Details
```text
-------------------------------------------------------------------------------------
| CyberCCTV | Dashboard   [Logs]   [Alerts]   [Reports]   [Rules]                   |
-------------------------------------------------------------------------------------
|                                                                                   |
|  Alert Details: #004 - SQL Injection                                              |
|  -------------------------------------------------------------------------------  |
|  Source IP: 185.220.101.4       Detected At: 2026-07-28 15:30:12                  |
|  Assigned Severity: [ Critical ] (Dropdown)                                        |
|  Current Status:    [ New      ] (Dropdown: New, Investigating, Resolved)          |
|                                                                                   |
|  Raw Log Match:                                                                   |
|  [ 185.220.101.4 - - [28/Jul/2026:15:30:12 +0000] "GET /products?id=1%20UNION%20  |
|    SELECT%20username,password%20FROM%20users HTTP/1.1" 200 4053 "-" "Mozilla"  ]  |
|                                                                                   |
|  Investigation Notes / Resolution:                                                |
|  [ Attack pattern matched SQLi payload scanner. IP blocked at edge firewall.    ]  |
|                                                                                   |
|  [ Save Changes ]      [ Generate PDF Report ]                                    |
|                                                                                   |
-------------------------------------------------------------------------------------
```
