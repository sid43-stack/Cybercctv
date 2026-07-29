from .base import BaseDetector

class LogTamperingDetector(BaseDetector):
    rule_name = "Log Tampering"
    pattern = r"(?i)(?:rm\s+.*(?:\.log|/var/log)|logrotate|service\s+rsyslog\s+stop|systemctl\s+stop\s+(?:rsyslog|sshd|auditd)|clear\s+logs|journalctl\s+--vacuum|history\s+-c)"
    severity = "Critical"
