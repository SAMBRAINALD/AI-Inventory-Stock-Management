import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Truck, Mail, Phone } from "lucide-react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Table, { type Column } from "../../components/ui/Table";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/States";
import { supplierService, type SupplierFormValues } from "../../services/supplierService";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";
import type { Supplier } from "../../types";

const emptyForm: SupplierFormValues = {
  name: "",
  company: "",
  phone: "",
  email: "",
  address: "",
  gst_number: "",
};

export default function SuppliersPage() {
  const { showToast } = useToast();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState<SupplierFormValues>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof SupplierFormValues, string>>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = async () => {
    setStatus("loading");
    try {
      const data = await supplierService.list();
      setSuppliers(data);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () => suppliers.filter((s) => s.name.toLowerCase().includes(search.toLowerCase())),
    [suppliers, search]
  );

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setForm({
      name: s.name,
      company: s.company ?? "",
      phone: s.phone ?? "",
      email: s.email ?? "",
      address: s.address ?? "",
      gst_number: s.gst_number ?? "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Supplier name is required.";
    if (!form.phone?.trim()) next.phone = "Phone number is required.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setIsSaving(true);
    try {
      if (editing) {
        const updated = await supplierService.update(editing.id, form);
        setSuppliers((prev) => prev.map((s) => (s.id === editing.id ? updated : s)));
        showToast("success", "Supplier updated.");
      } else {
        const created = await supplierService.create(form);
        setSuppliers((prev) => [created, ...prev]);
        showToast("success", "Supplier added.");
      }
      setModalOpen(false);
    } catch (err) {
      showToast("error", getErrorMessage(err, "Couldn't save supplier. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await supplierService.remove(deleteTarget.id);
      setSuppliers((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      showToast("success", `${deleteTarget.name} was removed.`);
      setDeleteTarget(null);
    } catch (err) {
      showToast("error", getErrorMessage(err, "Couldn't delete supplier."));
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<Supplier>[] = [
    {
      header: "Supplier",
      key: "name",
      render: (s) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-600)] shrink-0">
            <Truck size={14} />
          </span>
          <div>
            <p className="font-medium text-[var(--color-text-primary)]">{s.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">{s.company}</p>
          </div>
        </div>
      ),
    },
    { header: "Phone", key: "phone" },
    { header: "Email", key: "email" },
    { header: "Address", key: "address", className: "text-[var(--color-text-secondary)] max-w-[220px] truncate" },
    { header: "Products Supplied", key: "products_supplied", render: (s) => s.products_supplied ?? 0 },
    {
      header: "",
      key: "actions",
      headerClassName: "text-right",
      className: "text-right",
      render: (s) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={() => openEdit(s)}
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] hover:text-[var(--color-brand-600)]"
            aria-label={`Edit ${s.name}`}
          >
            <Pencil size={15} />
          </button>
          <button
            onClick={() => setDeleteTarget(s)}
            className="p-2 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-rose-50)] hover:text-[var(--color-rose-600)]"
            aria-label={`Delete ${s.name}`}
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
          <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">Suppliers</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">{suppliers.length} suppliers connected to your shop</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openAdd}>
          Add Supplier
        </Button>
      </div>

      <Card>
        <div className="mb-4 max-w-sm">
          <Input
            placeholder="Search suppliers…"
            icon={<Search size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {status === "loading" && <LoadingState label="Loading suppliers…" />}
        {status === "error" && <ErrorState onRetry={load} />}
        {status === "ready" && filtered.length === 0 && (
          <EmptyState
            icon={<Truck size={20} />}
            title="No suppliers found"
            description="Add your first supplier to start linking products."
            action={
              <Button size="sm" icon={<Plus size={14} />} onClick={openAdd}>
                Add Supplier
              </Button>
            }
          />
        )}
        {status === "ready" && filtered.length > 0 && <Table columns={columns} data={filtered} rowKey={(s) => s.id} />}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Supplier" : "Add Supplier"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} isLoading={isSaving}>
              {editing ? "Save Changes" : "Add Supplier"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Supplier Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={errors.name}
          />
          <Input
            label="Company"
            value={form.company ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Phone"
              icon={<Phone size={15} />}
              value={form.phone ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              error={errors.phone}
            />
            <Input
              label="Email"
              icon={<Mail size={15} />}
              value={form.email ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={errors.email}
            />
          </div>
          <Input
            label="Address"
            value={form.address ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
          <Input
            label="GST Number (optional)"
            value={form.gst_number ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, gst_number: e.target.value }))}
          />
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Remove supplier?"
        description={`"${deleteTarget?.name}" will be removed from your suppliers list. Products linked to them will stay in inventory.`}
        confirmLabel="Remove"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
