# BalakAI

BalakAI - MVP веб-платформы для поддержки решений по образовательной инфраструктуре: где возникает перегруз, что нужно строить и какой бюджет потребуется.

## Что готово

- frontend на `React + Vite + TypeScript`
- backend на `Django + DRF`
- интерактивная карта, рекомендации и симуляция
- готовая Docker-сборка для деплоя

## Локальный запуск без Docker

### Frontend

```powershell
cd C:\Users\user\Documents\BalakAi2.2\front
npm.cmd install
npm.cmd run dev
```

### Backend

```powershell
cd C:\Users\user\Documents\BalakAi2.2\backend
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py runserver
```

По умолчанию фронт будет доступен на `http://127.0.0.1:5173`, API на `http://127.0.0.1:8000/api`.

## Деплой через Docker Compose

1. Скопируйте шаблон переменных окружения:

```powershell
Copy-Item .env.example .env
```

2. При необходимости замените секреты, хосты и порты в `.env`.

3. Поднимите сервисы:

```powershell
docker compose up -d --build
```

После запуска:

- frontend: `http://localhost`
- backend API: `http://localhost:8000/api`
- health-check: `http://localhost:8000/api/health`

Если порт `80` занят, поменяйте `FRONTEND_PORT` в `.env`, например на `8080`.

## Что использует деплой

- `frontend`: сборка Vite + `nginx`
- `backend`: `gunicorn` + `whitenoise`
- `database`: `postgres:16-alpine`
- проксирование `/api`, `/admin`, `/static` через nginx

## Полезные команды

```powershell
docker compose logs -f
docker compose down
docker compose ps
```

## Переменные окружения

Основные переменные лежат в:

- `C:\Users\user\Documents\BalakAi2.2\.env.example`
- `C:\Users\user\Documents\BalakAi2.2\backend\.env.example`
- `C:\Users\user\Documents\BalakAi2.2\front\.env.example`

Для production обязательно замените:

- `DJANGO_SECRET_KEY`
- `DJANGO_ALLOWED_HOSTS`
- `DJANGO_CSRF_TRUSTED_ORIGINS`
- `POSTGRES_PASSWORD`
