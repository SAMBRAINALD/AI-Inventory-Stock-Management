import { AxiosError } from "axios";

/**
 * Extracts a human-readable message from an API error. Handles FastAPI's
 * {"detail": "..."} shape (string or validation-error array) as well as
 * plain JS errors thrown by the mock service layer.
 */
export function getErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof AxiosError) {
    const detail = err.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0];
      if (typeof first?.msg === "string") return first.msg;
    }
    if (err.response?.status === 401) return "Invalid email or password.";
    if (!err.response) {
      // No response object means the request never reached the server:
      // backend not running, wrong port, CORS block, or offline.
      return "Can't reach the server. Make sure the backend is running at http://localhost:8000 and try again.";
    }
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
