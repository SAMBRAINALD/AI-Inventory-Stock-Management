// ---------- Enums (mirrors backend app/models.py) ----------
export type Role = "admin" | "employee";
export type PaymentStatus = "paid" | "partial" | "unpaid";
export type ProductStatus = "active" | "inactive" | "discontinued";
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";
export type TransactionType = "incoming" | "sold" | "damaged";
export type ShopType =
  | "grocery"
  | "vegetable"
  | "supermarket"
  | "pharmacy"
  | "electronics"
  | "bakery"
  | "hardware"
  | "mobile";

// ---------- Auth ----------
export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  shop_name?: string;
  shop_type?: ShopType;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  shop_name: string;
  shop_type: ShopType;
  role: Role;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// ---------- Category ----------
export interface Category {
  id: number;
  name: string;
  description?: string | null;
  created_at: string;
}

// ---------- Supplier ----------
export interface Supplier {
  id: number;
  name: string;
  company?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  gst_number?: string | null;
  products_supplied?: number;
  created_at: string;
}

// ---------- Product ----------
export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode?: string | null;
  category_id: number | null;
  category_name?: string;
  supplier_id: number | null;
  supplier_name?: string;
  warehouse_id?: number | null;
  brand?: string | null;
  description?: string | null;
  image_url?: string | null;
  purchase_price: number;
  selling_price: number;
  quantity: number;
  minimum_stock: number;
  maximum_stock: number;
  unit: string;
  expiry_date?: string | null;
  manufacturing_date?: string | null;
  status: ProductStatus;
  stock_status: StockStatus;
  created_at: string;
}

export interface ProductFormValues {
  name: string;
  sku: string;
  barcode?: string | null;
  category_id: number | null;
  supplier_id: number | null;
  brand?: string | null;
  description?: string | null;
  image_url?: string | null;
  selling_price: number;
  purchase_price: number;
  quantity: number;
  minimum_stock: number;
  maximum_stock?: number;
  unit: string;
  expiry_date?: string | null;
  manufacturing_date?: string | null;
  status: ProductStatus;
}

// ---------- Stock history ----------
export interface StockMovement {
  id: number;
  product_id: number;
  type: TransactionType;
  quantity: number;
  notes?: string;
  created_at: string;
  created_by_name: string;
}

// ---------- Purchases / Sales ----------
export interface PurchaseItem {
  id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  cost_price: number;
}

export interface Purchase {
  id: number;
  supplier_id: number;
  supplier_name?: string;
  total_amount: number;
  payment_status: PaymentStatus;
  created_at: string;
  items: PurchaseItem[];
}

export interface SaleItem {
  id: number;
  product_id: number;
  product_name?: string;
  quantity: number;
  unit_price: number;
}

export interface Sale {
  id: number;
  customer_id?: number | null;
  discount: number;
  gst_percent: number;
  total_amount: number;
  created_at: string;
  items: SaleItem[];
}

// ---------- Dashboard ----------
export interface DashboardStats {
  total_products: number;
  total_categories: number;
  total_suppliers: number;
  total_customers: number;
  total_sales: number;
  total_purchase_orders: number;
  revenue: number;
  low_stock_items: number;
  out_of_stock_items: number;
  todays_orders: number;
  inventory_value: number;
}

export interface ActivityItem {
  id: number;
  product_name: string;
  type: TransactionType;
  quantity: number;
  timestamp: string;
}

// ---------- AI Assistant ----------
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

// ---------- Generic UI ----------
export interface SelectOption {
  label: string;
  value: string;
}

export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}
