import os
import json
import datetime
import uuid
from collections import defaultdict
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.config import Config
from app.models.database import get_db_connection
from app.parser.parser import LogParser
from app.detector.manager import DetectionManager
from werkzeug.utils import secure_filename

logs_bp = Blueprint('logs', __name__)
parser = LogParser()
detector = DetectionManager()

@logs_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload():
    if 'file' not in request.files:
        return jsonify({"message": "No file part"}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({"message": "No selected file"}), 400
        
    if file:
        filename = secure_filename(file.filename)
        if not filename:
            return jsonify({"message": "Invalid filename"}), 400
        filepath = os.path.join(Config.UPLOAD_FOLDER, f"{uuid.uuid4().hex}_{filename}")
        file.save(filepath)
        
        total_processed = 0
        threats_detected = 0
        
        conn = get_db_connection()
        try:
            cursor = conn.cursor()
            log_entries = []
            
            # 1. Parse and store log lines in log_events first
            with open(filepath, 'r', encoding='utf-8-sig', errors='replace') as f:
                for line in f:
                    line = line.strip()
                    if not line:
                        continue
                    
                    total_processed += 1
                    parsed = parser.parse_line(line, source=filename)
                    
                    cursor.execute(
                        "INSERT INTO log_events (timestamp, source, log_type, raw_log, parsed_data, status) VALUES (?, ?, ?, ?, ?, ?)",
                        (parsed['timestamp'], parsed['source'], parsed['log_type'], parsed['raw_log'], json.dumps(parsed['parsed_data']), parsed['status'])
                    )
                    event_id = cursor.lastrowid
                    
                    matches = detector.run_all(line)
                    log_entries.append({
                        'event_id': event_id,
                        'line': line,
                        'parsed': parsed,
                        'matches': matches
                    })
            
            # 2. Correlate and generate alerts
            # Group entries by extracted IP address (source)
            grouped = defaultdict(list)
            for entry in log_entries:
                ip = entry['parsed']['source']
                grouped[ip].append(entry)
                
            time_threshold = (datetime.datetime.utcnow() - datetime.timedelta(minutes=5)).isoformat()
            
            for ip, entries in grouped.items():
                ssh_failed_entries = []
                other_entries = []
                
                for entry in entries:
                    is_ssh_failed = any(m['threat_name'] == 'SSH Brute Force' for m in entry['matches'])
                    if is_ssh_failed:
                        ssh_failed_entries.append(entry)
                    else:
                        other_entries.append(entry)
                        
                # 2a. Correlate SSH failed logins
                if ssh_failed_entries:
                    # Query database for recent SSH failed login events in the last 5 minutes (excluding current batch)
                    uploaded_ids = [e['event_id'] for e in ssh_failed_entries]
                    placeholders = ','.join('?' for _ in uploaded_ids)
                    
                    cursor.execute(
                        f"""
                        SELECT COUNT(*) FROM log_events
                        WHERE source = ? AND log_type = 'auth'
                          AND (raw_log LIKE '%Failed password%' OR raw_log LIKE '%Failed login%')
                          AND (raw_log LIKE '%ssh2%' OR raw_log LIKE '%sshd%')
                          AND timestamp >= ?
                          AND id NOT IN ({placeholders})
                        """,
                        [ip, time_threshold] + uploaded_ids
                    )
                    db_count = cursor.fetchone()[0]
                    
                    total_ssh_failed = len(ssh_failed_entries) + db_count
                    
                    # Threshold for SSH Brute Force alert consolidation is 3 failed attempts
                    if total_ssh_failed >= 3:
                        # Check for existing active SSH Brute Force alert for this IP
                        cursor.execute(
                            """
                            SELECT a.id FROM alerts a
                            JOIN log_events l ON a.event_id = l.id
                            WHERE l.source = ? AND a.threat_name = 'SSH Brute Force' AND a.status != 'Resolved'
                            LIMIT 1
                            """,
                            (ip,)
                        )
                        existing = cursor.fetchone()
                        
                        if not existing:
                            # Generate one consolidated SSH Brute Force alert
                            last_event_id = ssh_failed_entries[-1]['event_id']
                            cursor.execute(
                                "INSERT INTO alerts (event_id, threat_name, severity, status) VALUES (?, 'SSH Brute Force', 'High', 'New')",
                                (last_event_id,)
                            )
                            threats_detected += 1
                            
                            # Log associated incident
                            alert_id = cursor.lastrowid
                            desc = f"Correlated attack: Multiple failed SSH logins ({total_ssh_failed} attempts) detected from host {ip}."
                            cursor.execute(
                                "INSERT INTO incidents (alert_id, description, resolution, assigned_to) VALUES (?, ?, '', NULL)",
                                (alert_id, desc)
                            )
                        # Separate Failed Login alerts are suppressed/consolidated
                    else:
                        # Isolated events -> create Failed Login alert for each
                        for entry in ssh_failed_entries:
                            cursor.execute(
                                "INSERT INTO alerts (event_id, threat_name, severity, status) VALUES (?, 'Failed Login', 'Medium', 'New')",
                                (entry['event_id'],)
                            )
                            threats_detected += 1
                            
                # 2b. Generate standard alerts for all other matches (e.g. SQL Injection, Directory Traversal)
                for entry in other_entries:
                    for match in entry['matches']:
                        cursor.execute(
                            "INSERT INTO alerts (event_id, threat_name, severity, status) VALUES (?, ?, ?, 'New')",
                            (entry['event_id'], match['threat_name'], match['severity'])
                        )
                        threats_detected += 1
                        
            conn.commit()
            return jsonify({
                "message": "File processed successfully",
                "total_processed": total_processed,
                "threats_detected": threats_detected
            }), 200
        except Exception as e:
            return jsonify({"message": str(e)}), 500
        finally:
            conn.close()
            if os.path.exists(filepath):
                os.remove(filepath)

@logs_bp.route('', methods=['GET'])
@jwt_required()
def get_logs():
    log_type = request.args.get('log_type')
    status = request.args.get('status')
    limit = request.args.get('limit', 100, type=int)
    
    query = "SELECT * FROM log_events WHERE 1=1"
    params = []
    
    if log_type:
        query += " AND log_type = ?"
        params.append(log_type)
    if status:
        query += " AND status = ?"
        params.append(status)
        
    query += " ORDER BY id DESC LIMIT ?"
    params.append(limit)
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        rows = cursor.fetchall()
        results = []
        for row in rows:
            d = dict(row)
            d['parsed_data'] = json.loads(d['parsed_data']) if d['parsed_data'] else {}
            results.append(d)
        return jsonify(results), 200
    finally:
        conn.close()

@logs_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_log(id):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM log_events WHERE id = ?", (id,))
        row = cursor.fetchone()
        if row:
            d = dict(row)
            d['parsed_data'] = json.loads(d['parsed_data']) if d['parsed_data'] else {}
            return jsonify(d), 200
        return jsonify({"message": "Log not found"}), 404
    finally:
        conn.close()
