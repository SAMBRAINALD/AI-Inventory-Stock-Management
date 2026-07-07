import type { ReactNode } from "react";
import { PackageCheck, BellRing, TrendingUp } from "lucide-react";
import Snowfall from "../components/illustrations/Snowfall";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dark min-h-screen w-full flex bg-[var(--color-canvas)] relative overflow-hidden">
      {/* Ambient snowfall across the whole login/register experience */}
      <Snowfall count={70} />

      {/* Brand / marketing panel */}
      <div className="hidden lg:flex lg:w-[46%] bg-[var(--color-surface-dark)] text-white flex-col justify-between p-12 relative overflow-hidden z-10">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #fff 0px, #fff 2px, transparent 2px, transparent 6px)",
          }}
        />
        <div className="relative">
          <h2 className="font-display text-lg font-bold tracking-tight">AI Inventory Stock Database Management</h2>

          <h1 className="font-display text-4xl font-semibold leading-tight mt-16 max-w-md tracking-tight">
            Every item counted. Every shelf accounted for.
          </h1>
          <p className="text-white/60 mt-4 max-w-sm text-[15px] leading-relaxed">
            One inventory system for grocery stores, pharmacies, electronics shops, bakeries,
            hardware stores and more — with AI that tells you what to restock before you run out.
          </p>
        </div>

        <div className="relative space-y-4">
          {[
            { icon: PackageCheck, text: "Real-time stock levels across every category" },
            { icon: BellRing, text: "Low-stock and out-of-stock alerts, automatically" },
            { icon: TrendingUp, text: "AI demand predictions for smarter restocking" },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-sm text-white/80">
              <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/10 shrink-0">
                <item.icon size={16} />
              </span>
              {item.text}
            </div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 relative z-10">
        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  );
}
