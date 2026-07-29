from .base import BaseDetector

class SQLInjectionDetector(BaseDetector):
    rule_name = "SQL Injection"
    pattern = r"(?i)(?:UNION\s+(?:ALL\s+)?SELECT|SELECT\s+.*\s+FROM|OR\s+['\"]?\d+['\"]?\s*=\s*['\"]?\d+['\"]?|INSERT\s+INTO|UPDATE\s+.*SET|DELETE\s+FROM)"
    severity = "Critical"
