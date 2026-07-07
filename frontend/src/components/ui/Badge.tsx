import type { ReactNode } from "react";

type BadgeTone = "success" | "warning" | "danger" | "neutral" | "info";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  dot?: boolean;
}

const toneClasses: Record<BadgeTone, string> = {
  success: "bg-[var(--color-emerald-50)] text-[var(--color-emerald-500)]",
  warning: "bg-[var(--color-amber-50)] text-[var(--color-amber-600)]",
  danger: "bg-[var(--color-rose-50)] text-[var(--color-rose-600)]",
  info: "bg-[var(--color-brand-50)] text-[var(--color-brand-600)]",
  neutral: "bg-[var(--color-canvas)] text-[var(--color-text-secondary)]",
};

const dotClasses: Record<BadgeTone, string> = {
  success: "bg-[var(--color-emerald-500)]",
  warning: "bg-[var(--color-amber-500)]",
  danger: "bg-[var(--color-rose-600)]",
  info: "bg-[var(--color-brand-500)]",
  neutral: "bg-[var(--color-text-muted)]",
};

export default function Badge({ tone = "neutral", children, dot }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${toneClasses[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotClasses[tone]}`} />}
      {children}
    </span>
  );
}

export function stockStatusBadge(status: "in_stock" | "low_stock" | "out_of_stock") {
  switch (status) {
    case "in_stock":
      return (
        <Badge tone="success" dot>
          In Stock
        </Badge>
      );
    case "low_stock":
      return (
        <Badge tone="warning" dot>
          Low Stock
        </Badge>
      );
    case "out_of_stock":
      return (
        <Badge tone="danger" dot>
          Out of Stock
        </Badge>
      );
  }
}
