import os
from dotenv import load_dotenv

# Load .env file if it exists
load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'cybercctv-default-super-secret-key')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt-cybercctv-secret-secure-key')
    
    # Database
    DATABASE = os.environ.get('DATABASE_PATH', os.path.join(BASE_DIR, 'database', 'cybercctv.db'))
    
    # Directories
    UPLOAD_FOLDER = os.environ.get('UPLOAD_FOLDER', os.path.join(BASE_DIR, 'uploads'))
    REPORT_FOLDER = os.environ.get('REPORT_FOLDER', os.path.join(BASE_DIR, 'reports'))

    # JWT Configs
    JWT_ACCESS_TOKEN_EXPIRES = 86400  # 24 hours
