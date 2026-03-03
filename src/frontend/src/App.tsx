import { Toaster } from "@/components/ui/sonner";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  History,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  ShirtIcon,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import Dashboard from "./components/Dashboard";
import InventoryHistory from "./components/InventoryHistory";
import ProductForm from "./components/ProductForm";
import ProductList from "./components/ProductList";
import Reports from "./components/Reports";
import StockForm from "./components/StockForm";
import { useActor } from "./hooks/useActor";
import { useInitSampleData } from "./hooks/useQueries";

// ─── Page types ──────────────────────────────────────────────
export type PageName =
  | "dashboard"
  | "products"
  | "add_product"
  | "edit_product"
  | "inventory"
  | "stock_in"
  | "stock_out"
  | "reports";

interface NavItem {
  id: PageName;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "仪表板", icon: LayoutDashboard },
  { id: "products", label: "商品列表", icon: Package },
  { id: "add_product", label: "添加商品", icon: Plus },
  { id: "inventory", label: "库存记录", icon: History },
  { id: "stock_in", label: "入库", icon: ArrowDownToLine },
  { id: "stock_out", label: "出库", icon: ArrowUpFromLine },
  { id: "reports", label: "报表", icon: BarChart3 },
];

const NAV_OCID: Record<PageName, string> = {
  dashboard: "nav.dashboard.link",
  products: "nav.products.link",
  add_product: "nav.add_product.link",
  edit_product: "nav.products.link",
  inventory: "nav.inventory.link",
  stock_in: "nav.stock_in.link",
  stock_out: "nav.stock_out.link",
  reports: "nav.reports.link",
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageName>("dashboard");
  const [pageData, setPageData] = useState<Record<string, unknown>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { actor, isFetching } = useActor();
  const initMutation = useInitSampleData();

  // Initialize sample data once actor is ready
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally run once when actor connects
  useEffect(() => {
    if (actor && !isFetching) {
      initMutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, isFetching]);

  const navigate = useCallback(
    (page: PageName, data?: Record<string, unknown>) => {
      setCurrentPage(page);
      setPageData(data ?? {});
      setSidebarOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [],
  );

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard navigate={navigate} />;
      case "products":
        return <ProductList navigate={navigate} />;
      case "add_product":
        return <ProductForm mode="add" navigate={navigate} />;
      case "edit_product":
        return (
          <ProductForm
            mode="edit"
            productId={pageData.productId as bigint | undefined}
            navigate={navigate}
          />
        );
      case "inventory":
        return <InventoryHistory />;
      case "stock_in":
        return <StockForm type="in" />;
      case "stock_out":
        return <StockForm type="out" />;
      case "reports":
        return <Reports />;
      default:
        return <Dashboard navigate={navigate} />;
    }
  };

  // Active page for sidebar highlight (edit_product highlights products)
  const activePage = currentPage === "edit_product" ? "products" : currentPage;

  return (
    <div className="min-h-screen flex bg-background">
      {/* ─── Mobile overlay ──────────────────── */}
      {sidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="关闭侧边栏"
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
        />
      )}

      {/* ─── Sidebar ─────────────────────────── */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-30 flex flex-col
          w-[220px] bg-sidebar border-r border-sidebar-border
          transition-transform duration-200 ease-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-5 border-b border-sidebar-border">
          <div className="p-1.5 rounded-lg bg-sidebar-primary/20">
            <ShirtIcon className="w-5 h-5 text-sidebar-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-sidebar-foreground leading-none">
              服装库存管理
            </p>
            <p className="text-[10px] text-sidebar-foreground/50 mt-0.5">
              Inventory System
            </p>
          </div>
          {/* Mobile close */}
          <button
            type="button"
            className="ml-auto lg:hidden p-1 rounded text-sidebar-foreground/60 hover:text-sidebar-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/35 px-3 pt-2 pb-1.5">
            主菜单
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                type="button"
                key={item.id}
                className={`sidebar-nav-item w-full ${isActive ? "active" : ""}`}
                onClick={() => navigate(item.id)}
                data-ocid={NAV_OCID[item.id]}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <p className="text-[10px] text-sidebar-foreground/35 leading-relaxed">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sidebar-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </aside>

      {/* ─── Main content ────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-10 h-14 flex items-center border-b border-border bg-background/90 backdrop-blur-sm px-4 lg:px-6 gap-3">
          {/* Mobile menu button */}
          <button
            type="button"
            className="lg:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb / page title */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">服装库存管理</span>
            <span className="text-muted-foreground/50">/</span>
            <span className="font-medium text-foreground">
              {NAV_ITEMS.find((n) => n.id === activePage)?.label ??
                (currentPage === "edit_product" ? "编辑商品" : "")}
            </span>
          </div>

          {/* Loading indicator */}
          {(isFetching || initMutation.isPending) && (
            <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
              <div className="w-3.5 h-3.5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <span className="hidden sm:block">连接中...</span>
            </div>
          )}
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">{renderPage()}</main>
      </div>

      <Toaster position="top-right" richColors />
    </div>
  );
}
