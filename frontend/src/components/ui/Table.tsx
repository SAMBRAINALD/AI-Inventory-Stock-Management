import type { ReactNode } from "react";

export interface Column<T> {
  header: string;
  key: string;
  render?: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string | number;
  onRowClick?: (row: T) => void;
}

export default function Table<T>({ columns, data, rowKey, onRowClick }: TableProps<T>) {
  return (
    <div className="overflow-x-auto -mx-5 px-5">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr className="border-b border-[var(--color-border)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] py-3 px-3 first:pl-0 last:pr-0 ${col.headerClassName ?? ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={`border-b border-[var(--color-border-soft)] last:border-0 transition-colors ${
                onRowClick ? "cursor-pointer hover:bg-[var(--color-canvas)]" : ""
              }`}
            >
              {columns.map((col) => (
                <td key={col.key} className={`py-3.5 px-3 first:pl-0 last:pr-0 text-sm text-[var(--color-text-primary)] ${col.className ?? ""}`}>
                  {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
