import re
import datetime

class LogParser:
    def parse_line(self, line: str, source: str = '') -> dict:
        log_type = self._detect_type(line)
        parsed_data = {}
        
        # Try to extract IP address from the log line to identify the threat source
        ip_match = re.search(r'\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b', line)
        extracted_source = ip_match.group(0) if ip_match else source
        
        if log_type == 'auth':
            parsed_data = self._parse_auth_log(line)
        elif log_type == 'web':
            parsed_data = self._parse_web_log(line)
        elif log_type == 'windows':
            parsed_data = self._parse_windows_log(line)
        else:
            parsed_data = self._parse_generic(line)
            
        if ip_match:
            parsed_data['ip'] = ip_match.group(0)
            
        return {
            'timestamp': datetime.datetime.utcnow().isoformat(),
            'source': extracted_source,
            'log_type': log_type,
            'raw_log': line,
            'parsed_data': parsed_data,
            'status': 'Processed'
        }

    def _detect_type(self, line: str) -> str:
        if re.search(r'Failed password|sshd|PAM|login', line, re.IGNORECASE):
            return 'auth'
        if re.search(r'HTTP/1\.[01]" \d{3} ', line):
            return 'web'
        if re.search(r'EventID|Windows|Security|System', line, re.IGNORECASE):
            return 'windows'
        return 'custom'

    def _parse_auth_log(self, line: str) -> dict:
        data = {'info': 'auth_log'}
        # Extract user if available
        user_match = re.search(r'(?:for invalid user |for |user\s+)(\S+)', line, re.IGNORECASE)
        if user_match:
            data['user'] = user_match.group(1).strip(',').strip()
        return data

    def _parse_web_log(self, line: str) -> dict:
        data = {'info': 'web_log'}
        # Match Common Log Format: "METHOD URL HTTP/1.x" STATUS BYTES
        web_match = re.search(r'"(GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)\s+(\S+)\s+HTTP/[0-9.]+"\s+(\d{3})\s+(\d+|-)', line)
        if web_match:
            data['method'] = web_match.group(1)
            data['url'] = web_match.group(2)
            data['status'] = web_match.group(3)
            data['bytes'] = web_match.group(4)
        return data

    def _parse_windows_log(self, line: str) -> dict:
        data = {'info': 'windows_log'}
        event_match = re.search(r'(?:EventID|Event\s*ID)[:\s=]+(\d+)', line, re.IGNORECASE)
        if event_match:
            data['event_id'] = event_match.group(1)
        return data

    def _parse_generic(self, line: str) -> dict:
        return {'info': 'generic_log'}
