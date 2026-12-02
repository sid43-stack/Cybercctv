import os
import secrets
from dotenv import load_dotenv

# Load .env file if it exists
load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'cybercctv-dev-secret-key-2026'
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'cybercctv-dev-jwt-secret-key-2026'
    DEMO_MODE = os.environ.get('DEMO_MODE', 'true').lower() == 'true'
    MAX_CONTENT_LENGTH = 10 * 1024 * 1024
    SMTP_HOST = os.environ.get('SMTP_HOST')
    SMTP_PORT = int(os.environ.get('SMTP_PORT', '587'))
    SMTP_USERNAME = os.environ.get('SMTP_USERNAME')
    SMTP_PASSWORD = os.environ.get('SMTP_PASSWORD')
    SMTP_FROM = os.environ.get('SMTP_FROM', SMTP_USERNAME or 'cybercctv@localhost')
    SMTP_USE_TLS = os.environ.get('SMTP_USE_TLS', 'true').lower() == 'true'
    
    # Database
    DATABASE = os.environ.get('DATABASE_PATH', os.path.join(BASE_DIR, 'database', 'cybercctv.db'))
    
    # Directories
    UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', os.path.join(BASE_DIR, 'uploads'))
    REPORT_FOLDER = os.environ.get('REPORT_FOLDER', os.path.join(BASE_DIR, 'reports'))

    # JWT Configs
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours
