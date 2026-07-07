# AI Inventory Stock Database Management — Inventory Management Frontend

A React + TypeScript frontend for an AI-powered inventory & stock management system, built for
grocery stores, supermarkets, pharmacies, electronics shops, bakeries, hardware stores, and mobile
shops.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- React Router v7
- Axios
- Recharts (dashboard charts)
- Lucide React (icons)

## Getting started

This frontend is paired with the FastAPI backend in `../backend`. Start that
first (see `../backend/README.md`), then:

```bash
npm install
cp .env.example .env    # already set to point at http://localhost:8000
npm run dev
```

Log in with the backend's seeded demo account (`demo@stockwise.ai` /
`demo1234`), or register a new shop account.

**Don't have the backend running?** Set `VITE_USE_MOCK_DATA=true` in `.env`
and reload — every page falls back to realistic in-memory mock data with no
network calls, so you can explore the UI standalone.

## Folder structure

```
src/
  components/
    ui/         Reusable primitives: Button, Input, Select, Table, Modal, Badge, Card, States, ConfirmDialog
    layout/     Sidebar, Navbar
    charts/     Recharts-based chart components
  pages/        One folder per feature area (auth, dashboard, inventory, suppliers, reports, ai)
  layouts/      AppLayout (sidebar+navbar shell) and AuthLayout (login/register shell)
  routes/       ProtectedRoute guard
  services/     API layer — one file per domain, each with mock + real API code paths
  context/      AuthContext, ToastContext
  types/        Shared TypeScript types, aligned with the FastAPI backend schemas
  data/         Mock data used until the backend is connected
  utils/        Formatting helpers
```

## Backend integration

Every function in `src/services/*.ts` has both a mock branch and a real
`apiClient` branch. It's wired to the real backend by default via `.env`:

```
VITE_API_URL=http://localhost:8000
VITE_USE_MOCK_DATA=false
```

`apiClient` (in `src/services/apiClient.ts`) attaches the
`Authorization: Bearer <token>` header from `localStorage` automatically and
clears the session on a 401 response. If your backend uses different route
paths, adjust them in the relevant `services/*.ts` file — no page/component
code needs to change either way.

## Pages

| Route | Description |
|---|---|
| `/login`, `/register` | Auth pages |
| `/` | Dashboard — KPI cards, sales trend, category breakdown, recent activity, low-stock alerts |
| `/inventory` | Product table with search/filter, add/edit/delete |
| `/inventory/new`, `/inventory/:id/edit` | Add / edit product form |
| `/inventory/:id` | Product detail — stock history, supplier info |
| `/suppliers` | Supplier table with add/edit/delete |
| `/stock-update` | Record incoming / sold / damaged stock transactions |
| `/reports` | Sales, stock, supplier, and movement reports with date filter + export buttons |
| `/ai-assistant` | Chat interface for inventory questions (rule-based mock; wire to your LLM backend via `src/services/aiService.ts`) |
