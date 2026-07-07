from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user, require_admin

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("/", response_model=List[schemas.ProductOut])
def list_products(
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
    search: Optional[str] = Query(None, description="Search by name, SKU, or barcode"),
    category_id: Optional[int] = None,
    supplier_id: Optional[int] = None,
    status: Optional[models.ProductStatusEnum] = None,
    low_stock_only: bool = False,
    skip: int = 0,
    limit: int = 50,
):
    query = db.query(models.Product)

    if search:
        query = query.filter(
            or_(
                models.Product.name.ilike(f"%{search}%"),
                models.Product.sku.ilike(f"%{search}%"),
                models.Product.barcode.ilike(f"%{search}%"),
            )
        )
    if category_id:
        query = query.filter(models.Product.category_id == category_id)
    if supplier_id:
        query = query.filter(models.Product.supplier_id == supplier_id)
    if status:
        query = query.filter(models.Product.status == status)
    if low_stock_only:
        query = query.filter(models.Product.quantity <= models.Product.minimum_stock)

    return query.offset(skip).limit(limit).all()


@router.get("/{product_id}", response_model=schemas.ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("/", response_model=schemas.ProductOut, status_code=201)
def create_product(payload: schemas.ProductCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    existing = db.query(models.Product).filter(models.Product.sku == payload.sku).first()
    if existing:
        raise HTTPException(status_code=400, detail="SKU already exists")

    product = models.Product(**payload.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.put("/{product_id}", response_model=schemas.ProductOut)
def update_product(product_id: int, payload: schemas.ProductUpdate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: int, db: Session = Depends(get_db), _=Depends(require_admin)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()


@router.get("/{product_id}/stock-history", response_model=List[schemas.StockMovementOut])
def get_stock_history(product_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return (
        db.query(models.StockMovement)
        .filter(models.StockMovement.product_id == product_id)
        .order_by(models.StockMovement.created_at.desc())
        .all()
    )


@router.post("/{product_id}/stock", response_model=schemas.ProductOut)
def update_stock(
    product_id: int,
    payload: schemas.StockMovementCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if payload.type == models.TransactionTypeEnum.incoming:
        product.quantity += payload.quantity
    else:
        if payload.quantity > product.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Only {product.quantity} {product.unit} available for '{product.name}'",
            )
        product.quantity -= payload.quantity

    movement = models.StockMovement(
        product_id=product_id,
        type=payload.type,
        quantity=payload.quantity,
        notes=payload.notes,
        created_by=current_user.id,
    )
    db.add(movement)
    db.commit()
    db.refresh(product)
    return product
