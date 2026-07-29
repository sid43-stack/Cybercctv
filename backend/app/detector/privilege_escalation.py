from .base import BaseDetector

class PrivilegeEscalationDetector(BaseDetector):
    rule_name = "Privilege Escalation"
    pattern = r"(?i)(?:sudo:\s+\S+\s+:\s+TTY=.*COMMAND=.*|su:\s+auth\s+failure\s+for\s+root|su:\s+successful\s+change\s+to\s+root)"
    severity = "High"
