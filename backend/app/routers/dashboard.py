from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db), _=Depends(get_current_user)):
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

    total_products = db.query(func.count(models.Product.id)).scalar() or 0
    total_categories = db.query(func.count(models.Category.id)).scalar() or 0
    total_suppliers = db.query(func.count(models.Supplier.id)).scalar() or 0
    total_customers = db.query(func.count(models.Customer.id)).scalar() or 0
    total_sales = db.query(func.count(models.Sale.id)).scalar() or 0
    total_purchase_orders = db.query(func.count(models.Purchase.id)).scalar() or 0
    revenue = db.query(func.coalesce(func.sum(models.Sale.total_amount), 0.0)).scalar() or 0.0
    inventory_value = (
        db.query(func.coalesce(func.sum(models.Product.purchase_price * models.Product.quantity), 0.0)).scalar()
        or 0.0
    )

    low_stock_items = (
        db.query(func.count(models.Product.id))
        .filter(models.Product.quantity > 0, models.Product.quantity <= models.Product.minimum_stock)
        .scalar()
        or 0
    )
    out_of_stock_items = (
        db.query(func.count(models.Product.id)).filter(models.Product.quantity <= 0).scalar() or 0
    )
    todays_orders = (
        db.query(func.count(models.Sale.id)).filter(models.Sale.created_at >= today_start).scalar() or 0
    )

    return schemas.DashboardStats(
        total_products=total_products,
        total_categories=total_categories,
        total_suppliers=total_suppliers,
        total_customers=total_customers,
        total_sales=total_sales,
        total_purchase_orders=total_purchase_orders,
        revenue=revenue,
        low_stock_items=low_stock_items,
        out_of_stock_items=out_of_stock_items,
        todays_orders=todays_orders,
        inventory_value=inventory_value,
    )


@router.get("/activity")
def get_recent_activity(db: Session = Depends(get_db), _=Depends(get_current_user), limit: int = 10):
    """Recent stock movements (incoming/sold/damaged), most recent first."""
    movements = (
        db.query(models.StockMovement)
        .order_by(models.StockMovement.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": m.id,
            "product_name": m.product.name if m.product else "Unknown product",
            "type": m.type.value,
            "quantity": m.quantity,
            "timestamp": m.created_at.isoformat(),
        }
        for m in movements
    ]


@router.get("/sales-trend")
def get_sales_trend(db: Session = Depends(get_db), _=Depends(get_current_user), days: int = 7):
    """Total sales revenue per day for the last N days."""
    start = (datetime.utcnow() - timedelta(days=days - 1)).replace(hour=0, minute=0, second=0, microsecond=0)
    sales = db.query(models.Sale).filter(models.Sale.created_at >= start).all()

    buckets: dict[str, float] = {}
    for i in range(days):
        day = (start + timedelta(days=i)).strftime("%a")
        buckets[day] = 0.0
    for sale in sales:
        day = sale.created_at.strftime("%a")
        buckets[day] = buckets.get(day, 0.0) + sale.total_amount

    return [{"day": day, "sales": round(total, 2)} for day, total in buckets.items()]


@router.get("/category-distribution")
def get_category_distribution(db: Session = Depends(get_db), _=Depends(get_current_user)):
    """Number of products per category, for the dashboard donut chart."""
    rows = (
        db.query(models.Category.name, func.count(models.Product.id))
        .outerjoin(models.Product, models.Product.category_id == models.Category.id)
        .group_by(models.Category.id)
        .all()
    )
    return [{"name": name, "value": count} for name, count in rows]


@router.get("/top-selling")
def get_top_selling(db: Session = Depends(get_db), _=Depends(get_current_user), limit: int = 5):
    """Top-selling products by total units sold."""
    rows = (
        db.query(models.Product.name, func.coalesce(func.sum(models.SaleItem.quantity), 0).label("units"))
        .join(models.SaleItem, models.SaleItem.product_id == models.Product.id)
        .group_by(models.Product.id)
        .order_by(func.sum(models.SaleItem.quantity).desc())
        .limit(limit)
        .all()
    )
    return [{"name": name, "unitsSold": int(units)} for name, units in rows]


@router.get("/stock-alerts")
def get_stock_alerts(db: Session = Depends(get_db), _=Depends(get_current_user)):
    """Rule-based stock alerts. Replace/extend with the ML forecasting
    module (Prophet/scikit-learn) in phase 2 for predictive reorder suggestions."""
    products = db.query(models.Product).all()
    alerts = []
    for p in products:
        if p.quantity <= 0:
            alerts.append({"product_id": p.id, "name": p.name, "sku": p.sku, "type": "out_of_stock", "quantity": p.quantity})
        elif p.quantity <= p.minimum_stock:
            suggested_reorder = max(p.maximum_stock - p.quantity, p.minimum_stock)
            alerts.append({
                "product_id": p.id,
                "name": p.name,
                "sku": p.sku,
                "type": "low_stock",
                "quantity": p.quantity,
                "minimum_stock": p.minimum_stock,
                "suggested_reorder_quantity": suggested_reorder,
            })
    return {"count": len(alerts), "alerts": alerts}
