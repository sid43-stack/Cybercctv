import os
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from app.config import Config
from app.models.database import init_db

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Configure CORS
    allowed_origins = os.environ.get(
        'CORS_ORIGINS',
        'http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:5174,http://localhost:5174',
    ).split(',')
    origins = [origin.strip() for origin in allowed_origins if origin.strip()]
    # Vite automatically selects the next port when 5173 is already occupied.
    # In demo mode, permit only localhost/127.0.0.1 origins on that alternate port.
    if app.config['DEMO_MODE']:
        origins.append(r'^https?://(localhost|127\.0\.0\.1):\d+$')
    CORS(app, resources={r"/api/*": {"origins": origins}})
    
    # Configure JWT
    jwt = JWTManager(app)
    
    # Initialize Database
    init_db()
    
    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.logs import logs_bp
    from app.routes.alerts import alerts_bp
    from app.routes.reports import reports_bp
    from app.routes.rules import rules_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(logs_bp, url_prefix='/api/logs')
    app.register_blueprint(alerts_bp, url_prefix='/api/alerts')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')
    app.register_blueprint(rules_bp, url_prefix='/api/rules')
    
    return app
