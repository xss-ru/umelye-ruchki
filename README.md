# Умелые ручки - Сайт мастерской

Сайт детской мастерской по изготовлению свечей, мыла и декоративных изделий.

## 🚀 Деплой на Render

1. Создайте новый **Web Service** на [render.com](https://render.com)
2. Подключите репозиторий GitHub
3. Настройки:
   - **Build Command:** (оставьте пустым)
   - **Start Command:** `python main.py`
   - **Environment:** Python 3
   - **Instance:** Free

4. Добавьте переменные окружения (опционально):
   - `ADMIN_EMAIL` - email для входа
   - `ADMIN_PASSWORD` - пароль для входа

## 🔐 Вход в админ-панель

- URL: `/admin.html`
- Email: `world@root.com`
- Пароль: `X-AI-Forwarding77342`

## 🛡️ Безопасность

- Хеширование паролей (PBKDF2-SHA256)
- Сессионные токены
- CSRF защита
- Rate limiting (5 попыток входа)
- Валидация данных

## 📁 Структура

```
├── main.py           # Сервер
├── web.html          # Главная страница
├── web.css           # Стили
├── web.js            # Скрипты
├── admin.html        # Админ-панель
├── admin.css         # Стили админки
├── admin.js          # Скрипты админки
├── catalog/
│   ├── web.html      # Каталог
│   ├── catalog.css   # Стили каталога
│   ├── catalog.js    # Скрипты каталога
│   └── products.json # Товары
├── requirements.txt  # Зависимости
└── Procfile          # Команда запуска
```

## 🌐 Локальный запуск

```bash
python main.py
```

Откроется: http://localhost:5000/web.html
