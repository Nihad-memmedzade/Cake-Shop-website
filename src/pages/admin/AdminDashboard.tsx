import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import {
  getAdminAnalyticsOverview,
  getAdminPricingSuggestions,
  getAdminSalesAnalytics,
  type AdminAnalyticsOverview,
  type AdminSalesAnalytics,
  type PricingSuggestion,
  type SalesPeriod,
} from "@/api/admin";

import style from "./admin.module.scss";
import SalesChart from "./SalesChart";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

type DashboardStatus =
  "loading" | "success" | "unauthorized" | "forbidden" | "error";

export default function AdminDashboard() {
  const [products, setProducts] = useState<PricingSuggestion[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalyticsOverview | null>(
    null,
  );
  const [status, setStatus] = useState<DashboardStatus>("loading");
  const [salesDays, setSalesDays] = useState<SalesPeriod>(30);
  const [sales, setSales] = useState<AdminSalesAnalytics | null>(null);
  const [salesStatus, setSalesStatus] = useState<
    "loading" | "success" | "error"
  >("loading");
  const [search, setSearch] = useState("");
  const [activeSection, setActiveSection] = useState<"overview" | "pricing">(
    "overview",
  );

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        setStatus("loading");

        const [pricingData, analyticsData] = await Promise.all([
          getAdminPricingSuggestions(controller.signal),
          getAdminAnalyticsOverview(controller.signal),
        ]);

        if (controller.signal.aborted) return;

        setProducts(pricingData);
        setAnalytics(analyticsData);
        setStatus("success");
      } catch (error) {
        if (controller.signal.aborted) return;

        if (axios.isAxiosError(error)) {
          if (error.response?.status === 401) {
            setStatus("unauthorized");
            return;
          }

          if (error.response?.status === 403) {
            setStatus("forbidden");
            return;
          }
        }

        setStatus("error");
      }
    };

    void loadDashboard();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (status !== "success") return;

    const controller = new AbortController();

    const loadSales = async () => {
      setSalesStatus("loading");
      setSales(null);

      try {
        const result = await getAdminSalesAnalytics(
          salesDays,
          controller.signal,
        );
        if (controller.signal.aborted) return;

        setSales(result);
        setSalesStatus("success");
      } catch {
        if (controller.signal.aborted) return;
        setSalesStatus("error");
      }
    };

    void loadSales();

    return () => controller.abort();
  }, [salesDays, status]);

  const statistics = useMemo(() => {
    const totalProducts = products.length;

    const totalStock = products.reduce(
      (sum, product) => sum + product.stock,
      0,
    );

    const soldLast30Days = products.reduce(
      (sum, product) => sum + product.sold_last_30_days,
      0,
    );

    const discountedProducts = products.filter(
      (product) => product.discount_percent > 0,
    ).length;

    return {
      totalProducts,
      totalStock,
      soldLast30Days,
      discountedProducts,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) =>
      product.title.toLowerCase().includes(normalizedSearch),
    );
  }, [products, search]);

  if (status === "loading") {
    return (
      <div className={style.statusPage}>
        <div className={style.loader} />
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  if (status === "unauthorized") {
    return (
      <div className={style.statusPage}>
        <h2>Authentication Required</h2>
        <p>Please log in with your administrator account.</p>
        <Link to="/" className={style.primaryButton}>
          Back to Home
        </Link>
      </div>
    );
  }

  if (status === "forbidden") {
    return (
      <div className={style.statusPage}>
        <h2>Access Denied</h2>
        <p>You do not have permission to access this dashboard.</p>
        <Link to="/" className={style.primaryButton}>
          Back to Home
        </Link>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className={style.statusPage}>
        <h2>Something went wrong</h2>
        <p>Unable to load the admin dashboard.</p>
        <button
          type="button"
          className={style.primaryButton}
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={style.admin}>
      <aside className={style.sidebar}>
        <div className={style.brand}>
          <span className={style.brandIcon}>🍰</span>

          <div>
            <h2>Cake House</h2>
            <span>Admin Panel</span>
          </div>
        </div>

        <nav className={style.navigation}>
          <button
            type="button"
            className={
              activeSection === "overview"
                ? style.activeNavigation
                : style.navigationItem
            }
            onClick={() => setActiveSection("overview")}
          >
            <span>▦</span>
            Overview
          </button>

          <button
            type="button"
            className={
              activeSection === "pricing"
                ? style.activeNavigation
                : style.navigationItem
            }
            onClick={() => setActiveSection("pricing")}
          >
            <span>◇</span>
            Dynamic Pricing
          </button>
        </nav>

        <div className={style.sidebarFooter}>
          <Link to="/shop">← Back to Shop</Link>
        </div>
      </aside>

      <main className={style.main}>
        <header className={style.header}>
          <div>
            <span className={style.eyebrow}>CAKE HOUSE MANAGEMENT</span>

            <h1>
              {activeSection === "overview"
                ? "Dashboard Overview"
                : "Dynamic Pricing"}
            </h1>

            <p>
              {activeSection === "overview"
                ? "Track your orders, revenue, products and pricing performance."
                : "Review automated pricing suggestions for your products."}
            </p>
          </div>

          <div className={style.adminBadge}>
            <span className={style.onlineDot} />
            Administrator
          </div>
        </header>

        {activeSection === "overview" && (
          <>
            <h2 className={style.sectionTitle}>Sales &amp; Orders</h2>
            <section className={`${style.statsGrid} ${style.salesStatsGrid}`}>
              <div className={style.statCard}>
                <span className={style.statIcon}>💰</span>
                <p>Total Revenue</p>
                <h2>
                  {currencyFormatter.format(analytics?.total_revenue ?? 0)}
                </h2>
                <span>From completed sales</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>📅</span>
                <p>Revenue (Last 30 Days)</p>
                <h2>
                  {currencyFormatter.format(
                    analytics?.revenue_last_30_days ?? 0,
                  )}
                </h2>
                <span>Recent completed sales</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>🛒</span>
                <p>Total Orders</p>
                <h2>{analytics?.total_orders ?? 0}</h2>
                <span>All order statuses</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>✅</span>
                <p>Completed Orders</p>
                <h2>{analytics?.completed_orders ?? 0}</h2>
                <span>Completed, delivered or paid</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>⏳</span>
                <p>Pending Orders</p>
                <h2>{analytics?.pending_orders ?? 0}</h2>
                <span>Awaiting processing</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>📈</span>
                <p>Units Sold (All Time)</p>
                <h2>{analytics?.units_sold ?? 0}</h2>
                <span>From completed sales</span>
              </div>
            </section>

            <SalesChart
              data={sales?.daily_sales ?? []}
              days={salesDays}
              loading={salesStatus === "loading"}
              error={salesStatus === "error"}
              onDaysChange={setSalesDays}
            />

            <h2 className={style.sectionTitle}>Products &amp; Pricing</h2>
            <section className={style.statsGrid}>
              <div className={style.statCard}>
                <span className={style.statIcon}>🍰</span>
                <p>Total Products</p>
                <h2>{statistics.totalProducts}</h2>
                <span>Products in catalog</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>📦</span>
                <p>Available Stock</p>
                <h2>{statistics.totalStock}</h2>
                <span>Units currently in stock</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>📈</span>
                <p>Units Sold (30 Days)</p>
                <h2>{statistics.soldLast30Days}</h2>
                <span>From dynamic pricing data</span>
              </div>

              <div className={style.statCard}>
                <span className={style.statIcon}>🏷️</span>
                <p>Suggested Discounts</p>
                <h2>{statistics.discountedProducts}</h2>
                <span>Products eligible for discounts</span>
              </div>
            </section>

            <section className={`${style.tableCard} ${style.topProductsCard}`}>
              <div className={style.tableHeader}>
                <div>
                  <h2>Top-Selling Products</h2>
                  <p>Top 5 products by units sold in completed orders.</p>
                </div>
              </div>
              <div className={style.tableWrapper}>
                <table className={`${style.table} ${style.topProductsTable}`}>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Product</th>
                      <th>Units Sold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(analytics?.top_products ?? []).map((product, index) => (
                      <tr key={`${product.product_id}-${product.title}`}>
                        <td>#{index + 1}</td>
                        <td className={style.productName}>{product.title}</td>
                        <td className={style.suggestedPrice}>
                          {product.total_sold}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {analytics?.top_products.length === 0 && (
                  <p className={style.emptyState}>
                    No completed sales yet. Top products will appear here.
                  </p>
                )}
              </div>
            </section>

            <section className={style.welcomeCard}>
              <div>
                <span className={style.welcomeLabel}>
                  SMART STORE MANAGEMENT
                </span>

                <h2>
                  Make better pricing decisions
                  <br />
                  with Cake House.
                </h2>

                <p>
                  Explore product stock, recent sales and rule-based pricing
                  recommendations.
                </p>

                <button
                  type="button"
                  className={style.primaryButton}
                  onClick={() => setActiveSection("pricing")}
                >
                  Explore Dynamic Pricing →
                </button>
              </div>

              <div className={style.welcomeDecoration}>🍰</div>
            </section>
          </>
        )}

        <section className={style.tableCard}>
          <div className={style.tableHeader}>
            <div>
              <h2>
                {activeSection === "overview"
                  ? "Product Pricing Overview"
                  : "Dynamic Pricing Suggestions"}
              </h2>

              <p>
                Prices are suggestions only. No product prices are changed
                automatically.
              </p>
            </div>

            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={style.searchInput}
              aria-label="Search admin products"
            />
          </div>

          <div className={style.tableWrapper}>
            <table className={style.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Current Price</th>
                  <th>Suggested Price</th>
                  <th>Discount</th>
                  <th>Stock</th>
                  <th>Sold / 30 Days</th>
                  <th>Reason</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.product_id}>
                    <td className={style.productName}>{product.title}</td>

                    <td>${product.original_price.toFixed(2)}</td>

                    <td className={style.suggestedPrice}>
                      ${product.suggested_price.toFixed(2)}
                    </td>

                    <td>
                      <span
                        className={
                          product.discount_percent > 0
                            ? style.discountBadge
                            : style.neutralBadge
                        }
                      >
                        {product.discount_percent}%
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          product.stock <= 5
                            ? style.lowStock
                            : style.normalStock
                        }
                      >
                        {product.stock}
                      </span>
                    </td>

                    <td>{product.sold_last_30_days}</td>

                    <td className={style.reason}>{product.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredProducts.length === 0 && (
              <p className={style.emptyState}>No matching products found.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
