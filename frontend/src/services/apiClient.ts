import axios from "axios";

// Base URL points to the FastAPI backend. Update VITE_API_URL in your .env
// once the backend is deployed; everything else is already wired up.
export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the auth token to every request once the user is logged in.
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized handling for expired/invalid sessions.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("auth_token");
    }
    return Promise.reject(error);
  }
);

// USE_MOCK_DATA toggles between local mock data and real API calls. Flip this
// to false (or set VITE_USE_MOCK_DATA=false) once the backend endpoints are live.
export const USE_MOCK_DATA =
  (import.meta.env.VITE_USE_MOCK_DATA ?? "true") !== "false";

// Small helper to simulate network latency in mock mode so loading states
// are visible and easy to test during development.
export const mockDelay = <T,>(data: T, ms = 500): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(data), ms));
