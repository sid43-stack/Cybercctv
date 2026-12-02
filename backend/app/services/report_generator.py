import os
import uuid
from xml.sax.saxutils import escape
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from app.config import Config
from app.models.database import get_db_connection

class ReportGenerator:
    def generate_report(self, alert_ids: list, summary: str = "") -> str:
        filename = f"report_{uuid.uuid4().hex[:8]}.pdf"
        filepath = os.path.join(Config.REPORT_FOLDER, filename)
        
        doc = SimpleDocTemplate(filepath, pagesize=letter)
        styles = getSampleStyleSheet()
        
        title_style = ParagraphStyle(
            'TitleStyle', parent=styles['Heading1'], textColor=colors.HexColor('#2563EB'), spaceAfter=14
        )
        heading_style = ParagraphStyle(
            'HeadingStyle', parent=styles['Heading2'], textColor=colors.HexColor('#1E293B'), spaceAfter=10
        )
        
        elements = []
        
        # Header
        elements.append(Paragraph("CyberCCTV SOC Report", title_style))
        elements.append(Paragraph(f"Generated At: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}", styles['Normal']))
        elements.append(Spacer(1, 20))
        
        # Executive Summary
        if summary:
            elements.append(Paragraph("Executive Summary", heading_style))
            elements.append(Paragraph(escape(summary).replace('\n', '<br/>'), styles['Normal']))
            elements.append(Spacer(1, 20))
            
        # Fetch Alerts
        alerts = []
        conn = get_db_connection()
        try:
            if alert_ids:
                placeholders = ','.join('?' for _ in alert_ids)
                cursor = conn.execute(f"SELECT * FROM alerts WHERE id IN ({placeholders})", alert_ids)
            else:
                cursor = conn.execute("SELECT * FROM alerts")
            alerts = cursor.fetchall()
        finally:
            conn.close()
            
        # Threats Distribution
        severity_counts = {'Critical': 0, 'High': 0, 'Medium': 0, 'Low': 0, 'Info': 0}
        for alert in alerts:
            sev = alert['severity']
            if sev in severity_counts:
                severity_counts[sev] += 1
                
        elements.append(Paragraph("Threat Distribution", heading_style))
        dist_data = [["Severity", "Count"]]
        for k, v in severity_counts.items():
            dist_data.append([k, str(v)])
            
        dist_table = Table(dist_data, colWidths=[100, 100])
        dist_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#2563EB')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('ALIGN', (0,0), (-1,-1), 'CENTER'),
            ('GRID', (0,0), (-1,-1), 1, colors.black)
        ]))
        elements.append(dist_table)
        elements.append(Spacer(1, 20))
        
        # Incident Table
        elements.append(Paragraph("Incident Details", heading_style))
        table_data = [["ID", "Threat", "Severity", "Status"]]
        for alert in alerts:
            table_data.append([str(alert['id']), alert['threat_name'], alert['severity'], alert['status']])
            
        inc_table = Table(table_data)
        inc_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
            ('TEXTCOLOR', (0,0), (-1,0), colors.white),
            ('GRID', (0,0), (-1,-1), 1, colors.black)
        ]))
        elements.append(inc_table)
        
        # Build PDF
        doc.build(elements)
        
        return filename
