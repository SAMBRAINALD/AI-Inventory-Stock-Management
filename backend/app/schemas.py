from datetime import datetime, date
from typing import Optional, List

from pydantic import BaseModel, EmailStr, ConfigDict

from app.models import RoleEnum, PaymentStatusEnum, ProductStatusEnum, ShopTypeEnum, TransactionTypeEnum


# ---------- Auth / Users ----------
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: RoleEnum = RoleEnum.employee
    shop_name: Optional[str] = None
    shop_type: Optional[ShopTypeEnum] = None


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: EmailStr
    role: RoleEnum
    is_active: bool
    created_at: datetime
    shop_name: Optional[str] = None
    shop_type: Optional[ShopTypeEnum] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Category ----------
class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None


class CategoryOut(CategoryCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Supplier ----------
class SupplierCreate(BaseModel):
    name: str
    company: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    gst_number: Optional[str] = None


class SupplierOut(SupplierCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Customer ----------
class CustomerCreate(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None


class CustomerOut(CustomerCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Product ----------
class ProductCreate(BaseModel):
    name: str
    sku: str
    barcode: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    warehouse_id: Optional[int] = None
    brand: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    purchase_price: float = 0.0
    selling_price: float = 0.0
    quantity: int = 0
    minimum_stock: int = 5
    maximum_stock: int = 1000
    unit: str = "pcs"
    expiry_date: Optional[date] = None
    manufacturing_date: Optional[date] = None
    status: ProductStatusEnum = ProductStatusEnum.active


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    barcode: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    warehouse_id: Optional[int] = None
    brand: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    purchase_price: Optional[float] = None
    selling_price: Optional[float] = None
    quantity: Optional[int] = None
    minimum_stock: Optional[int] = None
    maximum_stock: Optional[int] = None
    unit: Optional[str] = None
    expiry_date: Optional[date] = None
    manufacturing_date: Optional[date] = None
    status: Optional[ProductStatusEnum] = None


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    sku: str
    barcode: Optional[str]
    category_id: Optional[int]
    category_name: Optional[str] = None
    supplier_id: Optional[int]
    supplier_name: Optional[str] = None
    warehouse_id: Optional[int]
    brand: Optional[str]
    description: Optional[str]
    image_url: Optional[str]
    purchase_price: float
    selling_price: float
    quantity: int
    minimum_stock: int
    maximum_stock: int
    unit: str
    expiry_date: Optional[date]
    manufacturing_date: Optional[date]
    status: ProductStatusEnum
    stock_status: str
    created_at: datetime


# ---------- Stock Movements ----------
class StockMovementCreate(BaseModel):
    type: TransactionTypeEnum
    quantity: int
    notes: Optional[str] = None


class StockMovementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    type: TransactionTypeEnum
    quantity: int
    notes: Optional[str] = None
    created_at: datetime
    created_by_name: str


# ---------- Purchases ----------
class PurchaseItemCreate(BaseModel):
    product_id: int
    quantity: int
    cost_price: float


class PurchaseCreate(BaseModel):
    supplier_id: int
    payment_status: PaymentStatusEnum = PaymentStatusEnum.unpaid
    items: List[PurchaseItemCreate]


class PurchaseItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    quantity: int
    cost_price: float


class PurchaseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    supplier_id: int
    total_amount: float
    payment_status: PaymentStatusEnum
    created_at: datetime
    items: List[PurchaseItemOut]


# ---------- Sales ----------
class SaleItemCreate(BaseModel):
    product_id: int
    quantity: int
    unit_price: float


class SaleCreate(BaseModel):
    customer_id: Optional[int] = None
    discount: float = 0.0
    gst_percent: float = 0.0
    items: List[SaleItemCreate]


class SaleItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    product_id: int
    quantity: int
    unit_price: float


class SaleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    customer_id: Optional[int]
    discount: float
    gst_percent: float
    total_amount: float
    created_at: datetime
    items: List[SaleItemOut]


# ---------- Dashboard ----------
class DashboardStats(BaseModel):
    total_products: int
    total_categories: int
    total_suppliers: int
    total_customers: int
    total_sales: int
    total_purchase_orders: int
    revenue: float
    low_stock_items: int
    out_of_stock_items: int
    todays_orders: int
    inventory_value: float
