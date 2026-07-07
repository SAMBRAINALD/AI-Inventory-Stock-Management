import { useState, useRef, useEffect } from "react";
import { Menu, Search, Bell, ChevronDown, LogOut, User as UserIcon, Plus, Sun, Moon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

interface NavbarProps {
  onMenuClick: () => void;
  title: string;
}

export default function Navbar({ onMenuClick, title }: NavbarProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="h-16 shrink-0 border-b border-[var(--color-border)] bg-[var(--color-card)]/80 backdrop-blur-sm sticky top-0 z-20 flex items-center gap-4 px-4 lg:px-6">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      <h1 className="font-display font-semibold text-lg text-[var(--color-text-primary)] hidden sm:block">
        {title}
      </h1>

      <div className="flex-1 max-w-md ml-2 hidden md:block">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search products, suppliers…"
            className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] pl-9 pr-4 py-2 text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/30 focus:border-[var(--color-brand-500)] focus:bg-[var(--color-card)] transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 md:hidden" />

      <button
        onClick={() => navigate("/inventory/new")}
        className="hidden sm:inline-flex items-center gap-1.5 rounded-[10px] bg-[var(--color-brand-500)] text-white text-sm font-medium px-3.5 py-2 hover:bg-[var(--color-brand-600)] transition-colors"
      >
        <Plus size={16} />
        Add Product
      </button>

      <button
        onClick={toggleTheme}
        className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        aria-label="Toggle dark mode"
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      >
        {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
      </button>

      <button
        className="relative text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        aria-label="Notifications"
        onClick={() => navigate("/inventory?filter=low_stock")}
      >
        <Bell size={20} />
        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[var(--color-rose-600)] ring-2 ring-[var(--color-card)]" />
      </button>

      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-[var(--color-canvas)] transition-colors"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-brand-100)] text-[var(--color-brand-600)] font-display text-sm font-semibold">
            {user?.name?.charAt(0) ?? "U"}
          </span>
          <span className="hidden lg:block text-left leading-tight">
            <span className="block text-sm font-medium text-[var(--color-text-primary)]">{user?.name}</span>
            <span className="block text-xs text-[var(--color-text-muted)]">{user?.shop_name}</span>
          </span>
          <ChevronDown size={14} className="text-[var(--color-text-muted)] hidden lg:block" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-48 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg py-1.5 animate-[fade-in_0.12s_ease-out]">
            <div className="px-3.5 py-2 border-b border-[var(--color-border-soft)]">
              <p className="text-sm font-medium text-[var(--color-text-primary)]">{user?.name}</p>
              <p className="text-xs text-[var(--color-text-muted)] truncate">{user?.email}</p>
            </div>
            <button className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)]">
              <UserIcon size={15} /> Profile
            </button>
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-[var(--color-rose-600)] hover:bg-[var(--color-rose-50)]"
            >
              <LogOut size={15} /> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
