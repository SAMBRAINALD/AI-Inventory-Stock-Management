# AI Inventory Stock Management System — Backend

A FastAPI backend for managing products, categories, suppliers, customers,
purchases, sales, stock movements, and dashboard/AI insights, with JWT auth
and role-based access control (`admin` / `employee`).

Pairs with the `frontend/` folder in this same project (React + TS + Vite).

## What's included

- **Auth**: register (with shop name/type), login, JWT tokens, roles
- **Products**: full CRUD, search (name/SKU/barcode), filters, pagination, computed stock status (`in_stock` / `low_stock` / `out_of_stock`)
- **Stock movements**: `POST /products/{id}/stock` (incoming/sold/damaged) and `GET /products/{id}/stock-history`
- **Categories, Suppliers, Customers**: CRUD
- **Purchases**: creating a purchase order automatically increases product stock
- **Sales**: creating a sale validates stock availability, decreases stock, and computes totals with discount % and GST %
- **Dashboard**: aggregate stats (totals, revenue, inventory value), recent activity feed, sales trend, category distribution, top-selling products, and rule-based low-stock/out-of-stock alerts with a suggested reorder quantity
- **AI Assistant** (`POST /ai/ask`): rule-based Q&A over live inventory data (low stock, restocking, top sellers, demand outlook) — swap in a real LLM call later, same endpoint shape
- **Auto-seed on first run**: populates demo categories, suppliers, products, and a demo login so there's data to look at immediately
- Auto-generated **Swagger docs** at `/docs`

## Quick start (local, no Docker)

Requires Python 3.11+. Uses **SQLite by default** — no database server to install.

```bash
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env              # defaults are fine for local dev

uvicorn app.main:app --reload
```

API will be live at `http://localhost:8000`, docs at `http://localhost:8000/docs`.
On first run it seeds demo data automatically — log in with:

```
email: demo@stockwise.ai
password: demo1234
```

## Quick start (Docker)

```bash
cp .env.example .env
docker-compose up --build
```

By default this still uses the SQLite file (mounted in the container). To use
Postgres instead, uncomment the Postgres service in `docker-compose.yml` and
set `DATABASE_URL` in `.env` to `postgresql://inventory_user:inventory_pass@db:5432/inventory_db`.

## Switching to PostgreSQL

Set in `.env`:
```
DATABASE_URL=postgresql://inventory_user:inventory_pass@localhost:5432/inventory_db
```
Tables are created automatically on first run via `Base.metadata.create_all`.
For anything beyond local development, switch to Alembic migrations.

## Trying it out via curl

```bash
# 1. Log in as the seeded demo user
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@stockwise.ai","password":"demo1234"}'

# 2. Use the returned access_token on everything else
curl http://localhost:8000/products/ -H "Authorization: Bearer <token>"
curl http://localhost:8000/dashboard/stats -H "Authorization: Bearer <token>"
curl -X POST http://localhost:8000/ai/ask -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" -d '{"question":"Which products are low in stock?"}'
```

## Project structure

```
backend/
├── app/
│   ├── main.py            # FastAPI app, router registration, CORS, startup seed
│   ├── config.py          # Settings (env vars) — SQLite by default
│   ├── database.py        # SQLAlchemy engine/session
│   ├── models.py          # ORM models (Users, Products, StockMovement, Sales, etc.)
│   ├── schemas.py         # Pydantic request/response schemas
│   ├── security.py        # Password hashing, JWT
│   ├── dependencies.py    # get_current_user, require_admin
│   ├── seed.py            # Demo data seeding (auto-run on first startup)
│   └── routers/
│       ├── auth.py
│       ├── categories.py
│       ├── suppliers.py
│       ├── customers.py
│       ├── products.py
│       ├── purchases.py
│       ├── sales.py
│       ├── dashboard.py
│       └── ai.py
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
└── .env.example
```

## Roadmap

- **AI forecasting**: swap the rule-based logic in `ai.py` / `dashboard.py`
  for a real demand forecasting model (Prophet or scikit-learn) trained on
  `SaleItem` history, or route `/ai/ask` to an LLM with DB context injected.
- **Operational features**: invoice PDF generation, server-side Excel/PDF
  report export, warehouses + stock transfer, email notifications, audit logs.

## Notes on security defaults

- Change `SECRET_KEY` before deploying anywhere reachable.
- `allow_origins=["*"]` in CORS is for local development only — restrict it
  to your frontend's actual origin in production.
- JWTs here are stateless (no server-side revocation). Add a Redis-backed
  blocklist if you need immediate logout/revocation.
