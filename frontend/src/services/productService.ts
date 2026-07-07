import { apiClient, USE_MOCK_DATA, mockDelay } from "./apiClient";
import { mockProducts, mockStockHistory } from "../data/mockData";
import type { Product, ProductFormValues, StockMovement, TransactionType } from "../types";

let productsCache: Product[] = [...mockProducts];
let nextId = Math.max(...mockProducts.map((p) => p.id)) + 1;

const computeStockStatus = (qty: number, min: number): Product["stock_status"] =>
  qty <= 0 ? "out_of_stock" : qty <= min ? "low_stock" : "in_stock";

export const productService = {
  async list(): Promise<Product[]> {
    if (USE_MOCK_DATA) return mockDelay([...productsCache]);
    const { data } = await apiClient.get<Product[]>("/products/");
    return data;
  },

  async get(id: number): Promise<Product | undefined> {
    if (USE_MOCK_DATA) return mockDelay(productsCache.find((p) => p.id === id));
    const { data } = await apiClient.get<Product>(`/products/${id}`);
    return data;
  },

  async create(values: ProductFormValues & { category_name?: string; supplier_name?: string }): Promise<Product> {
    if (USE_MOCK_DATA) {
      const product: Product = {
        id: nextId++,
        name: values.name,
        sku: values.sku,
        barcode: values.barcode ?? null,
        category_id: values.category_id,
        category_name: values.category_name,
        supplier_id: values.supplier_id,
        supplier_name: values.supplier_name,
        brand: values.brand ?? null,
        description: values.description ?? null,
        image_url: values.image_url ?? null,
        purchase_price: values.purchase_price,
        selling_price: values.selling_price,
        quantity: values.quantity,
        minimum_stock: values.minimum_stock,
        maximum_stock: values.maximum_stock ?? values.minimum_stock * 10,
        unit: values.unit,
        expiry_date: values.expiry_date ?? null,
        manufacturing_date: values.manufacturing_date ?? null,
        status: values.status,
        stock_status: computeStockStatus(values.quantity, values.minimum_stock),
        created_at: new Date().toISOString(),
      };
      productsCache = [product, ...productsCache];
      return mockDelay(product);
    }
    const { data } = await apiClient.post<Product>("/products/", values);
    return data;
  },

  async update(id: number, values: Partial<ProductFormValues> & { category_name?: string; supplier_name?: string }): Promise<Product> {
    if (USE_MOCK_DATA) {
      productsCache = productsCache.map((p) => {
        if (p.id !== id) return p;
        const merged = { ...p, ...values };
        merged.stock_status = computeStockStatus(merged.quantity, merged.minimum_stock);
        return merged;
      });
      return mockDelay(productsCache.find((p) => p.id === id)!);
    }
    const { data } = await apiClient.put<Product>(`/products/${id}`, values);
    return data;
  },

  async remove(id: number): Promise<void> {
    if (USE_MOCK_DATA) {
      productsCache = productsCache.filter((p) => p.id !== id);
      return mockDelay(undefined, 300);
    }
    await apiClient.delete(`/products/${id}`);
  },

  async getStockHistory(id: number): Promise<StockMovement[]> {
    if (USE_MOCK_DATA) return mockDelay(mockStockHistory[id] ?? []);
    const { data } = await apiClient.get<StockMovement[]>(`/products/${id}/stock-history`);
    return data;
  },

  async updateStock(productId: number, type: TransactionType, quantity: number, notes: string): Promise<Product> {
    if (USE_MOCK_DATA) {
      productsCache = productsCache.map((p) => {
        if (p.id !== productId) return p;
        let qty = p.quantity;
        if (type === "incoming") qty += quantity;
        if (type === "sold" || type === "damaged") qty = Math.max(0, qty - quantity);
        return { ...p, quantity: qty, stock_status: computeStockStatus(qty, p.minimum_stock) };
      });
      const movement: StockMovement = {
        id: Date.now(),
        product_id: productId,
        type,
        quantity,
        notes,
        created_at: new Date().toISOString(),
        created_by_name: "You",
      };
      mockStockHistory[productId] = [movement, ...(mockStockHistory[productId] ?? [])];
      return mockDelay(productsCache.find((p) => p.id === productId)!);
    }
    const { data } = await apiClient.post<Product>(`/products/${productId}/stock`, { type, quantity, notes });
    return data;
  },
};
