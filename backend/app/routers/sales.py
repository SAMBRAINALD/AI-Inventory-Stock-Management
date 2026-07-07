from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user

router = APIRouter(prefix="/sales", tags=["Sales"])


@router.get("/", response_model=List[schemas.SaleOut])
def list_sales(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return db.query(models.Sale).all()


@router.get("/{sale_id}", response_model=schemas.SaleOut)
def get_sale(sale_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    sale = db.query(models.Sale).filter(models.Sale.id == sale_id).first()
    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")
    return sale


@router.post("/", response_model=schemas.SaleOut, status_code=201)
def create_sale(
    payload: schemas.SaleCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if payload.customer_id:
        customer = db.query(models.Customer).filter(models.Customer.id == payload.customer_id).first()
        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")

    # Validate stock availability before committing any changes
    products_cache = {}
    subtotal = 0.0
    for item in payload.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if product.quantity < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for '{product.name}' (available: {product.quantity})",
            )
        products_cache[item.product_id] = product
        subtotal += item.quantity * item.unit_price

    discount_amount = subtotal * (payload.discount / 100) if payload.discount else 0.0
    taxable_amount = subtotal - discount_amount
    gst_amount = taxable_amount * (payload.gst_percent / 100) if payload.gst_percent else 0.0
    total_amount = taxable_amount + gst_amount

    sale = models.Sale(
        customer_id=payload.customer_id,
        discount=payload.discount,
        gst_percent=payload.gst_percent,
        total_amount=round(total_amount, 2),
        created_by=current_user.id,
    )
    db.add(sale)
    db.flush()

    for item in payload.items:
        sale_item = models.SaleItem(
            sale_id=sale.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_price=item.unit_price,
        )
        db.add(sale_item)
        products_cache[item.product_id].quantity -= item.quantity

    db.commit()
    db.refresh(sale)
    return sale
