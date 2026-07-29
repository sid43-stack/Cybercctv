import sqlite3
import os
import json
from app.config import Config

def get_db_connection():
    conn = sqlite3.connect(Config.DATABASE)
    conn.row_factory = sqlite3.Row
    # Enable foreign keys
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn

def init_db():
    # Make sure directories exist
    os.makedirs(os.path.dirname(Config.DATABASE), exist_ok=True)
    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    os.makedirs(Config.REPORT_FOLDER, exist_ok=True)

    # Read schema.sql and execute
    schema_path = os.path.join(os.path.dirname(__file__), 'schema.sql')
    with open(schema_path, 'r') as f:
        schema = f.read()

    conn = get_db_connection()
    conn.executescript(schema)
    
    # Check if we need to seed detection rules
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM detection_rules;")
    count = cursor.fetchone()[0]
    
    if count == 0:
        default_rules = [
            (
                "SSH Brute Force", 
                r"(?i)Failed password for (?:invalid user )?(\S+) from (\S+) port \d+ ssh2", 
                "High"
            ),
            (
                "SQL Injection", 
                r"(?i)(?:UNION\s+(?:ALL\s+)?SELECT|SELECT\s+.*\s+FROM|OR\s+['\"]?\d+['\"]?\s*=\s*['\"]?\d+['\"]?|INSERT\s+INTO|UPDATE\s+.*SET|DELETE\s+FROM)", 
                "Critical"
            ),
            (
                "Directory Traversal", 
                r"(?i)(?:\.\./|\.\.\\|/etc/passwd|/windows/win\.ini|/boot\.ini)", 
                "High"
            ),
            (
                "Port Scan", 
                r"(?i)(?:nmap|masscan|zgrab|nikto|sqlmap|dirb|gobuster)", 
                "Medium"
            ),
            (
                "Failed Login", 
                r"(?i)(?:failed login|login failed|authentication failure|invalid password|unauthorized access|failed password)", 
                "Medium"
            ),
            (
                "Privilege Escalation", 
                r"(?i)(?:sudo:\s+\S+\s+:\s+TTY=.*COMMAND=.*|su:\s+auth\s+failure\s+for\s+root|su:\s+successful\s+change\s+to\s+root)", 
                "High"
            ),
            (
                "Suspicious Login", 
                r"(?i)(?:Accepted publickey for root|Accepted password for root from (?!127\.0\.0\.1|192\.168\.|10\.)\S+|suspicious login)", 
                "High"
            ),
            (
                "Log Tampering", 
                r"(?i)(?:rm\s+.*(?:\.log|/var/log)|logrotate|service\s+rsyslog\s+stop|systemctl\s+stop\s+(?:rsyslog|sshd|auditd)|clear\s+logs|journalctl\s+--vacuum|history\s+-c)", 
                "Critical"
            )
        ]
        cursor.executemany(
            "INSERT INTO detection_rules (rule_name, pattern, severity, enabled) VALUES (?, ?, ?, 1);",
            default_rules
        )
        conn.commit()
        print("Database seeded with default detection rules.")
        
    conn.close()
