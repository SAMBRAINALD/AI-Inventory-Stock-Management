import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Boxes,
  Truck,
  AlertTriangle,
  XCircle,
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  PackagePlus,
  ChevronRight,
} from "lucide-react";
import Card, { StatCard } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import { LoadingState, ErrorState, EmptyState } from "../../components/ui/States";
import SalesTrendChart from "../../components/charts/SalesTrendChart";
import CategoryDonutChart from "../../components/charts/CategoryDonutChart";
import AiInsightCard from "../../components/ai/AiInsightCard";
import { dashboardService } from "../../services/dashboardService";
import { productService } from "../../services/productService";
import { formatCurrency, timeAgo } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";
import type { DashboardStats, ActivityItem, Product } from "../../types";

const activityStyles: Record<ActivityItem["type"], { icon: typeof ArrowUpRight; tone: string; bg: string; label: string }> = {
  incoming: { icon: ArrowUpRight, tone: "text-[var(--color-emerald-500)]", bg: "bg-[var(--color-emerald-50)]", label: "Restocked" },
  sold: { icon: ArrowDownRight, tone: "text-[var(--color-brand-600)]", bg: "bg-[var(--color-brand-50)]", label: "Sold" },
  damaged: { icon: XCircle, tone: "text-[var(--color-rose-600)]", bg: "bg-[var(--color-rose-50)]", label: "Damaged" },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [salesTrend, setSalesTrend] = useState<{ day: string; sales: number }[]>([]);
  const [categoryDist, setCategoryDist] = useState<{ name: string; value: number }[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");

  const load = async () => {
    setStatus("loading");
    try {
      const [s, a, trend, dist, prods] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getActivity(),
        dashboardService.getSalesTrend(),
        dashboardService.getCategoryDistribution(),
        productService.list(),
      ]);
      setStats(s);
      setActivity(a);
      setSalesTrend(trend);
      setCategoryDist(dist);
      setProducts(prods);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const lowStockProducts = products.filter((p) => p.stock_status !== "in_stock").slice(0, 5);

  if (status === "loading") return <LoadingState label="Loading dashboard…" />;
  if (status === "error" || !stats) return <ErrorState onRetry={load} />;

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="shelf-card relative overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-surface-dark)] text-white px-6 py-7 sm:px-8 flex items-center justify-between gap-6">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #fff 0px, #fff 2px, transparent 2px, transparent 6px)",
          }}
        />
        <div className="relative max-w-md">
          <p className="text-white/50 text-sm">Welcome back{user?.shop_name ? "," : ""}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
            {user?.shop_name ?? "Your shop"}
          </h2>
          <p className="text-white/60 text-sm mt-3 leading-relaxed">
            Your stock is worth{" "}
            <span className="text-white font-medium">{formatCurrency(stats.inventory_value)}</span> right now,
            across {stats.total_products} products.
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Total Products" value={stats.total_products} icon={<Boxes size={19} />} tone="brand" />
        <StatCard label="Total Suppliers" value={stats.total_suppliers} icon={<Truck size={19} />} tone="ink" />
        <StatCard label="Low Stock Items" value={stats.low_stock_items} icon={<AlertTriangle size={19} />} tone="amber" />
        <StatCard label="Out of Stock" value={stats.out_of_stock_items} icon={<XCircle size={19} />} tone="rose" />
        <StatCard
          label="Inventory Value"
          value={formatCurrency(stats.inventory_value)}
          icon={<IndianRupee size={19} />}
          tone="emerald"
          trend="+4.2%"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* AI Assistant */}
        <AiInsightCard className="xl:col-span-1 xl:order-3" />

        {/* Sales trend */}
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h3 className="font-display font-semibold text-[var(--color-text-primary)]">Sales this week</h3>
              <p className="text-sm text-[var(--color-text-secondary)]">Daily revenue across all categories</p>
            </div>
            <Badge tone="success">+8.4% vs last week</Badge>
          </div>
          <SalesTrendChart data={salesTrend} />
        </Card>

        {/* Category distribution */}
        <Card>
          <h3 className="font-display font-semibold text-[var(--color-text-primary)] mb-1">Stock by category</h3>
          <p className="text-sm text-[var(--color-text-secondary)] mb-2">Product count per category</p>
          <CategoryDonutChart data={categoryDist} />
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent activity */}
        <Card className="xl:col-span-2" noPadding>
          <div className="flex items-center justify-between px-5 pt-5 pb-1">
            <h3 className="font-display font-semibold text-[var(--color-text-primary)]">Recent stock activity</h3>
            <Link to="/stock-update" className="text-sm text-[var(--color-brand-600)] font-medium flex items-center gap-0.5 hover:underline">
              Update stock <ChevronRight size={14} />
            </Link>
          </div>
          {activity.length === 0 ? (
            <EmptyState title="No recent activity" description="Stock movements will show up here." />
          ) : (
            <ul className="divide-y divide-[var(--color-border-soft)] px-5 pb-3">
              {activity.map((item) => {
                const style = activityStyles[item.type];
                const Icon = style.icon;
                return (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-full shrink-0 ${style.bg} ${style.tone}`}>
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">{item.product_name}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">
                        {style.label} · {item.quantity} units · {timeAgo(item.timestamp)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Low stock alerts */}
        <Card noPadding>
          <div className="flex items-center justify-between px-5 pt-5 pb-1">
            <h3 className="font-display font-semibold text-[var(--color-text-primary)]">Low stock alerts</h3>
            <Link to="/inventory" className="text-sm text-[var(--color-brand-600)] font-medium flex items-center gap-0.5 hover:underline">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <EmptyState
              icon={<PackagePlus size={20} />}
              title="All stocked up"
              description="No products need attention right now."
            />
          ) : (
            <ul className="divide-y divide-[var(--color-border-soft)] px-5 pb-3">
              {lowStockProducts.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--color-text-primary)] truncate">{p.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {p.quantity} / {p.minimum_stock} {p.unit} threshold
                    </p>
                  </div>
                  <Badge tone={p.stock_status === "out_of_stock" ? "danger" : "warning"} dot>
                    {p.stock_status === "out_of_stock" ? "Out" : "Low"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
