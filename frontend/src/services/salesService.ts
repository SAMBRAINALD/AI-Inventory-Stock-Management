import { apiClient, USE_MOCK_DATA, mockDelay } from "./apiClient";
import { mockSales } from "../data/mockData";
import type { Sale } from "../types";

export const salesService = {
  async list(): Promise<Sale[]> {
    if (USE_MOCK_DATA) return mockDelay([...mockSales]);
    const { data } = await apiClient.get<Sale[]>("/sales/");
    return data;
  },
};
