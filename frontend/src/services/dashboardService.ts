import { apiClient, USE_MOCK_DATA, mockDelay } from "./apiClient";
import {
  mockDashboardStats,
  mockActivity,
  mockSalesTrend,
  mockCategoryDistribution,
  topSellingProducts,
} from "../data/mockData";
import type { DashboardStats, ActivityItem } from "../types";

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    if (USE_MOCK_DATA) return mockDelay(mockDashboardStats);
    const { data } = await apiClient.get<DashboardStats>("/dashboard/stats");
    return data;
  },

  async getActivity(): Promise<ActivityItem[]> {
    if (USE_MOCK_DATA) return mockDelay(mockActivity);
    const { data } = await apiClient.get<ActivityItem[]>("/dashboard/activity");
    return data;
  },

  async getSalesTrend() {
    if (USE_MOCK_DATA) return mockDelay(mockSalesTrend);
    const { data } = await apiClient.get("/dashboard/sales-trend");
    return data;
  },

  async getCategoryDistribution() {
    if (USE_MOCK_DATA) return mockDelay(mockCategoryDistribution);
    const { data } = await apiClient.get("/dashboard/category-distribution");
    return data;
  },

  async getTopSelling() {
    if (USE_MOCK_DATA) return mockDelay(topSellingProducts);
    const { data } = await apiClient.get("/dashboard/top-selling");
    return data;
  },
};
