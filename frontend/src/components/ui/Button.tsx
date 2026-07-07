import { type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const variants: Record<string, string> = {
  primary:
    "badge-3d bg-[var(--color-brand-500)] text-white hover:bg-[var(--color-brand-600)] active:translate-y-px",
  secondary:
    "badge-3d bg-[var(--color-surface-dark)] text-white hover:bg-[var(--color-surface-dark-hover)] active:translate-y-px",
  outline:
    "bg-[var(--color-card)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-canvas)]",
  ghost:
    "bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] hover:text-[var(--color-text-primary)]",
  danger:
    "badge-3d bg-[var(--color-rose-600)] text-white hover:bg-[#C21E1E] active:translate-y-px",
};

const sizes: Record<string, string> = {
  sm: "text-xs px-3 py-1.5 gap-1.5",
  md: "text-sm px-4 py-2.5 gap-2",
  lg: "text-base px-5 py-3 gap-2",
};

export default function Button({
  variant = "primary",
  size = "md",
  icon,
  isLoading,
  fullWidth,
  children,
  className = "",
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center rounded-[var(--radius-control)] font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {isLoading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}
