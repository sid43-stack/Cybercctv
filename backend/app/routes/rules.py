import re
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.database import get_db_connection

rules_bp = Blueprint('rules', __name__)
SEVERITIES = {'Info', 'Low', 'Medium', 'High', 'Critical'}

def require_admin():
    conn = get_db_connection()
    try:
        row = conn.execute("SELECT role FROM users WHERE id = ?", (get_jwt_identity(),)).fetchone()
        return bool(row and row['role'] == 'Admin')
    finally:
        conn.close()

@rules_bp.route('', methods=['GET'])
@jwt_required()
def get_rules():
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM detection_rules ORDER BY id DESC")
        rows = cursor.fetchall()
        return jsonify([dict(row) for row in rows]), 200
    finally:
        conn.close()

@rules_bp.route('', methods=['POST'])
@jwt_required()
def create_rule():
    if not require_admin():
        return jsonify({"message": "Administrator access required"}), 403
    data = request.get_json(silent=True) or {}
    required = ['rule_name', 'pattern', 'severity']
    if not all(k in data for k in required):
        return jsonify({"message": "Missing required fields"}), 400
    if not isinstance(data.get('rule_name'), str) or not data['rule_name'].strip() or len(data['rule_name']) > 100 or not isinstance(data.get('pattern'), str) or len(data['pattern']) > 2000:
        return jsonify({"message": "Rule name and pattern must be valid text (maximum 100 and 2000 characters)"}), 400
    if not isinstance(data['severity'], str) or data['severity'] not in SEVERITIES:
        return jsonify({"message": "Invalid severity"}), 400
    try:
        re.compile(data['pattern'])
    except (re.error, TypeError) as exc:
        return jsonify({"message": f"Invalid Python regular expression: {exc}"}), 400
        
    enabled = data.get('enabled', True)
    if not isinstance(enabled, bool):
        return jsonify({"message": "Enabled must be true or false"}), 400
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO detection_rules (rule_name, pattern, severity, enabled) VALUES (?, ?, ?, ?)",
            (data['rule_name'], data['pattern'], data['severity'], enabled)
        )
        conn.commit()
        rule_id = cursor.lastrowid
        return jsonify({"id": rule_id, "rule_name": data['rule_name'], "pattern": data['pattern'], "severity": data['severity'], "enabled": bool(enabled)}), 201
    except Exception as e:
        return jsonify({"message": str(e)}), 400
    finally:
        conn.close()

@rules_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_rule(id):
    if not require_admin():
        return jsonify({"message": "Administrator access required"}), 403
    data = request.get_json(silent=True) or {}
    updates = []
    params = []
    
    for f in ['rule_name', 'pattern', 'severity', 'enabled']:
        if f in data:
            updates.append(f"{f} = ?")
            params.append(data[f])
            
    if not updates:
        return jsonify({"message": "No data to update"}), 400
    if 'severity' in data and (not isinstance(data['severity'], str) or data['severity'] not in SEVERITIES):
        return jsonify({"message": "Invalid severity"}), 400
    if 'rule_name' in data and (not isinstance(data['rule_name'], str) or not data['rule_name'].strip() or len(data['rule_name']) > 100):
        return jsonify({"message": "Rule name must be 1–100 characters"}), 400
    if 'enabled' in data and not isinstance(data['enabled'], bool):
        return jsonify({"message": "Enabled must be true or false"}), 400
    if 'pattern' in data:
        if not isinstance(data['pattern'], str) or len(data['pattern']) > 2000:
            return jsonify({"message": "Pattern must be text up to 2000 characters"}), 400
        try:
            re.compile(data['pattern'])
        except (re.error, TypeError) as exc:
            return jsonify({"message": f"Invalid Python regular expression: {exc}"}), 400
        
    params.append(id)
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(f"UPDATE detection_rules SET {', '.join(updates)} WHERE id = ?", params)
        if cursor.rowcount == 0:
            return jsonify({"message": "Rule not found"}), 404
        conn.commit()
        row = conn.execute("SELECT * FROM detection_rules WHERE id = ?", (id,)).fetchone()
        result = dict(row)
        result['enabled'] = bool(result['enabled'])
        return jsonify(result), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 400
    finally:
        conn.close()

@rules_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_rule(id):
    if not require_admin():
        return jsonify({"message": "Administrator access required"}), 403
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM detection_rules WHERE id = ?", (id,))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({"message": "Rule not found"}), 404
        return jsonify({"message": "Rule deleted"}), 200
    finally:
        conn.close()
