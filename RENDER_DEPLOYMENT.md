# Render Deployment Guide

This project is Render-ready. The backend uses SQLite locally by default, and PostgreSQL in production when you set `DATABASE_URL`.

## 1. Backend Web Service

Create **New → Web Service** and select this GitHub repository.

Use these settings:

```text
Name: ai-inventory-backend
Language: Python 3
Branch: main
Root Directory: backend
Build Command: pip install -r requirements.txt
Start Command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
Plan: Free
```

## 2. Backend Environment Variables

Add these in **Backend Service → Environment**:

```text
DATABASE_URL=<your Render PostgreSQL Internal Database URL>
SECRET_KEY=<click Generate or paste a long random string>
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
ENVIRONMENT=production
ANTHROPIC_API_KEY=
```

Note: If Render gives a URL starting with `postgres://`, this project now automatically converts it to `postgresql://` for SQLAlchemy.

## 3. PostgreSQL Database

Create **New → PostgreSQL** on Render. After it is created, copy the **Internal Database URL** and paste it as the backend `DATABASE_URL`.

## 4. Frontend Static Site

Create **New → Static Site** and select the same GitHub repository.

Use these settings:

```text
Name: ai-inventory-frontend
Branch: main
Root Directory: frontend
Build Command: npm install && npm run build
Publish Directory: dist
```

Frontend environment variable:

```text
VITE_API_URL=https://your-backend-service-name.onrender.com
VITE_USE_MOCK_DATA=false
```

Replace `https://your-backend-service-name.onrender.com` with your deployed backend URL.

## 5. Demo Login

```text
Email: demo@stockwise.ai
Password: demo1234
```
