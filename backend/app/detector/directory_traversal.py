from .base import BaseDetector

class DirectoryTraversalDetector(BaseDetector):
    rule_name = "Directory Traversal"
    pattern = r"(?i)(?:\.\./|\.\.\\|/etc/passwd|/windows/win\.ini|/boot\.ini)"
    severity = "High"
