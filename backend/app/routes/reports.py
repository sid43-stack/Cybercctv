import os
import datetime
from flask import Blueprint, request, jsonify, send_from_directory, url_for
from flask_jwt_extended import jwt_required
from app.config import Config
from app.services.report_generator import ReportGenerator

reports_bp = Blueprint('reports', __name__)
generator = ReportGenerator()

@reports_bp.route('/generate', methods=['POST'])
@jwt_required()
def generate():
    data = request.json or {}
    alert_ids = data.get('alert_ids', [])
    summary = data.get('summary', '')
    
    try:
        filename = generator.generate_report(alert_ids, summary)
        report_url = url_for('reports.download_report', filename=filename, _external=True)
        return jsonify({
            "message": "Report generated",
            "report_url": report_url
        }), 201
    except Exception as e:
        return jsonify({"message": str(e)}), 500

@reports_bp.route('', methods=['GET'])
@jwt_required()
def list_reports():
    try:
        files = []
        if os.path.exists(Config.REPORT_FOLDER):
            for f in os.listdir(Config.REPORT_FOLDER):
                if f.endswith('.pdf'):
                    filepath = os.path.join(Config.REPORT_FOLDER, f)
                    stat = os.stat(filepath)
                    files.append({
                        "filename": f,
                        "size_bytes": stat.st_size,
                        "created_at": datetime.datetime.fromtimestamp(stat.st_ctime).isoformat(),
                        "download_url": url_for('reports.download_report', filename=f, _external=True)
                    })
        return jsonify(files), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 500

@reports_bp.route('/<filename>', methods=['GET'])
@jwt_required()
def download_report(filename):
    return send_from_directory(Config.REPORT_FOLDER, filename)
