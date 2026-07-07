import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export default function Card({ children, className = "", noPadding }: CardProps) {
  return (
    <div
      className={`shelf-card bg-[var(--color-card)] border border-[var(--color-border-soft)] rounded-[var(--radius-card)] ${
        noPadding ? "" : "p-5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: "brand" | "amber" | "rose" | "emerald" | "ink";
  trend?: string;
}

const toneStyles: Record<string, { bg: string; text: string }> = {
  brand: { bg: "bg-[var(--color-brand-500)]", text: "text-white" },
  amber: { bg: "bg-[var(--color-amber-500)]", text: "text-white" },
  rose: { bg: "bg-[var(--color-rose-500)]", text: "text-white" },
  emerald: { bg: "bg-[var(--color-emerald-500)]", text: "text-white" },
  ink: { bg: "bg-[var(--color-surface-dark)]", text: "text-white" },
};

export function StatCard({ label, value, icon, tone = "brand", trend }: StatCardProps) {
  const styles = toneStyles[tone];
  return (
    <Card className="shelf-card-interactive flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className={`badge-3d flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] ${styles.bg} ${styles.text}`}>
          {icon}
        </span>
        {trend && (
          <span className="text-xs font-medium text-[var(--color-emerald-500)] bg-[var(--color-emerald-50)] px-2 py-0.5 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)] tracking-tight">{value}</p>
        <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">{label}</p>
      </div>
    </Card>
  );
}
