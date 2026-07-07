import { NavLink } from "react-router-dom";
import {
  LayoutGrid,
  Boxes,
  Truck,
  ArrowLeftRight,
  FileBarChart2,
  Sparkles,
  X,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/inventory", label: "Inventory", icon: Boxes },
  { to: "/suppliers", label: "Suppliers", icon: Truck },
  { to: "/stock-update", label: "Stock Update", icon: ArrowLeftRight },
  { to: "/reports", label: "Reports", icon: FileBarChart2 },
  { to: "/ai-assistant", label: "AI Assistant", icon: Sparkles },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        style={{ boxShadow: "var(--shadow-shelf-lg)" }}
        className={`fixed z-40 inset-y-0 left-0 w-64 shrink-0 bg-[var(--color-surface-dark)] text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10">
          <div className="min-w-0">
            <p className="text-sm font-bold leading-snug tracking-tight text-white">
              AI Inventory Stock Database Management
            </p>
          </div>
          <button onClick={onClose} className="lg:hidden text-white/60 hover:text-white shrink-0" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-[var(--color-brand-500)] transition-opacity ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <item.icon size={18} strokeWidth={2} />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="rounded-[12px] bg-white/5 px-3.5 py-3">
            <p className="text-xs text-white/50 leading-relaxed">
              Ask the AI Assistant "what should I restock this week?" for instant answers.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
