import { useState, type FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../utils/errors";

interface FormErrors {
  email?: string;
  password?: string;
  form?: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    else if (password.length < 4) next.password = "Password must be at least 4 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    setErrors({});
    try {
      await login({ email, password });
      showToast("success", "Welcome back!");
      const dest = (location.state as { from?: Location })?.from?.pathname ?? "/";
      navigate(dest, { replace: true });
    } catch (err) {
      setErrors({ form: getErrorMessage(err, "Unable to sign in. Please try again.") });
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

      <h2 className="font-display text-2xl font-semibold text-[var(--color-text-primary)]">Welcome back</h2>
      <p className="text-sm text-[var(--color-text-secondary)] mt-1.5">
        Sign in to manage your shop's inventory.
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
        {errors.form && (
          <div className="rounded-[10px] bg-[var(--color-rose-50)] text-[var(--color-rose-600)] text-sm px-3.5 py-2.5">
            {errors.form}
          </div>
        )}
        <Input
          label="Email address"
          type="email"
          placeholder="you@yourshop.com"
          icon={<Mail size={16} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          icon={<Lock size={16} />}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoComplete="current-password"
        />

        <div className="flex items-center justify-between text-sm pt-1">
          <label className="flex items-center gap-2 text-[var(--color-text-secondary)]">
            <input type="checkbox" className="rounded border-[var(--color-border)] text-[var(--color-brand-500)] focus:ring-[var(--color-brand-500)]" />
            Remember me
          </label>
          <button type="button" className="text-[var(--color-brand-600)] font-medium hover:underline">
            Forgot password?
          </button>
        </div>

        <Button type="submit" fullWidth isLoading={isLoading}>
          Sign in
        </Button>
      </form>

      <p className="text-sm text-[var(--color-text-secondary)] text-center mt-6">
        Don't have an account?{" "}
        <Link to="/register" className="text-[var(--color-brand-600)] font-medium hover:underline">
          Create one
        </Link>
      </p>

      <p className="text-xs text-[var(--color-text-muted)] text-center mt-8">
        Demo mode — enter any email and a password of 4+ characters to sign in.
      </p>
    </AuthLayout>
  );
}
