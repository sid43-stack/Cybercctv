import os
import json
import sqlite3
from app.parser.parser import LogParser
from app.detector.manager import DetectionManager
from app.services.report_generator import ReportGenerator
from app.config import Config

def test_parser():
    print("Testing Parser Module...")
    parser = LogParser()
    
    # Test Web Log line
    web_line = '185.220.101.4 - - [28/Jul/2026:15:30:12 +0000] "GET /products?id=1%20UNION%20SELECT HTTP/1.1" 200 4053'
    parsed_web = parser.parse_line(web_line, source='web.log')
    assert parsed_web['log_type'] == 'web'
    assert parsed_web['source'] == '185.220.101.4'
    assert parsed_web['parsed_data']['method'] == 'GET'
    
    # Test Auth Log line
    auth_line = 'Jul 28 15:30:12 server sshd[1234]: Failed password for root from 192.168.1.105 port 54321 ssh2'
    parsed_auth = parser.parse_line(auth_line, source='auth.log')
    assert parsed_auth['log_type'] == 'auth'
    assert parsed_auth['source'] == '192.168.1.105'
    assert parsed_auth['parsed_data']['user'] == 'root'
    
    print("[PASS] Parser Module tests successfully completed.")

def test_detection():
    print("Testing Detection Engine & SQLite Schema...")
    detector = DetectionManager()
    
    # Connect and insert mock log event
    conn = sqlite3.connect(Config.DATABASE)
    cursor = conn.cursor()
    
    raw_log = '185.220.101.4 - - [28/Jul/2026:15:30:12 +0000] "GET /products?id=1%20UNION%20SELECT%20username,password%20FROM%20users HTTP/1.1" 200 4053'
    cursor.execute(
        "INSERT INTO log_events (timestamp, source, log_type, raw_log, parsed_data, status) VALUES (?, ?, ?, ?, ?, ?);",
        ("2026-07-28 15:30:12", "185.220.101.4", "web", raw_log, json.dumps({"ip": "185.220.101.4"}), "Processed")
    )
    event_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    # Run threat detection
    matches = detector.run_all(raw_log)
    print(f"Triggered {len(matches)} alerts.")
    assert len(matches) >= 1, "Should trigger SQL Injection threat"
    assert any(m['threat_name'] == 'SQL Injection' for m in matches)
    
    # Insert alerts and incidents using the same database format
    conn = sqlite3.connect(Config.DATABASE)
    cursor = conn.cursor()
    for match in matches:
        cursor.execute(
            "INSERT INTO alerts (event_id, threat_name, severity, status) VALUES (?, ?, ?, 'New');",
            (event_id, match['threat_name'], match['severity'])
        )
        alert_id = cursor.lastrowid
        cursor.execute(
            "INSERT INTO incidents (alert_id, description, resolution, assigned_to) VALUES (?, ?, '', NULL);",
            (alert_id, f"Incident for alert {alert_id}")
        )
    conn.commit()
    conn.close()
    
    # Verify alert and incident were written
    conn = sqlite3.connect(Config.DATABASE)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM alerts WHERE event_id = ?;", (event_id,))
    alert = cursor.fetchone()
    assert alert is not None
    assert alert['threat_name'] == 'SQL Injection'
    assert alert['severity'] == 'Critical'
    
    cursor.execute("SELECT * FROM incidents WHERE alert_id = ?;", (alert['id'],))
    incident = cursor.fetchone()
    assert incident is not None
    
    conn.close()
    print("[PASS] Detection Engine & SQLite Schema tests successfully completed.")

def test_pdf_generation():
    print("Testing PDF Generation Module...")
    
    # Ensure there is at least one alert in the database
    conn = sqlite3.connect(Config.DATABASE)
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM alerts LIMIT 1")
    row = cursor.fetchone()
    if not row:
        # Insert a dummy alert
        cursor.execute(
            "INSERT INTO alerts (event_id, threat_name, severity, status) VALUES (?, ?, ?, 'New');",
            (1, 'SQL Injection', 'Critical')
        )
        alert_id = cursor.lastrowid
        conn.commit()
    else:
        alert_id = row[0]
    conn.close()

    generator = ReportGenerator()
    filename = generator.generate_report([alert_id], "Verification test suite check")
    pdf_path = os.path.join(Config.REPORT_FOLDER, filename)
    assert os.path.exists(pdf_path)
    assert os.path.getsize(pdf_path) > 0
    
    # Clean up test pdf
    os.remove(pdf_path)
    print("[PASS] PDF Generation Module tests successfully completed.")

if __name__ == '__main__':
    test_parser()
    test_detection()
    test_pdf_generation()
    print("All backend test checks executed successfully!")
