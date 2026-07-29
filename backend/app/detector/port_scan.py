from .base import BaseDetector

class PortScanDetector(BaseDetector):
    rule_name = "Port Scan"
    pattern = r"(?i)(?:nmap|masscan|zgrab|nikto|sqlmap|dirb|gobuster)"
    severity = "Medium"
