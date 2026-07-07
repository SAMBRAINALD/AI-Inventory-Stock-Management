import { apiClient, USE_MOCK_DATA, mockDelay } from "./apiClient";
import { mockCategories } from "../data/mockData";
import type { Category } from "../types";

export const categoryService = {
  async list(): Promise<Category[]> {
    if (USE_MOCK_DATA) return mockDelay([...mockCategories]);
    const { data } = await apiClient.get<Category[]>("/categories/");
    return data;
  },

  async create(name: string, description?: string): Promise<Category> {
    if (USE_MOCK_DATA) {
      const category: Category = {
        id: Math.max(...mockCategories.map((c) => c.id)) + 1,
        name,
        description,
        created_at: new Date().toISOString(),
      };
      mockCategories.push(category);
      return mockDelay(category);
    }
    const { data } = await apiClient.post<Category>("/categories/", { name, description });
    return data;
  },
};
