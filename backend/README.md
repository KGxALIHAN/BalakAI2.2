# BalakAI Backend

Backend для MVP BalakAI на Django + Django REST Framework.

## Что уже есть

- REST API под дашборд, демографию, инфраструктуру, прогноз, рекомендации, карту, симуляцию, бюджет и новости
- модели домена под Region / School / Kindergarten / Recommendation / Forecast / SimulationResult / NewsItem
- демо-данные и расчетная логика в `api/services.py`
- SQLite по умолчанию и готовность к переключению на PostgreSQL через `.env`

## Запуск

```powershell
cd C:\Users\user\Documents\BalakAi2.2\backend
.venv\Scripts\python.exe manage.py migrate
.venv\Scripts\python.exe manage.py runserver
```

## Основные эндпоинты

- `GET /api/dashboard/summary`
- `GET /api/demography/regions`
- `GET /api/demography/age-groups`
- `GET /api/demography/birth-trends`
- `GET /api/infrastructure/schools`
- `GET /api/infrastructure/kindergartens`
- `GET /api/infrastructure/capacity-summary`
- `GET /api/forecast?period=current|1y|5y|10y`
- `GET /api/recommendations`
- `GET /api/map/critical-zones`
- `GET /api/map/objects`
- `GET /api/map/recommended-points`
- `POST /api/simulate`
- `GET /api/budget/summary`
- `GET /api/budget/by-region`
- `GET /api/news`
