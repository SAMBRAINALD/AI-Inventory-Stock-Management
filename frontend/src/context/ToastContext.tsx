import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import type { Toast } from "../types";

interface ToastContextValue {
  showToast: (type: Toast["type"], message: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const iconFor = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorFor: Record<Toast["type"], string> = {
  success: "bg-[var(--color-card)] border-l-4 border-l-[var(--color-emerald-500)] text-[var(--color-text-primary)]",
  error: "bg-[var(--color-card)] border-l-4 border-l-[var(--color-rose-600)] text-[var(--color-text-primary)]",
  warning: "bg-[var(--color-card)] border-l-4 border-l-[var(--color-amber-500)] text-[var(--color-text-primary)]",
  info: "bg-[var(--color-card)] border-l-4 border-l-[var(--color-brand-500)] text-[var(--color-text-primary)]",
};

const iconColorFor: Record<Toast["type"], string> = {
  success: "text-[var(--color-emerald-500)]",
  error: "text-[var(--color-rose-600)]",
  warning: "text-[var(--color-amber-500)]",
  info: "text-[var(--color-brand-500)]",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((type: Toast["type"], message: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-[min(360px,90vw)]">
        {toasts.map((toast) => {
          const Icon = iconFor[toast.type];
          return (
            <div
              key={toast.id}
              role="status"
              className={`flex items-start gap-3 rounded-[var(--radius-control)] shadow-lg px-4 py-3 animate-[toast-in_0.25s_ease-out] ${colorFor[toast.type]}`}
            >
              <Icon size={18} className={`mt-0.5 shrink-0 ${iconColorFor[toast.type]}`} />
              <p className="text-sm leading-snug flex-1">{toast.message}</p>
              <button
                onClick={() => dismiss(toast.id)}
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] shrink-0"
                aria-label="Dismiss notification"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
