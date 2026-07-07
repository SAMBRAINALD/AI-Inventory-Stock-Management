import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import Button from "../../components/ui/Button";
import { LoadingState } from "../../components/ui/States";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { supplierService } from "../../services/supplierService";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";
import type { ProductStatus, Category, Supplier } from "../../types";

interface FormState {
  name: string;
  sku: string;
  barcode: string;
  category_id: string;
  supplier_id: string;
  brand: string;
  description: string;
  image_url: string;
  purchase_price: string;
  selling_price: string;
  quantity: string;
  minimum_stock: string;
  maximum_stock: string;
  unit: string;
  expiry_date: string;
  manufacturing_date: string;
  status: ProductStatus;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const emptyForm: FormState = {
  name: "",
  sku: "",
  barcode: "",
  category_id: "",
  supplier_id: "",
  brand: "",
  description: "",
  image_url: "",
  purchase_price: "",
  selling_price: "",
  quantity: "",
  minimum_stock: "",
  maximum_stock: "",
  unit: "pcs",
  expiry_date: "",
  manufacturing_date: "",
  status: "active",
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  useEffect(() => {
    categoryService.list().then(setCategories);
    supplierService.list().then(setSuppliers);
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    productService.get(Number(id)).then((p) => {
      if (p) {
        setForm({
          name: p.name,
          sku: p.sku,
          barcode: p.barcode ?? "",
          category_id: String(p.category_id ?? ""),
          supplier_id: String(p.supplier_id ?? ""),
          brand: p.brand ?? "",
          description: p.description ?? "",
          image_url: p.image_url ?? "",
          purchase_price: String(p.purchase_price),
          selling_price: String(p.selling_price),
          quantity: String(p.quantity),
          minimum_stock: String(p.minimum_stock),
          maximum_stock: String(p.maximum_stock ?? ""),
          unit: p.unit,
          expiry_date: p.expiry_date ?? "",
          manufacturing_date: p.manufacturing_date ?? "",
          status: p.status,
        });
      }
      setIsLoading(false);
    });
  }, [id, isEdit]);

  const update = (key: keyof FormState, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = "Product name is required.";
    if (!form.sku.trim()) next.sku = "SKU is required.";
    if (!form.category_id) next.category_id = "Select a category.";
    if (!form.supplier_id) next.supplier_id = "Select a supplier.";
    if (!form.selling_price || Number(form.selling_price) <= 0) next.selling_price = "Enter a valid selling price.";
    if (!form.purchase_price || Number(form.purchase_price) < 0) next.purchase_price = "Enter a valid purchase price.";
    if (form.quantity === "" || Number(form.quantity) < 0) next.quantity = "Enter a valid quantity.";
    if (!form.minimum_stock || Number(form.minimum_stock) < 0) next.minimum_stock = "Enter a valid threshold.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSaving(true);
    try {
      const category = categories.find((c) => String(c.id) === form.category_id);
      const supplier = suppliers.find((s) => String(s.id) === form.supplier_id);
      const payload = {
        name: form.name,
        sku: form.sku,
        barcode: form.barcode.trim() || null,
        category_id: Number(form.category_id),
        category_name: category?.name,
        supplier_id: Number(form.supplier_id),
        supplier_name: supplier?.name,
        brand: form.brand.trim() || null,
        description: form.description.trim() || null,
        image_url: form.image_url.trim() || null,
        purchase_price: Number(form.purchase_price),
        selling_price: Number(form.selling_price),
        quantity: Number(form.quantity),
        minimum_stock: Number(form.minimum_stock),
        maximum_stock: form.maximum_stock ? Number(form.maximum_stock) : undefined,
        unit: form.unit,
        expiry_date: form.expiry_date || null,
        manufacturing_date: form.manufacturing_date || null,
        status: form.status,
      };
      if (isEdit) {
        await productService.update(Number(id), payload);
        showToast("success", "Product updated successfully.");
      } else {
        await productService.create(payload);
        showToast("success", "Product added to inventory.");
      }
      navigate("/inventory");
    } catch (err) {
      showToast("error", getErrorMessage(err, "Something went wrong while saving. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <LoadingState label="Loading product…" />;

  return (
    <div className="max-w-2xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] mb-4"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)] mb-1">
        {isEdit ? "Edit Product" : "Add Product"}
      </h2>
      <p className="text-sm text-[var(--color-text-secondary)] mb-6">
        {isEdit ? "Update the details for this product." : "Fill in the details to add a new product to your inventory."}
      </p>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Product Name"
            placeholder="e.g. Basmati Rice 5kg"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            error={errors.name}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="SKU"
              placeholder="e.g. GRN-0001"
              value={form.sku}
              onChange={(e) => update("sku", e.target.value)}
              error={errors.sku}
              className="font-mono-code"
            />
            <Select
              label="Category"
              placeholder="Select category"
              options={categories.map((c) => ({ label: c.name, value: String(c.id) }))}
              value={form.category_id}
              onChange={(e) => update("category_id", e.target.value)}
              error={errors.category_id}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Barcode"
              placeholder="e.g. 8901234567890"
              value={form.barcode}
              onChange={(e) => update("barcode", e.target.value)}
              className="font-mono-code"
            />
            <Input
              label="Brand"
              placeholder="e.g. India Gate"
              value={form.brand}
              onChange={(e) => update("brand", e.target.value)}
            />
          </div>

          <Textarea
            label="Description"
            placeholder="Short description of the product…"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />

          <Input
            label="Image URL"
            placeholder="https://example.com/product.jpg"
            value={form.image_url}
            onChange={(e) => update("image_url", e.target.value)}
            hint="Link to a product photo, shown in inventory and product detail views."
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Purchase Price (₹)"
              type="number"
              min="0"
              step="0.01"
              value={form.purchase_price}
              onChange={(e) => update("purchase_price", e.target.value)}
              error={errors.purchase_price}
            />
            <Input
              label="Selling Price (₹)"
              type="number"
              min="0"
              step="0.01"
              value={form.selling_price}
              onChange={(e) => update("selling_price", e.target.value)}
              error={errors.selling_price}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Quantity"
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) => update("quantity", e.target.value)}
              error={errors.quantity}
            />
            <Input
              label="Unit"
              placeholder="pcs, kg, box…"
              value={form.unit}
              onChange={(e) => update("unit", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Minimum Threshold"
              type="number"
              min="0"
              value={form.minimum_stock}
              onChange={(e) => update("minimum_stock", e.target.value)}
              error={errors.minimum_stock}
              hint="Alert below this"
            />
            <Input
              label="Maximum Stock"
              type="number"
              min="0"
              value={form.maximum_stock}
              onChange={(e) => update("maximum_stock", e.target.value)}
              hint="Used for reorder suggestions"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Manufacturing Date"
              type="date"
              value={form.manufacturing_date}
              onChange={(e) => update("manufacturing_date", e.target.value)}
            />
            <Input
              label="Expiry Date"
              type="date"
              value={form.expiry_date}
              onChange={(e) => update("expiry_date", e.target.value)}
            />
          </div>

          <Select
            label="Supplier"
            placeholder="Select supplier"
            options={suppliers.map((s) => ({ label: s.name, value: String(s.id) }))}
            value={form.supplier_id}
            onChange={(e) => update("supplier_id", e.target.value)}
            error={errors.supplier_id}
          />

          <Select
            label="Status"
            options={[
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
              { label: "Discontinued", value: "discontinued" },
            ]}
            value={form.status}
            onChange={(e) => update("status", e.target.value as ProductStatus)}
          />

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" icon={<Save size={16} />} isLoading={isSaving}>
              {isEdit ? "Save Changes" : "Add Product"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
