import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/inventory": "Inventory",
  "/suppliers": "Suppliers",
  "/stock-update": "Stock Update",
  "/reports": "Reports",
  "/ai-assistant": "AI Assistant",
};

function resolveTitle(pathname: string) {
  if (titles[pathname]) return titles[pathname];
  if (pathname.startsWith("/inventory/new")) return "Add Product";
  if (pathname.startsWith("/inventory/") && pathname.endsWith("/edit")) return "Edit Product";
  if (pathname.startsWith("/inventory/")) return "Product Details";
  return "AI Inventory Stock Database Management";
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex h-screen bg-[var(--color-canvas)] overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title={resolveTitle(location.pathname)} />
        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
