import { apiClient, USE_MOCK_DATA, mockDelay } from "./apiClient";
import type { AuthResponse, LoginRequest, RegisterRequest, User } from "../types";

const MOCK_USER: User = {
  id: 1,
  name: "Priya Sharma",
  email: "priya@shopdemo.com",
  role: "admin",
  is_active: true,
  created_at: "2026-01-01",
  shop_name: "Priya General Store",
  shop_type: "grocery",
};

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    if (USE_MOCK_DATA) {
      if (!payload.email || !payload.password) {
        throw new Error("Email and password are required.");
      }
      if (payload.password.length < 4) {
        throw new Error("Invalid email or password.");
      }
      return mockDelay({
        access_token: "mock-token-xyz",
        token_type: "bearer",
        user: { ...MOCK_USER, email: payload.email },
      });
    }
    const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
    return data;
  },

  async register(payload: RegisterRequest): Promise<User> {
    if (USE_MOCK_DATA) {
      return mockDelay({
        ...MOCK_USER,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        shop_name: payload.shop_name,
        shop_type: payload.shop_type,
      });
    }
    const { data } = await apiClient.post<User>("/auth/register", payload);
    return data;
  },

  async me(): Promise<User> {
    if (USE_MOCK_DATA) {
      return mockDelay(MOCK_USER);
    }
    const { data } = await apiClient.get<User>("/auth/me");
    return data;
  },

  async logout(): Promise<void> {
    if (USE_MOCK_DATA) {
      return mockDelay(undefined, 150);
    }
    await apiClient.post("/auth/logout");
  },
};
