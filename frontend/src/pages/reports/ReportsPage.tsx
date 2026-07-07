import { useEffect, useState } from "react";
import { FileDown, Sheet, TrendingUp, Boxes, Truck, ArrowLeftRight } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Table, { type Column } from "../../components/ui/Table";
import { stockStatusBadge } from "../../components/ui/Badge";
import { LoadingState, ErrorState } from "../../components/ui/States";
import { useToast } from "../../context/ToastContext";
import { productService } from "../../services/productService";
import { supplierService } from "../../services/supplierService";
import { salesService } from "../../services/salesService";
import { dashboardService } from "../../services/dashboardService";
import { formatCurrency, formatDateTime } from "../../utils/format";
import { downloadExcel } from "../../utils/exportExcel";
import type { Product, Supplier, Sale, ActivityItem } from "../../types";

type ReportTab = "sales" | "stock" | "suppliers" | "movement";

const tabs: { id: ReportTab; label: string; icon: typeof TrendingUp }[] = [
  { id: "sales", label: "Sales Report", icon: TrendingUp },
  { id: "stock", label: "Stock Report", icon: Boxes },
  { id: "suppliers", label: "Supplier Report", icon: Truck },
  { id: "movement", label: "Inventory Movement", icon: ArrowLeftRight },
];

export default function ReportsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<ReportTab>("sales");
  const [fromDate, setFromDate] = useState("2026-07-01");
  const [toDate, setToDate] = useState("2026-07-05");

  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");

  const load = async () => {
    setStatus("loading");
    try {
      const [p, s, sa, ac] = await Promise.all([
        productService.list(),
        supplierService.list(),
        salesService.list(),
        dashboardService.getActivity(),
      ]);
      setProducts(p);
      setSuppliers(s);
      setSales(sa);
      setActivity(ac);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleExport = (format: "PDF" | "Excel") => {
    const label = tabs.find((t) => t.id === tab)?.label ?? "Report";

    if (format === "PDF") {
      showToast("info", "Opening the print dialog — choose \"Save as PDF\" to export.");
      window.print();
      return;
    }

    // Excel export — builds a real .xlsx workbook client-side via SheetJS.
    if (tab === "sales") {
      downloadExcel<Sale>("sales-report", "Sales", [
        { header: "Sale ID", accessor: (s) => `#${s.id}` },
        { header: "Date", accessor: (s) => formatDateTime(s.created_at) },
        { header: "Items", accessor: (s) => s.items.map((i) => i.product_name ?? `Product #${i.product_id}`).join(", ") },
        { header: "Discount", accessor: (s) => s.discount },
        { header: "Total", accessor: (s) => s.total_amount },
      ], sales);
    } else if (tab === "stock") {
      downloadExcel<Product>("stock-report", "Stock", [
        { header: "Product", accessor: (p) => p.name },
        { header: "Category", accessor: (p) => p.category_name ?? "" },
        { header: "Quantity", accessor: (p) => `${p.quantity} ${p.unit}` },
        { header: "Threshold", accessor: (p) => p.minimum_stock },
        { header: "Value", accessor: (p) => p.purchase_price * p.quantity },
        { header: "Status", accessor: (p) => p.stock_status.replace("_", " ") },
      ], products);
    } else if (tab === "suppliers") {
      downloadExcel<Supplier>("supplier-report", "Suppliers", [
        { header: "Supplier", accessor: (s) => s.name },
        { header: "Company", accessor: (s) => s.company ?? "" },
        { header: "Phone", accessor: (s) => s.phone ?? "" },
        { header: "Products Supplied", accessor: (s) => s.products_supplied ?? 0 },
      ], suppliers);
    } else {
      downloadExcel<ActivityItem>("inventory-movement-report", "Movement", [
        { header: "Product", accessor: (a) => a.product_name },
        { header: "Type", accessor: (a) => a.type },
        { header: "Quantity", accessor: (a) => a.quantity },
        { header: "Date", accessor: (a) => formatDateTime(a.timestamp) },
      ], activity);
    }
    showToast("success", `${label} downloaded as Excel.`);
  };

  const salesColumns: Column<Sale>[] = [
    { header: "Sale ID", key: "id", render: (s) => `#${s.id}` },
    { header: "Date", key: "created_at", render: (s) => formatDateTime(s.created_at) },
    {
      header: "Items",
      key: "items",
      render: (s) => s.items.map((i) => i.product_name ?? `Product #${i.product_id}`).join(", "),
    },
    { header: "Discount", key: "discount", render: (s) => formatCurrency(s.discount) },
    { header: "Total", key: "total_amount", render: (s) => <span className="font-medium">{formatCurrency(s.total_amount)}</span> },
  ];

  const stockColumns: Column<Product>[] = [
    { header: "Product", key: "name" },
    { header: "Category", key: "category_name" },
    { header: "Quantity", key: "quantity", render: (p) => `${p.quantity} ${p.unit}` },
    { header: "Threshold", key: "minimum_stock" },
    { header: "Value", key: "value", render: (p) => formatCurrency(p.purchase_price * p.quantity) },
    { header: "Status", key: "stock_status", render: (p) => stockStatusBadge(p.stock_status) },
  ];

  const supplierColumns: Column<Supplier>[] = [
    { header: "Supplier", key: "name" },
    { header: "Company", key: "company" },
    { header: "Phone", key: "phone" },
    { header: "Products Supplied", key: "products_supplied", render: (s) => s.products_supplied ?? 0 },
  ];

  const movementColumns: Column<ActivityItem>[] = [
    { header: "Product", key: "product_name" },
    { header: "Type", key: "type", render: (a) => <span className="capitalize">{a.type}</span> },
    { header: "Quantity", key: "quantity" },
    { header: "Date", key: "timestamp", render: (a) => formatDateTime(a.timestamp) },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">Reports</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">Analyze sales, stock, suppliers, and inventory movement.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.id
                ? "bg-[var(--color-surface-dark)] text-white"
                : "bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)]"
            }`}
          >
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div className="flex gap-3 items-end">
            <Input label="From" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            <Input label="To" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" icon={<FileDown size={15} />} onClick={() => handleExport("PDF")}>
              Export PDF
            </Button>
            <Button variant="outline" size="sm" icon={<Sheet size={15} />} onClick={() => handleExport("Excel")}>
              Export Excel
            </Button>
          </div>
        </div>

        {status === "loading" && <LoadingState label="Loading report data…" />}
        {status === "error" && <ErrorState onRetry={load} />}
        {status === "ready" && (
          <>
            {tab === "sales" && <Table columns={salesColumns} data={sales} rowKey={(s) => s.id} />}
            {tab === "stock" && <Table columns={stockColumns} data={products} rowKey={(p) => p.id} />}
            {tab === "suppliers" && <Table columns={supplierColumns} data={suppliers} rowKey={(s) => s.id} />}
            {tab === "movement" && <Table columns={movementColumns} data={activity} rowKey={(a) => a.id} />}
          </>
        )}
      </Card>
    </div>
  );
}
