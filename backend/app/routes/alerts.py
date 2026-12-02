import json
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.models.database import get_db_connection

alerts_bp = Blueprint('alerts', __name__)
SEVERITIES = {'Info', 'Low', 'Medium', 'High', 'Critical'}
STATUSES = {'New', 'Acknowledged', 'Resolved'}

@alerts_bp.route('', methods=['GET'])
@jwt_required()
def get_alerts():
    status = request.args.get('status')
    severity = request.args.get('severity')
    
    query = """
        SELECT a.id, a.event_id, a.threat_name, a.severity, a.status, a.detected_at,
               l.raw_log, l.source, l.log_type, l.parsed_data,
               i.id as inc_id, i.description as inc_desc, i.resolution as inc_res, i.assigned_to as inc_assign,
               u.name as assignee_name
        FROM alerts a
        LEFT JOIN log_events l ON a.event_id = l.id
        LEFT JOIN incidents i ON a.id = i.alert_id
        LEFT JOIN users u ON i.assigned_to = u.id
        WHERE 1=1
    """
    params = []
    
    if status:
        query += " AND a.status = ?"
        params.append(status)
    if severity:
        query += " AND a.severity = ?"
        params.append(severity)
        
    query += " ORDER BY a.id DESC"
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(query, params)
        rows = cursor.fetchall()
        
        results = []
        for row in rows:
            d = {
                "id": row['id'],
                "event_id": row['event_id'],
                "threat_name": row['threat_name'],
                "severity": row['severity'],
                "status": row['status'],
                "detected_at": row['detected_at'],
                "raw_log": row['raw_log'],
                "source": row['source'],
                "log_type": row['log_type'],
                "parsed_data": json.loads(row['parsed_data']) if row['parsed_data'] else {}
            }
            if row['inc_id']:
                d["incident"] = {
                    "id": row['inc_id'],
                    "description": row['inc_desc'],
                    "resolution": row['inc_res'],
                    "assigned_to": row['inc_assign'],
                    "assignee_name": row['assignee_name']
                }
            else:
                d["incident"] = None
            results.append(d)
        return jsonify(results), 200
    finally:
        conn.close()

@alerts_bp.route('/<int:id>', methods=['PATCH'])
@jwt_required()
def update_alert(id):
    data = request.get_json(silent=True) or {}
    if 'assigned_to' in data:
        if data['assigned_to'] == '':
            data['assigned_to'] = None
        elif data['assigned_to'] is not None and (not isinstance(data['assigned_to'], int) or isinstance(data['assigned_to'], bool)):
            return jsonify({"message": "Assigned user must be a valid user ID or empty"}), 400
    if 'status' in data and (not isinstance(data['status'], str) or data['status'] not in STATUSES):
        return jsonify({"message": "Invalid alert status"}), 400
    if 'severity' in data and (not isinstance(data['severity'], str) or data['severity'] not in SEVERITIES):
        return jsonify({"message": "Invalid alert severity"}), 400
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        
        # Update alert
        if 'status' in data or 'severity' in data:
            updates = []
            params = []
            if 'status' in data:
                updates.append("status = ?")
                params.append(data['status'])
            if 'severity' in data:
                updates.append("severity = ?")
                params.append(data['severity'])
            
            if updates:
                params.append(id)
                cursor.execute(f"UPDATE alerts SET {', '.join(updates)} WHERE id = ?", params)
                if cursor.rowcount == 0:
                    return jsonify({"message": "Alert not found"}), 404
        else:
            cursor.execute("SELECT id FROM alerts WHERE id = ?", (id,))
            if not cursor.fetchone():
                return jsonify({"message": "Alert not found"}), 404
                
        # Update or create incident
        inc_fields = ['description', 'resolution', 'assigned_to']
        if any(f in data for f in inc_fields):
            cursor.execute("SELECT id FROM incidents WHERE alert_id = ?", (id,))
            inc = cursor.fetchone()
            
            if inc:
                # update
                updates = []
                params = []
                for f in inc_fields:
                    if f in data:
                        updates.append(f"{f} = ?")
                        params.append(data[f])
                if updates:
                    params.append(id)
                    cursor.execute(f"UPDATE incidents SET {', '.join(updates)} WHERE alert_id = ?", params)
            else:
                # create
                cursor.execute(
                    "INSERT INTO incidents (alert_id, description, resolution, assigned_to) VALUES (?, ?, ?, ?)",
                    (id, data.get('description'), data.get('resolution'), data.get('assigned_to'))
                )
        conn.commit()
        cursor.execute("SELECT id, event_id, threat_name, severity, status, detected_at FROM alerts WHERE id = ?", (id,))
        return jsonify({"message": "Alert updated successfully", "alert": dict(cursor.fetchone())}), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 400
    finally:
        conn.close()

@alerts_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_alert(id):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM alerts WHERE id = ?", (id,))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"message": "Alert not found"}), 404
        return jsonify({"message": "Alert deleted"}), 200
    finally:
        conn.close()
