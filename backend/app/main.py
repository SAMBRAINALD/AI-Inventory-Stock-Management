from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, categories, suppliers, customers, products, purchases, sales, dashboard, ai
from app import seed

# Creates tables if they don't exist. For production, use Alembic migrations instead.
Base.metadata.create_all(bind=engine)

# Populates demo data on first run only (no-op if the database already has products).
seed.run()

app = FastAPI(
    title="AI Inventory Stock Management System",
    description="REST API for managing products, inventory, suppliers, sales, and purchase orders.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # restrict this to your frontend's origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(suppliers.router)
app.include_router(customers.router)
app.include_router(products.router)
app.include_router(purchases.router)
app.include_router(sales.router)
app.include_router(dashboard.router)
app.include_router(ai.router)


@app.get("/", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "inventory-backend"}
