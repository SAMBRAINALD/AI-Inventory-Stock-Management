import { forwardRef, type TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className = "", id, rows = 3, ...rest }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={textareaId} className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={`w-full rounded-[var(--radius-control)] border bg-[var(--color-card)] px-3.5 py-2.5 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/30 focus:border-[var(--color-brand-500)] resize-none ${
            error ? "border-[var(--color-rose-600)]" : "border-[var(--color-border)]"
          } ${className}`}
          {...rest}
        />
        {error && <p className="mt-1.5 text-xs text-[var(--color-rose-600)]">{error}</p>}
        {hint && !error && <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">{hint}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export default Textarea;
