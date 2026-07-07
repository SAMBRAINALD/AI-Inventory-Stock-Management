import { apiClient, USE_MOCK_DATA, mockDelay } from "./apiClient";
import { mockSuppliers } from "../data/mockData";
import type { Supplier } from "../types";

let suppliersCache: Supplier[] = [...mockSuppliers];
let nextId = Math.max(...mockSuppliers.map((s) => s.id)) + 1;

export type SupplierFormValues = Omit<Supplier, "id" | "created_at" | "products_supplied">;

export const supplierService = {
  async list(): Promise<Supplier[]> {
    if (USE_MOCK_DATA) return mockDelay([...suppliersCache]);
    const { data } = await apiClient.get<Supplier[]>("/suppliers/");
    return data;
  },

  async create(values: SupplierFormValues): Promise<Supplier> {
    if (USE_MOCK_DATA) {
      const supplier: Supplier = {
        id: nextId++,
        ...values,
        products_supplied: 0,
        created_at: new Date().toISOString(),
      };
      suppliersCache = [supplier, ...suppliersCache];
      return mockDelay(supplier);
    }
    const { data } = await apiClient.post<Supplier>("/suppliers/", values);
    return data;
  },

  async update(id: number, values: Partial<SupplierFormValues>): Promise<Supplier> {
    if (USE_MOCK_DATA) {
      suppliersCache = suppliersCache.map((s) => (s.id === id ? { ...s, ...values } : s));
      return mockDelay(suppliersCache.find((s) => s.id === id)!);
    }
    const { data } = await apiClient.put<Supplier>(`/suppliers/${id}`, values);
    return data;
  },

  async remove(id: number): Promise<void> {
    if (USE_MOCK_DATA) {
      suppliersCache = suppliersCache.filter((s) => s.id !== id);
      return mockDelay(undefined, 300);
    }
    await apiClient.delete(`/suppliers/${id}`);
  },
};
