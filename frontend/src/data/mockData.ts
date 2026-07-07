import type {
  Product,
  Supplier,
  Category,
  DashboardStats,
  ActivityItem,
  StockMovement,
  Sale,
} from "../types";

export const mockCategories: Category[] = [
  { id: 1, name: "Grains & Staples", created_at: "2026-01-05" },
  { id: 2, name: "Vegetables", created_at: "2026-01-05" },
  { id: 3, name: "Dairy", created_at: "2026-01-05" },
  { id: 4, name: "Medicines", created_at: "2026-01-05" },
  { id: 5, name: "Electronics", created_at: "2026-01-05" },
  { id: 6, name: "Bakery", created_at: "2026-01-05" },
  { id: 7, name: "Hardware Tools", created_at: "2026-01-05" },
  { id: 8, name: "Mobile Accessories", created_at: "2026-01-05" },
  { id: 9, name: "Beverages", created_at: "2026-01-05" },
];

export const mockSuppliers: Supplier[] = [
  {
    id: 1,
    name: "Ramesh Traders",
    company: "Ramesh Wholesale Pvt Ltd",
    phone: "+91 98765 43210",
    email: "ramesh.traders@example.com",
    address: "12 Market Road, Ambattur, Chennai",
    gst_number: "33AACCR1234F1Z5",
    products_supplied: 18,
    created_at: "2026-01-10",
  },
  {
    id: 2,
    name: "GreenLeaf Farms",
    company: "GreenLeaf Agro Supplies",
    phone: "+91 90000 11223",
    email: "orders@greenleaf.example.com",
    address: "Koyambedu Wholesale Market, Chennai",
    gst_number: "33AAACG5678E1Z2",
    products_supplied: 12,
    created_at: "2026-01-12",
  },
  {
    id: 3,
    name: "MediCare Distributors",
    company: "MediCare Pharma Distribution",
    phone: "+91 98111 22334",
    email: "supply@medicare.example.com",
    address: "Anna Nagar, Chennai",
    gst_number: "33AAECM4321D1Z9",
    products_supplied: 24,
    created_at: "2026-01-15",
  },
  {
    id: 4,
    name: "TechHub Electronics",
    company: "TechHub Distribution",
    phone: "+91 99887 76655",
    email: "sales@techhub.example.com",
    address: "Ritchie Street, Chennai",
    gst_number: "33AADCT8765C1Z3",
    products_supplied: 30,
    created_at: "2026-01-18",
  },
  {
    id: 5,
    name: "Golden Crust Bakers Supply",
    company: "Golden Crust Ingredients",
    phone: "+91 97654 32109",
    email: "hello@goldencrust.example.com",
    address: "Perambur High Road, Chennai",
    gst_number: "33AAFCG3456B1Z8",
    products_supplied: 15,
    created_at: "2026-01-20",
  },
  {
    id: 6,
    name: "BuildRight Hardware Co.",
    company: "BuildRight Industrial Supplies",
    phone: "+91 96543 21098",
    email: "contact@buildright.example.com",
    address: "Erukkancheri, Chennai",
    gst_number: "33AAGCB2345A1Z6",
    products_supplied: 21,
    created_at: "2026-01-22",
  },
];

const supplierName = (id: number) =>
  mockSuppliers.find((s) => s.id === id)?.name ?? "Unknown Supplier";
const categoryName = (id: number) =>
  mockCategories.find((c) => c.id === id)?.name ?? "Uncategorized";

const stockStatusOf = (qty: number, min: number): Product["stock_status"] =>
  qty <= 0 ? "out_of_stock" : qty <= min ? "low_stock" : "in_stock";

interface RawProduct {
  id: number;
  name: string;
  sku: string;
  category_id: number;
  supplier_id: number;
  purchase_price: number;
  selling_price: number;
  quantity: number;
  minimum_stock: number;
  unit: string;
  brand?: string;
}

const rawProducts: RawProduct[] = [
  { id: 1, name: "Basmati Rice 5kg", sku: "GRN-0001", category_id: 1, supplier_id: 1, purchase_price: 320, selling_price: 420, quantity: 84, minimum_stock: 20, unit: "bag" },
  { id: 2, name: "Toor Dal 1kg", sku: "GRN-0002", category_id: 1, supplier_id: 1, purchase_price: 95, selling_price: 130, quantity: 12, minimum_stock: 15, unit: "pkt" },
  { id: 3, name: "Sunflower Oil 1L", sku: "GRN-0003", category_id: 1, supplier_id: 1, purchase_price: 118, selling_price: 155, quantity: 0, minimum_stock: 10, unit: "bottle" },
  { id: 4, name: "Fresh Tomato", sku: "VEG-0001", category_id: 2, supplier_id: 2, purchase_price: 18, selling_price: 30, quantity: 45, minimum_stock: 10, unit: "kg" },
  { id: 5, name: "Onion", sku: "VEG-0002", category_id: 2, supplier_id: 2, purchase_price: 22, selling_price: 34, quantity: 6, minimum_stock: 10, unit: "kg" },
  { id: 6, name: "Potato", sku: "VEG-0003", category_id: 2, supplier_id: 2, purchase_price: 15, selling_price: 24, quantity: 60, minimum_stock: 15, unit: "kg" },
  { id: 7, name: "Toned Milk 500ml", sku: "DRY-0001", category_id: 3, supplier_id: 1, purchase_price: 22, selling_price: 27, quantity: 90, minimum_stock: 30, unit: "packet" },
  { id: 8, name: "Paneer 200g", sku: "DRY-0002", category_id: 3, supplier_id: 1, purchase_price: 60, selling_price: 85, quantity: 8, minimum_stock: 10, unit: "pack" },
  { id: 9, name: "Paracetamol 500mg", sku: "MED-0001", category_id: 4, supplier_id: 3, purchase_price: 8, selling_price: 15, quantity: 240, minimum_stock: 50, unit: "strip" },
  { id: 10, name: "ORS Sachet", sku: "MED-0002", category_id: 4, supplier_id: 3, purchase_price: 6, selling_price: 12, quantity: 18, minimum_stock: 20, unit: "sachet" },
  { id: 11, name: "Amoxicillin 250mg", sku: "MED-0003", category_id: 4, supplier_id: 3, purchase_price: 25, selling_price: 45, quantity: 0, minimum_stock: 15, unit: "strip" },
  { id: 12, name: "Digital Thermometer", sku: "MED-0004", category_id: 4, supplier_id: 3, purchase_price: 90, selling_price: 150, quantity: 22, minimum_stock: 10, unit: "pcs" },
  { id: 13, name: "USB-C Charger 20W", sku: "ELE-0001", category_id: 5, supplier_id: 4, purchase_price: 320, selling_price: 499, quantity: 34, minimum_stock: 10, unit: "pcs" },
  { id: 14, name: "Bluetooth Earbuds", sku: "ELE-0002", category_id: 5, supplier_id: 4, purchase_price: 850, selling_price: 1299, quantity: 4, minimum_stock: 8, unit: "pcs" },
  { id: 15, name: "LED Bulb 9W", sku: "ELE-0003", category_id: 5, supplier_id: 4, purchase_price: 60, selling_price: 99, quantity: 150, minimum_stock: 30, unit: "pcs" },
  { id: 16, name: "Whole Wheat Bread", sku: "BAK-0001", category_id: 6, supplier_id: 5, purchase_price: 28, selling_price: 45, quantity: 26, minimum_stock: 15, unit: "loaf" },
  { id: 17, name: "Chocolate Muffin", sku: "BAK-0002", category_id: 6, supplier_id: 5, purchase_price: 14, selling_price: 25, quantity: 3, minimum_stock: 10, unit: "pcs" },
  { id: 18, name: "Butter Croissant", sku: "BAK-0003", category_id: 6, supplier_id: 5, purchase_price: 20, selling_price: 38, quantity: 0, minimum_stock: 12, unit: "pcs" },
  { id: 19, name: "Claw Hammer 500g", sku: "HRD-0001", category_id: 7, supplier_id: 6, purchase_price: 180, selling_price: 260, quantity: 40, minimum_stock: 10, unit: "pcs" },
  { id: 20, name: "PVC Pipe 1inch (3m)", sku: "HRD-0002", category_id: 7, supplier_id: 6, purchase_price: 120, selling_price: 175, quantity: 9, minimum_stock: 12, unit: "pcs" },
  { id: 21, name: "Screwdriver Set", sku: "HRD-0003", category_id: 7, supplier_id: 6, purchase_price: 210, selling_price: 340, quantity: 17, minimum_stock: 8, unit: "set" },
  { id: 22, name: "Phone Tempered Glass", sku: "MOB-0001", category_id: 8, supplier_id: 4, purchase_price: 30, selling_price: 99, quantity: 120, minimum_stock: 30, unit: "pcs" },
  { id: 23, name: "Mobile Back Cover", sku: "MOB-0002", category_id: 8, supplier_id: 4, purchase_price: 45, selling_price: 149, quantity: 5, minimum_stock: 15, unit: "pcs" },
  { id: 24, name: "Type-C Data Cable", sku: "MOB-0003", category_id: 8, supplier_id: 4, purchase_price: 55, selling_price: 129, quantity: 65, minimum_stock: 20, unit: "pcs" },
];

export const mockProducts: Product[] = rawProducts.map((p) => ({
  id: p.id,
  name: p.name,
  sku: p.sku,
  barcode: `890${1000000 + p.id}`,
  category_id: p.category_id,
  category_name: categoryName(p.category_id),
  supplier_id: p.supplier_id,
  supplier_name: supplierName(p.supplier_id),
  brand: p.brand ?? null,
  description: `${p.name} — sourced from ${supplierName(p.supplier_id)}.`,
  image_url: null,
  purchase_price: p.purchase_price,
  selling_price: p.selling_price,
  quantity: p.quantity,
  minimum_stock: p.minimum_stock,
  maximum_stock: p.minimum_stock * 10,
  unit: p.unit,
  expiry_date: null,
  manufacturing_date: null,
  status: "active",
  stock_status: stockStatusOf(p.quantity, p.minimum_stock),
  created_at: "2026-02-01",
}));

export const mockDashboardStats: DashboardStats = {
  total_products: mockProducts.length,
  total_categories: mockCategories.length,
  total_suppliers: mockSuppliers.length,
  total_customers: 58,
  total_sales: 342,
  total_purchase_orders: 76,
  revenue: mockProducts.reduce((sum, p) => sum + p.selling_price * (p.quantity > 0 ? 3 : 0), 0),
  low_stock_items: mockProducts.filter((p) => p.stock_status === "low_stock").length,
  out_of_stock_items: mockProducts.filter((p) => p.stock_status === "out_of_stock").length,
  todays_orders: 14,
  inventory_value: mockProducts.reduce((sum, p) => sum + p.purchase_price * p.quantity, 0),
};

export const mockActivity: ActivityItem[] = [
  { id: 1, product_name: "Basmati Rice 5kg", type: "incoming", quantity: 40, timestamp: "2026-07-05T09:12:00" },
  { id: 2, product_name: "Fresh Tomato", type: "sold", quantity: 12, timestamp: "2026-07-05T10:03:00" },
  { id: 3, product_name: "Butter Croissant", type: "damaged", quantity: 3, timestamp: "2026-07-05T10:20:00" },
  { id: 4, product_name: "Bluetooth Earbuds", type: "sold", quantity: 2, timestamp: "2026-07-05T11:05:00" },
  { id: 5, product_name: "Paracetamol 500mg", type: "incoming", quantity: 100, timestamp: "2026-07-04T16:40:00" },
  { id: 6, product_name: "Onion", type: "sold", quantity: 8, timestamp: "2026-07-04T14:22:00" },
  { id: 7, product_name: "Mobile Back Cover", type: "sold", quantity: 4, timestamp: "2026-07-04T13:01:00" },
];

export const mockStockHistory: Record<number, StockMovement[]> = Object.fromEntries(
  mockProducts.map((p) => [
    p.id,
    [
      { id: 1, product_id: p.id, type: "incoming", quantity: p.minimum_stock * 3, notes: "Initial stock from supplier", created_at: "2026-06-01T09:00:00", created_by_name: "Admin" },
      { id: 2, product_id: p.id, type: "sold", quantity: Math.max(1, Math.round(p.minimum_stock * 0.4)), notes: "Regular counter sales", created_at: "2026-06-10T14:00:00", created_by_name: "Staff" },
      { id: 3, product_id: p.id, type: "sold", quantity: Math.max(1, Math.round(p.minimum_stock * 0.3)), notes: "Weekend rush", created_at: "2026-06-20T18:30:00", created_by_name: "Staff" },
      { id: 4, product_id: p.id, type: p.stock_status === "out_of_stock" ? "damaged" : "incoming", quantity: Math.max(1, Math.round(p.minimum_stock * 0.2)), notes: p.stock_status === "out_of_stock" ? "Damaged in storage" : "Restock top-up", created_at: "2026-07-01T11:15:00", created_by_name: "Admin" },
    ],
  ])
);

export const mockSalesTrend = [
  { day: "Mon", sales: 12400 },
  { day: "Tue", sales: 15800 },
  { day: "Wed", sales: 11200 },
  { day: "Thu", sales: 17650 },
  { day: "Fri", sales: 21300 },
  { day: "Sat", sales: 26800 },
  { day: "Sun", sales: 19400 },
];

export const mockCategoryDistribution = mockCategories.map((c) => ({
  name: c.name,
  value: mockProducts.filter((p) => p.category_id === c.id).length,
}));

export const mockSales: Sale[] = [
  { id: 1, customer_id: 1, discount: 0, gst_percent: 5, total_amount: 1240, created_at: "2026-07-05T10:03:00", items: [{ id: 1, product_id: 4, product_name: "Fresh Tomato", quantity: 12, unit_price: 30 }] },
  { id: 2, customer_id: 2, discount: 50, gst_percent: 18, total_amount: 2598, created_at: "2026-07-05T11:05:00", items: [{ id: 2, product_id: 14, product_name: "Bluetooth Earbuds", quantity: 2, unit_price: 1299 }] },
];

export const topSellingProducts = [
  { name: "Toned Milk 500ml", unitsSold: 540 },
  { name: "Phone Tempered Glass", unitsSold: 410 },
  { name: "Basmati Rice 5kg", unitsSold: 260 },
  { name: "LED Bulb 9W", unitsSold: 245 },
  { name: "Paracetamol 500mg", unitsSold: 220 },
];
