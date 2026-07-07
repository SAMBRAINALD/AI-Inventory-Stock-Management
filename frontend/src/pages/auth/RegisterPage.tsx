import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, User, Store } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";
import type { RegisterRequest, ShopType } from "../../types";

const shopTypeOptions: { label: string; value: ShopType }[] = [
  { label: "Grocery Store", value: "grocery" },
  { label: "Vegetable Shop", value: "vegetable" },
  { label: "Supermarket", value: "supermarket" },
  { label: "Pharmacy", value: "pharmacy" },
  { label: "Electronics Shop", value: "electronics" },
  { label: "Bakery", value: "bakery" },
  { label: "Hardware Shop", value: "hardware" },
  { label: "Mobile Shop", value: "mobile" },
];

interface FormState {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  shop_name: string;
  shop_type: ShopType | "";
  role: RegisterRequest["role"];
}

type FormErrors = Partial<Record<keyof FormState, string>> & { form?: string };

const initialState: FormState = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  shop_name: "",
  shop_type: "",
  role: "admin",
};

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const update = (key: keyof FormState, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = "Full name is required.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 6) next.password = "Password must be at least 6 characters.";
    if (form.confirmPassword !== form.password) next.confirmPassword = "Passwords do not match.";
    if (!form.shop_name.trim()) next.shop_name = "Shop name is required.";
    if (!form.shop_type) next.shop_type = "Select your shop type.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setErrors({});
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        shop_name: form.shop_name,
        shop_type: form.shop_type as ShopType,
        role: form.role,
      });
      showToast("success", "Account created — welcome to AI Inventory Stock Database Management!");
      navigate("/", { replace: true });
    } catch (err) {
      setErrors({ form: getErrorMessage(err, "Unable to create account. Please try again.") });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="lg:hidden mb-8">
        <h2 className="font-display text-base font-bold tracking-tight text-[var(--color-text-primary)]">
          AI Inventory Stock Database Management
        </h2>
      </div>

      <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">Create your account</h2>
      <p className="text-sm text-[var(--color-text-secondary)] mt-1.5">
        Set up your shop and start tracking stock in minutes.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
        {errors.form && (
          <div className="rounded-[10px] bg-[var(--color-rose-50)] text-[var(--color-rose-600)] text-sm px-3.5 py-2.5">
            {errors.form}
          </div>
        )}

        <Input
          label="Full name"
          placeholder="Priya Sharma"
          icon={<User size={16} />}
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          error={errors.name}
          autoComplete="name"
        />
        <Input
          label="Email address"
          type="email"
          placeholder="you@yourshop.com"
          icon={<Mail size={16} />}
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          error={errors.email}
          autoComplete="email"
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            icon={<Lock size={16} />}
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            error={errors.password}
            autoComplete="new-password"
          />
          <Input
            label="Confirm password"
            type="password"
            placeholder="••••••••"
            icon={<Lock size={16} />}
            value={form.confirmPassword}
            onChange={(e) => update("confirmPassword", e.target.value)}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />
        </div>

        <Input
          label="Shop name"
          placeholder="Priya General Store"
          icon={<Store size={16} />}
          value={form.shop_name}
          onChange={(e) => update("shop_name", e.target.value)}
          error={errors.shop_name}
        />

        <Select
          label="Shop type"
          placeholder="Select your shop type"
          options={shopTypeOptions}
          value={form.shop_type}
          onChange={(e) => update("shop_type", e.target.value)}
          error={errors.shop_type}
        />

        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Role</label>
          <div className="grid grid-cols-2 gap-3">
            {(["admin", "employee"] as const).map((role) => (
              <button
                type="button"
                key={role}
                onClick={() => update("role", role)}
                className={`rounded-[var(--radius-control)] border px-4 py-2.5 text-sm font-medium capitalize transition-colors ${
                  form.role === role
                    ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)]"
                    : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)]"
                }`}
              >
                {role === "admin" ? "Admin" : "Staff"}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" fullWidth isLoading={isLoading} className="mt-2">
          Create account
        </Button>
      </form>

      <p className="text-sm text-[var(--color-text-secondary)] text-center mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-[var(--color-brand-600)] font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
