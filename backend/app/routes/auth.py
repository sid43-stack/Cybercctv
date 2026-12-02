import hashlib
import secrets
import re
import sqlite3
import smtplib
import ssl
from email.message import EmailMessage
from datetime import datetime, timedelta, timezone
from flask import Blueprint, current_app, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import bcrypt
from app.models.database import get_db_connection

auth_bp = Blueprint('auth', __name__)

def send_reset_email(email, token):
    message = EmailMessage()
    message['Subject'] = 'CyberCCTV password reset'
    message['From'] = current_app.config['SMTP_FROM']
    message['To'] = email
    message.set_content(f"Use this one-time password reset token within 20 minutes:\n\n{token}\n\nOpen the CyberCCTV password reset screen and enter this token.")
    with smtplib.SMTP(current_app.config['SMTP_HOST'], current_app.config['SMTP_PORT'], timeout=10) as server:
        server.ehlo()
        if current_app.config['SMTP_USE_TLS']:
            server.starttls(context=ssl.create_default_context())
            server.ehlo()
        if current_app.config['SMTP_USERNAME']:
            server.login(current_app.config['SMTP_USERNAME'], current_app.config['SMTP_PASSWORD'] or '')
        server.send_message(message)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json(silent=True) or {}
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    if not isinstance(name, str) or not isinstance(email, str) or not isinstance(password, str):
        return jsonify({"message": "Name, email, and password must be text"}), 400
    name, email = name.strip(), email.strip().lower()
    if len(name) > 100 or len(email) > 254 or len(password.encode('utf-8')) > 72 or len(password) < 8:
        return jsonify({"message": "Use a name under 100 characters, valid email, and password of 8–72 bytes"}), 400
    
    if not all([name, email, password]):
        return jsonify({"message": "Missing required fields"}), 400
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return jsonify({"message": "Enter a valid email address"}), 400
        
    hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("BEGIN IMMEDIATE")
        cursor.execute("SELECT COUNT(*) FROM users")
        role = 'Admin' if cursor.fetchone()[0] == 0 else 'User'
        cursor.execute("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", (name, email, hashed, role))
        conn.commit()
        user_id = cursor.lastrowid
        return jsonify({"message": "User registered", "user_id": user_id}), 201
    except sqlite3.IntegrityError:
        return jsonify({"message": "An account with this email already exists"}), 409
    finally:
        conn.close()

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    email = data.get('email')
    password = data.get('password')
    
    if not isinstance(email, str) or not isinstance(password, str) or not email or not password:
        return jsonify({"message": "Missing email or password"}), 400
        
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, password, role FROM users WHERE email = ?", (email.strip().lower(),))
        user = cursor.fetchone()
        
        if len(password.encode('utf-8')) <= 72 and user and bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
            access_token = create_access_token(identity=str(user['id']))
            return jsonify({
                "token": access_token,
                "user": {
                    "id": user['id'],
                    "name": user['name'],
                    "email": user['email'],
                    "role": user['role']
                }
            }), 200
        else:
            return jsonify({"message": "Invalid credentials"}), 401
    finally:
        conn.close()

@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    user_id = get_jwt_identity()
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, role, created_at FROM users WHERE id = ?", (user_id,))
        user = cursor.fetchone()
        if user:
            return jsonify(dict(user)), 200
        return jsonify({"message": "User not found"}), 404
    finally:
        conn.close()

@auth_bp.route('/password-reset/request', methods=['POST'])
def request_password_reset():
    data = request.get_json(silent=True) or {}
    email = data.get('email')
    if not isinstance(email, str) or not email.strip():
        return jsonify({"message": "Email is required"}), 400
    if not current_app.config['DEMO_MODE'] and not current_app.config['SMTP_HOST']:
        return jsonify({"message": "Password reset email is not configured"}), 503
    conn = get_db_connection()
    try:
        user = conn.execute("SELECT id FROM users WHERE email = ?", (email.strip().lower(),)).fetchone()
        response = {"message": "If the account exists, reset instructions are ready."}
        if user:
            token = secrets.token_urlsafe(32)
            token_hash = hashlib.sha256(token.encode()).hexdigest()
            expires = (datetime.now(timezone.utc) + timedelta(minutes=20)).isoformat()
            conn.execute("UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE user_id = ? AND used_at IS NULL", (user['id'],))
            conn.execute("INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)", (user['id'], token_hash, expires))
            conn.commit()
            if current_app.config['DEMO_MODE']:
                response['demo_reset_token'] = token
            else:
                try:
                    send_reset_email(email.strip().lower(), token)
                    response['message'] = "If the account exists, reset instructions have been sent."
                except (OSError, smtplib.SMTPException) as exc:
                    conn.execute("UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE token_hash = ?", (token_hash,))
                    conn.commit()
                    current_app.logger.exception("Password reset email delivery failed")
                    return jsonify({"message": "Reset email could not be sent. Check the email configuration and retry."}), 503
        return jsonify(response), 200
    finally:
        conn.close()

@auth_bp.route('/password-reset/confirm', methods=['POST'])
def confirm_password_reset():
    data = request.get_json(silent=True) or {}
    token, password = data.get('token'), data.get('password')
    if not isinstance(token, str) or not isinstance(password, str):
        return jsonify({"message": "Token and password are required"}), 400
    if len(password) < 8 or len(password.encode('utf-8')) > 72:
        return jsonify({"message": "Password must be 8–72 bytes"}), 400
    token_hash = hashlib.sha256(token.encode()).hexdigest()
    conn = get_db_connection()
    try:
        conn.execute("BEGIN IMMEDIATE")
        row = conn.execute("SELECT id, user_id FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?", (token_hash, datetime.now(timezone.utc).isoformat())).fetchone()
        if not row:
            return jsonify({"message": "Reset token is invalid or expired"}), 400
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        conn.execute("UPDATE users SET password = ? WHERE id = ?", (hashed, row['user_id']))
        conn.execute("UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = ?", (row['id'],))
        conn.commit()
        return jsonify({"message": "Password updated. You can now sign in."}), 200
    finally:
        conn.close()
