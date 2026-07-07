import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, Plus, Pencil, Trash2, Boxes, Filter, Download } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Table, { type Column } from "../../components/ui/Table";
import { stockStatusBadge } from "../../components/ui/Badge";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/States";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { formatCurrency } from "../../utils/format";
import { downloadCsv } from "../../utils/exportCsv";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";
import type { Product, Category } from "../../types";

export default function InventoryPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("filter") || "all");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const load = async () => {
    setStatus("loading");
    try {
      const data = await productService.list();
      setProducts(data);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    load();
    categoryService.list().then(setCategories);
  }, []);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || String(p.category_id) === categoryFilter;
      const matchesStatus = statusFilter === "all" || p.stock_status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await productService.remove(deleteTarget.id);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast("success", `${deleteTarget.name} was deleted.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("error", getErrorMessage(err, "Couldn't delete this product. Please try again."));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      showToast("error", "There's nothing to export yet.");
      return;
    }
    downloadCsv(
      `inventory-${new Date().toISOString().slice(0, 10)}`,
      [
        { header: "Product", accessor: (p: Product) => p.name },
        { header: "SKU", accessor: (p: Product) => p.sku },
        { header: "Category", accessor: (p: Product) => p.category_name },
        { header: "Selling Price", accessor: (p: Product) => p.selling_price },
        { header: "Quantity", accessor: (p: Product) => p.quantity },
        { header: "Unit", accessor: (p: Product) => p.unit },
        { header: "Minimum Stock", accessor: (p: Product) => p.minimum_stock },
        { header: "Supplier", accessor: (p: Product) => p.supplier_name },
        { header: "Status", accessor: (p: Product) => p.stock_status },
      ],
      filtered
    );
    showToast("success", `Exported ${filtered.length} product${filtered.length === 1 ? "" : "s"} to CSV.`);
  };

  const columns: Column<Product>[] = [
    {
      header: "Product",
      key: "name",
      render: (p) => (
        <div>
          <p className="font-medium text-[var(--color-text-primary)]">{p.name}</p>
          <p className="text-xs text-[var(--color-text-muted)] font-mono-code">{p.sku}</p>
        </div>
      ),
    },
    { header: "Category", key: "category_name", className: "text-[var(--color-text-secondary)]" },
    {
      header: "Price",
      key: "selling_price",
      render: (p) => <span className="font-mono-code">{formatCurrency(p.selling_price)}</span>,
    },
    {
      header: "Quantity",
      key: "quantity",
      render: (p) => (
        <span className="font-mono-code">
          {p.quantity} <span className="text-[var(--color-text-muted)]">{p.unit}</span>
        </span>
      ),
    },
    { header: "Threshold", key: "minimum_stock", render: (p) => <span className="font-mono-code">{p.minimum_stock}</span> },
    { header: "Supplier", key: "supplier_name", className: "text-[var(--color-text-secondary)]" },
    { header: "Status", key: "stock_status", render: (p) => stockStatusBadge(p.stock_status) },
    {
      header: "",
      key: "actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (p) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => navigate(`/inventory/${p.id}/edit`)}
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] hover:text-[var(--color-brand-600)]"
            aria-label={`Edit ${p.name}`}
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => setDeleteTarget(p)}
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-rose-50)] hover:text-[var(--color-rose-600)]"
            aria-label={`Delete ${p.name}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">Inventory</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">{products.length} products across your shop</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" icon={<Download size={16} />} onClick={handleExport}>
            Download
          </Button>
          <Button icon={<Plus size={16} />} onClick={() => navigate("/inventory/new")}>
            Add Product
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="flex-1">
            <Input
              placeholder="Search by product name or SKU…"
              icon={<Search size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="w-full md:w-56">
            <Select
              options={[{ label: "All categories", value: "all" }, ...categories.map((c) => ({ label: c.name, value: String(c.id) }))]}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            />
          </div>
          <div className="w-full md:w-52">
            <Select
              options={[
                { label: "All statuses", value: "all" },
                { label: "In Stock", value: "in_stock" },
                { label: "Low Stock", value: "low_stock" },
                { label: "Out of Stock", value: "out_of_stock" },
              ]}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
        </div>

        {status === "loading" && <LoadingState label="Loading products…" />}
        {status === "error" && <ErrorState onRetry={load} />}
        {status === "ready" && filtered.length === 0 && (
          <EmptyState
            icon={<Filter size={20} />}
            title="No products match your filters"
            description="Try adjusting your search or filters, or add a new product."
            action={
              <Button size="sm" icon={<Plus size={14} />} onClick={() => navigate("/inventory/new")}>
                Add Product
              </Button>
            }
          />
        )}
        {status === "ready" && filtered.length > 0 && (
          <Table
            columns={columns}
            data={filtered}
            rowKey={(p) => p.id}
            onRowClick={(p) => navigate(`/inventory/${p.id}`)}
          />
        )}
      </Card>

      {products.length === 0 && status === "ready" && (
        <EmptyState icon={<Boxes size={20} />} title="No products yet" />
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete product?"
        description={`This will permanently remove "${deleteTarget?.name}" from your inventory. This can't be undone.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
