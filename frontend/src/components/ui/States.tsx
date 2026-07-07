import type { ReactNode } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import Button from "./Button";
import CrateGlyph from "../illustrations/CrateGlyph";

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-[var(--color-text-muted)]">
      <Loader2 size={26} className="animate-spin text-[var(--color-brand-500)]" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center px-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-canvas)] text-[var(--color-text-muted)]">
        {icon ?? <CrateGlyph size={22} />}
      </span>
      <div>
        <p className="font-medium text-[var(--color-text-primary)]">{title}</p>
        {description && <p className="text-sm text-[var(--color-text-secondary)] mt-1 max-w-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this data. Please try again.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center px-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-rose-50)] text-[var(--color-rose-600)]">
        <AlertCircle size={22} />
      </span>
      <div>
        <p className="font-medium text-[var(--color-text-primary)]">{title}</p>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1 max-w-sm">{description}</p>
      </div>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
