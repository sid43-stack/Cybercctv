from .base import BaseDetector

class SSHBruteForceDetector(BaseDetector):
    rule_name = "SSH Brute Force"
    pattern = r"(?i)Failed password for (?:invalid user )?(\S+) from (\S+) port \d+ ssh2"
    severity = "High"
