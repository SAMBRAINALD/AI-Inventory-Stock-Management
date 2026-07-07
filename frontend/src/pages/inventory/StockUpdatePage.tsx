import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { ArrowDownToLine, ShoppingCart, TriangleAlert, PackageCheck } from "lucide-react";
import Card from "../../components/ui/Card";
import Select from "../../components/ui/Select";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { productService } from "../../services/productService";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";
import type { Product, TransactionType } from "../../types";

const typeOptions: { value: TransactionType; label: string; icon: typeof ArrowDownToLine; tone: string; bg: string }[] = [
  { value: "incoming", label: "Incoming", icon: ArrowDownToLine, tone: "text-[var(--color-emerald-500)]", bg: "bg-[var(--color-emerald-50)]" },
  { value: "sold", label: "Sold", icon: ShoppingCart, tone: "text-[var(--color-brand-600)]", bg: "bg-[var(--color-brand-50)]" },
  { value: "damaged", label: "Damaged", icon: TriangleAlert, tone: "text-[var(--color-rose-600)]", bg: "bg-[var(--color-rose-50)]" },
];

export default function StockUpdatePage() {
  const location = useLocation();
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState<string>("");
  const [type, setType] = useState<TransactionType>("incoming");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<{ productId?: string; quantity?: string }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [updatedProduct, setUpdatedProduct] = useState<Product | null>(null);

  useEffect(() => {
    productService.list().then((data) => {
      setProducts(data);
      const preselected = (location.state as { productId?: number })?.productId;
      if (preselected) setProductId(String(preselected));
    });
  }, [location.state]);

  const selectedProduct = products.find((p) => String(p.id) === productId);

  const validate = () => {
    const next: typeof errors = {};
    if (!productId) next.productId = "Select a product.";
    if (!quantity || Number(quantity) <= 0) next.quantity = "Enter a valid quantity.";
    if (
      selectedProduct &&
      (type === "sold" || type === "damaged") &&
      Number(quantity) > selectedProduct.quantity
    ) {
      next.quantity = `Only ${selectedProduct.quantity} ${selectedProduct.unit} available.`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSaving(true);
    try {
      const updated = await productService.updateStock(Number(productId), type, Number(quantity), notes);
      setUpdatedProduct(updated);
      showToast("success", `Stock updated — ${updated.name} now has ${updated.quantity} ${updated.unit}.`);
      setQuantity("");
      setNotes("");
    } catch (err) {
      showToast("error", getErrorMessage(err, "Couldn't update stock. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">Stock Update</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Record incoming stock, sales, or damaged goods for any product.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Select
            label="Product"
            placeholder="Select a product"
            options={products.map((p) => ({ label: `${p.name} (${p.quantity} ${p.unit} available)`, value: String(p.id) }))}
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            error={errors.productId}
          />

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Transaction Type</label>
            <div className="grid grid-cols-3 gap-3">
              {typeOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setType(opt.value)}
                  className={`flex flex-col items-center gap-2 rounded-[var(--radius-control)] border px-3 py-3.5 transition-colors ${
                    type === opt.value
                      ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)]"
                      : "border-[var(--color-border)] hover:bg-[var(--color-canvas)]"
                  }`}
                >
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${opt.bg} ${opt.tone}`}>
                    <opt.icon size={16} />
                  </span>
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Quantity"
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            error={errors.quantity}
            hint={selectedProduct ? `Current stock: ${selectedProduct.quantity} ${selectedProduct.unit}` : undefined}
          />

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Notes (optional)</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Received from supplier, weekend sale, water damage…"
              className="w-full rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-card)] px-3.5 py-2.5 text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/30 focus:border-[var(--color-brand-500)]"
            />
          </div>

          <Button type="submit" isLoading={isSaving} icon={<PackageCheck size={16} />}>
            Update Stock
          </Button>
        </form>
      </Card>

      {updatedProduct && (
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[var(--color-text-secondary)]">Updated quantity for</p>
            <p className="font-display font-semibold text-[var(--color-text-primary)]">{updatedProduct.name}</p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">
              {updatedProduct.quantity} <span className="text-sm font-normal text-[var(--color-text-muted)]">{updatedProduct.unit}</span>
            </p>
            <Badge tone={updatedProduct.stock_status === "in_stock" ? "success" : updatedProduct.stock_status === "low_stock" ? "warning" : "danger"} dot>
              {updatedProduct.stock_status.replace("_", " ")}
            </Badge>
          </div>
        </Card>
      )}
    </div>
  );
}
