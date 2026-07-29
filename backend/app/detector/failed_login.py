from .base import BaseDetector

class FailedLoginDetector(BaseDetector):
    rule_name = "Failed Login"
    pattern = r"(?i)(?:failed login|login failed|authentication failure|invalid password|unauthorized access|failed password)"
    severity = "Medium"
