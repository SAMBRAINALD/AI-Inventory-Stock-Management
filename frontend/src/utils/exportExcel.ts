import * as XLSX from "xlsx";

/**
 * Builds a genuine .xlsx workbook (not just a renamed CSV) and triggers a
 * browser download. Pass the columns you want, in order, with a header label.
 */
export interface ExcelColumn<T> {
  header: string;
  accessor: (row: T) => string | number | null | undefined;
}

export function downloadExcel<T>(filename: string, sheetName: string, columns: ExcelColumn<T>[], rows: T[]) {
  const data = rows.map((row) => {
    const record: Record<string, string | number> = {};
    columns.forEach((col) => {
      const value = col.accessor(row);
      record[col.header] = value === null || value === undefined ? "" : value;
    });
    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(data, { header: columns.map((c) => c.header) });

  // Auto-size columns roughly based on content length so the sheet is readable on open.
  worksheet["!cols"] = columns.map((col) => {
    const maxLen = Math.max(
      col.header.length,
      ...rows.map((row) => String(col.accessor(row) ?? "").length)
    );
    return { wch: Math.min(Math.max(maxLen + 2, 10), 48) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));

  XLSX.writeFile(workbook, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
}
