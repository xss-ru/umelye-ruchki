# -*- coding: utf-8 -*-
"""
Secure HTTP Server for "Умелые ручки" website
"""

from http.server import HTTPServer, SimpleHTTPRequestHandler
import webbrowser
import os
import json
import hashlib
import secrets
import time
import re
from datetime import datetime, timedelta

# =============================================================================
# КОНФИГУРАЦИЯ
# =============================================================================

ADMIN_EMAIL = 'world@root.com'
ADMIN_PASSWORD = 'X-AI-Forwarding77342'
SECRET_KEY = secrets.token_hex(32)

# Хранилища
sessions = {}
login_attempts = {}
csrf_tokens = {}

# =============================================================================
# ФУНКЦИИ БЕЗОПАСНОСТИ
# =============================================================================

def hash_password(password):
    return hashlib.pbkdf2_hmac(
        'sha256', password.encode('utf-8'),
        b'secure_salt_2026', 100000
    ).hex()

def verify_password(password, password_hash):
    return hash_password(password) == password_hash

def create_session(email):
    session_token = secrets.token_urlsafe(32)
    sessions[session_token] = {
        'email': email,
        'created_at': datetime.now(),
        'last_activity': datetime.now()
    }
    csrf_tokens[session_token] = secrets.token_urlsafe(32)
    return session_token

def validate_session(session_token):
    if session_token not in sessions:
        return False
    session = sessions[session_token]
    if datetime.now() - session['last_activity'] > timedelta(hours=2):
        delete_session(session_token)
        return False
    session['last_activity'] = datetime.now()
    return True

def delete_session(session_token):
    sessions.pop(session_token, None)
    csrf_tokens.pop(session_token, None)

def check_rate_limit(ip):
    now = time.time()
    if ip not in login_attempts:
        login_attempts[ip] = []
    login_attempts[ip] = [(ts, s) for ts, s in login_attempts[ip] if now - ts < 300]
    failed = sum(1 for ts, s in login_attempts[ip] if not s)
    return failed < 5

def record_login_attempt(ip, success):
    if ip not in login_attempts:
        login_attempts[ip] = []
    login_attempts[ip].append((time.time(), success))

# =============================================================================
# ОБРАБОТЧИК ЗАПРОСОВ
# =============================================================================

class SecureHandler(SimpleHTTPRequestHandler):
    
    def log_message(self, format, *args):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {self.client_address[0]} - {format % args}")
    
    def send_cors_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token')
        self.send_header('X-Content-Type-Options', 'nosniff')
    
    def get_session_token(self):
        auth = self.headers.get('Authorization', '')
        if auth.startswith('Bearer '):
            return auth[7:]
        return ''
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_cors_headers()
        self.end_headers()
    
    def do_GET(self):
        path = self.path.split('?')[0]
        
        # API: CSRF токен
        if path == '/api/csrf-token':
            session_token = self.get_session_token()
            if session_token and validate_session(session_token):
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'csrfToken': csrf_tokens.get(session_token, '')}).encode())
            else:
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Unauthorized'}).encode())
            return
        
        # Страница admin.html - отдаём файл, проверка в JS
        if path == '/admin.html':
            super().do_GET()
            return
        
        # Статические файлы
        if path in ['/', '/web.html', '/web.css', '/web.js', '/web.mp4',
                    '/admin.css', '/admin.js',
                    '/catalog/web.html', '/catalog/catalog.css', '/catalog/catalog.js',
                    '/catalog/products.json']:
            super().do_GET()
            return
        
        self.send_response(404)
        self.end_headers()
    
    def do_POST(self):
        path = self.path.split('?')[0]
        client_ip = self.client_address[0]
        
        # API: Вход
        if path == '/api/login':
            if not check_rate_limit(client_ip):
                self.send_response(429)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Too many attempts'}).encode())
                return
            
            try:
                length = int(self.headers.get('Content-Length', 0))
                data = json.loads(self.rfile.read(length).decode('utf-8'))
                email = data.get('email', '')
                password = data.get('password', '')
                
                if email == ADMIN_EMAIL and password == ADMIN_PASSWORD:
                    record_login_attempt(client_ip, True)
                    session_token = create_session(email)
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.send_cors_headers()
                    self.end_headers()
                    self.wfile.write(json.dumps({
                        'success': True,
                        'sessionToken': session_token,
                        'email': email
                    }).encode())
                else:
                    record_login_attempt(client_ip, False)
                    self.send_response(401)
                    self.send_header('Content-Type', 'application/json')
                    self.send_cors_headers()
                    self.end_headers()
                    self.wfile.write(json.dumps({'error': 'Invalid credentials'}).encode())
            except Exception as e:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e)}).encode())
            return
        
        # API: Выход
        if path == '/api/logout':
            session_token = self.get_session_token()
            if session_token:
                delete_session(session_token)
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({'success': True}).encode())
            return
        
        # API: Сохранение товаров
        if path == '/api/save-products':
            session_token = self.get_session_token()
            if not session_token or not validate_session(session_token):
                self.send_response(401)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Unauthorized'}).encode())
                return
            
            csrf = self.headers.get('X-CSRF-Token', '')
            if csrf_tokens.get(session_token) != csrf:
                self.send_response(403)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'error': 'Invalid CSRF'}).encode())
                return
            
            try:
                length = int(self.headers.get('Content-Length', 0))
                products = json.loads(self.rfile.read(length).decode('utf-8'))
                
                if not isinstance(products, list):
                    raise ValueError('Must be array')
                
                for p in products:
                    if not all(k in p for k in ['name', 'category', 'description', 'price']):
                        raise ValueError('Invalid product')
                    if not isinstance(p['price'], (int, float)) or p['price'] < 0:
                        raise ValueError('Invalid price')
                
                products_file = os.path.join(os.path.dirname(__file__), 'catalog', 'products.json')
                os.makedirs(os.path.dirname(products_file), exist_ok=True)
                
                with open(products_file, 'w', encoding='utf-8') as f:
                    json.dump(products, f, ensure_ascii=False, indent=2)
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'success': True}).encode())
            except Exception as e:
                self.send_response(400)
                self.send_header('Content-Type', 'application/json')
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(json.dumps({'error': str(e)}).encode())
            return
        
        self.send_response(404)
        self.end_headers()

# =============================================================================
# ЗАПУСК
# =============================================================================

if __name__ == '__main__':
    import sys
    
    # Render использует переменную окружения PORT
    port = int(os.environ.get('PORT', 5000))
    
    # В production не открываем браузер
    is_production = 'RENDER' in os.environ or 'PORT' in os.environ
    
    server = HTTPServer(('', port), SecureHandler)

    print('\n' + '='*60)
    print('🔒 СЕРВЕР ЗАПУЩЕН')
    print('='*60)
    print(f'📍 Порт: {port}')
    if not is_production:
        print(f'📍 Сайт: http://localhost:{port}/web.html')
        print(f'📦 Каталог: http://localhost:{port}/catalog/web.html')
        print(f'🔐 Админка: http://localhost:{port}/admin.html')
    print(f'\n📧 Email: {ADMIN_EMAIL}')
    print(f'🔑 Пароль: {ADMIN_PASSWORD}')
    print('='*60 + '\n')

    if not is_production:
        webbrowser.open(f'http://localhost:{port}/web.html')

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n⏹️ Остановлен')
        server.shutdown()
