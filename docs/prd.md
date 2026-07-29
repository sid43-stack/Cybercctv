# Product Requirements Document (PRD)

## Purpose
Develop a lightweight SOC-style web application that continuously monitors system logs, detects predefined cyber threats, classifies their severity, and displays them through a centralized dashboard.

## Target Users
- **Cybersecurity Students**: Learners looking to understand security monitoring, log analysis, and alerting workflows.
- **Faculty / Instructors**: For demonstrations and practical lab environments.
- **Small Organizations**: Seeking a basic, self-hosted log monitoring solution.
- **SOC Beginners**: Security analysts getting started with triage and alert management concepts.

## Objectives
- Monitor uploaded and live logs.
- Detect cyber attacks using signature-based rules.
- Generate alerts and manage incident history.
- Maintain incident logs and track resolutions.
- Export detailed incident reports as PDFs.

## Features
- **User Authentication**: Secure signup and login with role-based dashboard access.
- **Dashboard**: High-level visual display of system health, recent alerts, threats by type/severity, and active incidents.
- **Log Upload**: Support for log files (syslog, auth.log, Apache access logs, etc.).
- **Live Monitoring**: Real-time log ingestion and detection visualization.
- **Threat Detection Engine**: Scans logs against detection rules using pattern matching.
- **Alert Management**: Acknowledge, triage, escalate, or resolve alerts.
- **Incident Reports**: Standardized structure to document specific security incidents.
- **PDF Report Generation**: Downloadable summaries of incident details.
- **Detection Rule Manager**: Interface to view, toggle, create, and edit custom detection regex rules.
- **Settings**: Basic system configurations.

## Threat Coverage
- **SSH Brute Force**: Detects multiple failed SSH login attempts from the same IP.
- **SQL Injection (SQLi)**: Pattern matching for common SQL injection payloads in web logs.
- **Directory Traversal**: Detects attempts to access restricted paths (e.g., `../`, `/etc/passwd`).
- **Port Scan**: Patterns indicating automated scanning tools (e.g., Nmap activity).
- **Failed Login**: General auth failure flags.
- **Privilege Escalation**: Root or admin role switches (e.g., unauthorized `sudo` usage).
- **Suspicious Login**: Ingestion of logins at off-hours or from blacklisted IPs.
- **Log Tampering**: Attempts to clear log files or stop logging daemons.

## Out of Scope (MVP)
- Machine Learning anomaly detection.
- Full SOAR (Security Orchestration, Automation, and Response) workflows.
- Large-scale distributed SIEM clustering.
- Real-time packet capture (PCAP) parsing.
