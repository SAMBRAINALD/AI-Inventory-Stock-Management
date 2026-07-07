#!/usr/bin/env bash
# Quick check: is the FastAPI backend actually running and reachable?
# Usage: ./check-backend.sh

URL="http://localhost:8000"

if curl -s -o /dev/null -w "" --max-time 3 "$URL"; then
  echo "✅ Backend is UP and reachable at $URL"
else
  echo "❌ Backend is NOT reachable at $URL"
  echo ""
  echo "Fix: open a terminal in the backend/ folder and run:"
  echo "    cd backend"
  echo "    uvicorn app.main:app --reload"
  echo ""
  echo "Then keep that terminal open and try the frontend again."
fi
