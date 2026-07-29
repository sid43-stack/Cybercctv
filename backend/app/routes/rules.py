from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.models.database import get_db_connection

rules_bp = Blueprint('rules', __name__)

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
    data = request.json
    required = ['rule_name', 'pattern', 'severity']
    if not all(k in data for k in required):
        return jsonify({"message": "Missing required fields"}), 400
        
    enabled = data.get('enabled', True)
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO detection_rules (rule_name, pattern, severity, enabled) VALUES (?, ?, ?, ?)",
            (data['rule_name'], data['pattern'], data['severity'], enabled)
        )
        conn.commit()
        return jsonify({"message": "Rule created", "id": cursor.lastrowid}), 201
    except Exception as e:
        return jsonify({"message": str(e)}), 400
    finally:
        conn.close()

@rules_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_rule(id):
    data = request.json
    updates = []
    params = []
    
    for f in ['rule_name', 'pattern', 'severity', 'enabled']:
        if f in data:
            updates.append(f"{f} = ?")
            params.append(data[f])
            
    if not updates:
        return jsonify({"message": "No data to update"}), 400
        
    params.append(id)
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(f"UPDATE detection_rules SET {', '.join(updates)} WHERE id = ?", params)
        conn.commit()
        return jsonify({"message": "Rule updated"}), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 400
    finally:
        conn.close()

@rules_bp.route('/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_rule(id):
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM detection_rules WHERE id = ?", (id,))
        conn.commit()
        return jsonify({"message": "Rule deleted"}), 200
    finally:
        conn.close()
