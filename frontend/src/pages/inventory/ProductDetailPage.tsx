import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Truck, Mail, Phone, ArrowUpRight, ArrowDownRight, XCircle } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { stockStatusBadge } from "../../components/ui/Badge";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/States";
import { productService } from "../../services/productService";
import { supplierService } from "../../services/supplierService";
import { formatCurrency, formatDateTime } from "../../utils/format";
import type { Product, StockMovement, Supplier } from "../../types";

const movementStyles = {
  incoming: { icon: ArrowUpRight, tone: "text-[var(--color-emerald-500)]", bg: "bg-[var(--color-emerald-50)]", label: "Incoming" },
  sold: { icon: ArrowDownRight, tone: "text-[var(--color-brand-600)]", bg: "bg-[var(--color-brand-50)]", label: "Sold" },
  damaged: { icon: XCircle, tone: "text-[var(--color-rose-600)]", bg: "bg-[var(--color-rose-50)]", label: "Damaged" },
};

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [history, setHistory] = useState<StockMovement[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");

  const load = async () => {
    setStatus("loading");
    try {
      const [p, h, s] = await Promise.all([
        productService.get(Number(id)),
        productService.getStockHistory(Number(id)),
        supplierService.list(),
      ]);
      if (!p) throw new Error("not found");
      setProduct(p);
      setHistory(h);
      setSuppliers(s);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (status === "loading") return <LoadingState label="Loading product details…" />;
  if (status === "error" || !product) return <ErrorState title="Product not found" onRetry={load} />;

  const supplier = suppliers.find((s) => s.id === product.supplier_id);
  const stockPercent = Math.min(100, Math.round((product.quantity / (product.maximum_stock || 1)) * 100));

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          <ArrowLeft size={15} /> Back to Inventory
        </button>
        <Button size="sm" icon={<Pencil size={14} />} onClick={() => navigate(`/inventory/${product.id}/edit`)}>
          Edit Product
        </Button>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex gap-4">
            <div className="stock-pulse h-16" aria-hidden="true">
              <div
                className="stock-pulse-fill"
                style={{
                  height: `${stockPercent}%`,
                  background:
                    product.stock_status === "out_of_stock"
                      ? "var(--color-rose-600)"
                      : product.stock_status === "low_stock"
                      ? "var(--color-amber-500)"
                      : "var(--color-brand-500)",
                }}
              />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">{product.name}</h2>
              <p className="text-sm text-[var(--color-text-muted)] font-mono-code mt-0.5">{product.sku}</p>
              <div className="flex items-center gap-2 mt-2">
                {stockStatusBadge(product.stock_status)}
                <span className="text-xs text-[var(--color-text-muted)]">{product.category_name}</span>
              </div>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => navigate("/stock-update", { state: { productId: product.id } })}>
            Update Stock
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[var(--color-border-soft)]">
          <div>
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide">Selling Price</p>
            <p className="font-display font-semibold text-lg mt-0.5">{formatCurrency(product.selling_price)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide">Purchase Price</p>
            <p className="font-display font-semibold text-lg mt-0.5">{formatCurrency(product.purchase_price)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide">Quantity</p>
            <p className="font-display font-semibold text-lg mt-0.5">
              {product.quantity} <span className="text-sm font-normal text-[var(--color-text-muted)]">{product.unit}</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide">Threshold</p>
            <p className="font-display font-semibold text-lg mt-0.5">{product.minimum_stock}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card noPadding className="lg:col-span-2">
          <h3 className="font-display font-semibold text-[var(--color-text-primary)] px-5 pt-5 pb-1">
            Stock History
          </h3>
          {history.length === 0 ? (
            <EmptyState title="No stock movements yet" />
          ) : (
            <ul className="divide-y divide-[var(--color-border-soft)] px-5 pb-3">
              {history.map((m) => {
                const style = movementStyles[m.type];
                const Icon = style.icon;
                return (
                  <li key={m.id} className="flex items-start gap-3 py-3.5">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${style.bg} ${style.tone}`}>
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[var(--color-text-primary)]">
                          {style.label} · {m.quantity} {product.unit}
                        </p>
                        <span className="text-xs text-[var(--color-text-muted)] shrink-0">{formatDateTime(m.created_at)}</span>
                      </div>
                      {m.notes && <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{m.notes}</p>}
                      <p className="text-xs text-[var(--color-text-muted)] mt-0.5">by {m.created_by_name}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <h3 className="font-display font-semibold text-[var(--color-text-primary)] mb-3">Supplier Information</h3>
          {supplier ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-600)]">
                  <Truck size={16} />
                </span>
                <div>
                  <p className="text-sm font-medium text-[var(--color-text-primary)]">{supplier.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">{supplier.company}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[var(--color-text-secondary)]">
                <Phone size={14} className="text-[var(--color-text-muted)]" /> {supplier.phone}
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[var(--color-text-secondary)]">
                <Mail size={14} className="text-[var(--color-text-muted)]" /> {supplier.email}
              </div>
              <div className="pt-2">
                <Button size="sm" variant="outline" fullWidth onClick={() => navigate("/suppliers")}>
                  View Supplier
                </Button>
              </div>
            </div>
          ) : (
            <EmptyState title="No supplier linked" />
          )}
        </Card>
      </div>
    </div>
  );
}
