import re
import urllib.parse
from app.models.database import get_db_connection

from .ssh_brute_force import SSHBruteForceDetector
from .sql_injection import SQLInjectionDetector
from .directory_traversal import DirectoryTraversalDetector
from .port_scan import PortScanDetector
from .failed_login import FailedLoginDetector
from .suspicious_login import SuspiciousLoginDetector
from .privilege_escalation import PrivilegeEscalationDetector
from .log_tampering import LogTamperingDetector

class DetectionManager:
    def __init__(self):
        self.detectors = [
            SSHBruteForceDetector(),
            SQLInjectionDetector(),
            DirectoryTraversalDetector(),
            PortScanDetector(),
            FailedLoginDetector(),
            SuspiciousLoginDetector(),
            PrivilegeEscalationDetector(),
            LogTamperingDetector()
        ]
        
    def run_all(self, log_line: str) -> list[dict]:
        unquoted = urllib.parse.unquote(log_line)
        matches = []
        for detector in self.detectors:
            match = detector.detect(log_line) or detector.detect(unquoted)
            if match:
                matches.append(match)
                
        db_matches = self.run_with_db_rules(log_line)
        for db_match in db_matches:
            # Avoid duplicates if the db rule has the same name as a built-in
            if not any(m['threat_name'] == db_match['threat_name'] for m in matches):
                matches.append(db_match)
                
        return matches
        
    def run_with_db_rules(self, log_line: str) -> list[dict]:
        unquoted = urllib.parse.unquote(log_line)
        matches = []
        conn = get_db_connection()
        try:
            cursor = conn.cursor()
            cursor.execute("SELECT rule_name, pattern, severity FROM detection_rules WHERE enabled = 1")
            rules = cursor.fetchall()
            for rule in rules:
                try:
                    if re.search(rule['pattern'], log_line) or re.search(rule['pattern'], unquoted):
                        matches.append({
                            'threat_name': rule['rule_name'],
                            'severity': rule['severity'],
                            'matched': rule['rule_name']
                        })
                except re.error:
                    pass
        finally:
            conn.close()
            
        return matches
