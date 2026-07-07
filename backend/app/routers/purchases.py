from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user

router = APIRouter(prefix="/purchases", tags=["Purchases"])


@router.get("/", response_model=List[schemas.PurchaseOut])
def list_purchases(db: Session = Depends(get_db), _=Depends(get_current_user)):
    return db.query(models.Purchase).all()


@router.get("/{purchase_id}", response_model=schemas.PurchaseOut)
def get_purchase(purchase_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    purchase = db.query(models.Purchase).filter(models.Purchase.id == purchase_id).first()
    if not purchase:
        raise HTTPException(status_code=404, detail="Purchase not found")
    return purchase


@router.post("/", response_model=schemas.PurchaseOut, status_code=201)
def create_purchase(
    payload: schemas.PurchaseCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    supplier = db.query(models.Supplier).filter(models.Supplier.id == payload.supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")

    total_amount = 0.0
    purchase = models.Purchase(
        supplier_id=payload.supplier_id,
        payment_status=payload.payment_status,
        created_by=current_user.id,
    )
    db.add(purchase)
    db.flush()  # get purchase.id before committing

    for item in payload.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")

        line_total = item.quantity * item.cost_price
        total_amount += line_total

        purchase_item = models.PurchaseItem(
            purchase_id=purchase.id,
            product_id=item.product_id,
            quantity=item.quantity,
            cost_price=item.cost_price,
        )
        db.add(purchase_item)

        # Incoming stock increases quantity on hand
        product.quantity += item.quantity

    purchase.total_amount = total_amount
    db.commit()
    db.refresh(purchase)
    return purchase
