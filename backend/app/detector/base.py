import re

class BaseDetector:
    rule_name: str
    pattern: str
    severity: str

    def detect(self, log_line: str) -> dict | None:
        if re.search(self.pattern, log_line):
            return {
                'threat_name': self.rule_name,
                'severity': self.severity,
                'matched': self.rule_name
            }
        return None
