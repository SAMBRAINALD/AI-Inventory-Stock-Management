# AI Inventory Stock Database Management — Inventory Management System

A full-stack, AI-assisted inventory & stock management system for grocery
stores, supermarkets, pharmacies, electronics shops, bakeries, hardware
stores, and mobile shops.

```
inventory-management-system/
├── backend/    FastAPI + SQLAlchemy + JWT auth (SQLite by default, Postgres-ready)
└── frontend/   React + TypeScript + Vite + Tailwind CSS
```

Both halves are already wired together and tested end-to-end (including CORS).

## Run it (2 terminals)

**1. Backend** — http://localhost:8000

```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

First run auto-seeds demo data (categories, suppliers, 24 products, a few
sales) and prints a demo login. Default: SQLite, zero extra setup.

**2. Frontend** — http://localhost:5173

```bash
cd frontend
npm install
cp .env.example .env      # already points to http://localhost:8000 with mock data OFF
npm run dev
```

Open http://localhost:5173 and log in with:

```
email: demo@stockwise.ai
password: demo1234
```

...or register a new shop account from the Register page (it hits the real
`/auth/register` endpoint).

## How they're connected

- `frontend/src/services/*.ts` — one file per domain (auth, products,
  suppliers, dashboard, AI, sales, categories). Each function calls the real
  FastAPI endpoint via `apiClient` (an Axios instance with the JWT attached
  automatically from `localStorage`).
- `frontend/.env` — `VITE_API_URL=http://localhost:8000` and
  `VITE_USE_MOCK_DATA=false` point the app at your running backend.
- Want to demo the UI without the backend running? Set
  `VITE_USE_MOCK_DATA=true` in `frontend/.env` — every service falls back to
  realistic in-memory mock data, no API calls made.
- CORS is open (`allow_origins=["*"]`) on the backend for local development.
  Restrict this in `backend/app/main.py` before deploying anywhere public.

## What was added to the original backend to support the frontend

The original backend export didn't yet have a few things the UI needed —
these were added so the two sides line up exactly:

- `shop_name` / `shop_type` fields on `User` + the register endpoint
- A `StockMovement` model + `POST /products/{id}/stock` and
  `GET /products/{id}/stock-history` endpoints (for the Stock Update and
  Product Detail pages)
- `category_name` / `supplier_name` computed fields on `ProductOut` (so the
  inventory table doesn't need a second lookup per row)
- `inventory_value` on `GET /dashboard/stats`, plus new
  `GET /dashboard/activity`, `/dashboard/sales-trend`,
  `/dashboard/category-distribution`, `/dashboard/top-selling` endpoints
- `POST /ai/ask` — rule-based Q&A over live inventory data for the AI
  Assistant page
- SQLite as the default database (was Postgres-only) so it runs with zero
  external setup; Postgres still works by setting `DATABASE_URL`
- `app/seed.py` — demo data seeding, run automatically on first startup

See `backend/README.md` and `frontend/README.md` for more detail on each half.

## Demo login

```
email: demo@stockwise.ai
password: demo1234
role: admin
shop: Priya General Store (grocery)
```


## Deploy on Render

This version includes a Render PostgreSQL fix: if Render gives a `postgres://` database URL, the backend automatically converts it to SQLAlchemy-compatible `postgresql://`.

Backend Render settings:

```text
Root Directory: backend
Build Command: pip install -r requirements.txt
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Frontend Render settings:

```text
Root Directory: frontend
Build Command: npm install && npm run build
Publish Directory: dist
```

See `RENDER_DEPLOYMENT.md` for the full step-by-step deployment guide.
