from .base import BaseDetector

class SuspiciousLoginDetector(BaseDetector):
    rule_name = "Suspicious Login"
    pattern = r"(?i)(?:Accepted publickey for root|Accepted password for root from (?!127\.0\.0\.1|192\.168\.|10\.)\S+|suspicious login)"
    severity = "High"
