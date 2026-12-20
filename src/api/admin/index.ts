import api from "../index";

export interface PricingSuggestion {
  product_id: number;
  title: string;
  original_price: number;
  suggested_price: number;
  discount_percent: number;
  stock: number;
  sold_last_30_days: number;
  reason: string;
}

export interface TopSellingProduct {
  product_id: number;
  title: string;
  total_sold: number;
}

export interface AdminAnalyticsOverview {
  total_orders: number;
  completed_orders: number;
  pending_orders: number;
  total_revenue: number;
  revenue_last_30_days: number;
  units_sold: number;
  top_products: TopSellingProduct[];
}

export interface DailySales {
  date: string;
  orders: number;
  revenue: number;
}

export interface AdminSalesAnalytics {
  period_days: number;
  start_date: string;
  end_date: string;
  daily_sales: DailySales[];
}

export const salesPeriods = [7, 30, 90, 365] as const;

export type SalesPeriod = (typeof salesPeriods)[number];

export const getAdminPricingSuggestions = async (
  signal?: AbortSignal,
): Promise<PricingSuggestion[]> => {
  const response = await api.get<PricingSuggestion[]>(
    "/admin/dynamic-pricing/products",
    { signal, timeout: 30000 },
  );

  return response.data;
};

export const getAdminAnalyticsOverview = async (
  signal?: AbortSignal,
): Promise<AdminAnalyticsOverview> => {
  const response = await api.get<AdminAnalyticsOverview>(
    "/admin/analytics/overview",
    { signal, timeout: 30000 },
  );

  return response.data;
};

export const getAdminSalesAnalytics = async (
  days: SalesPeriod = 30,
  signal?: AbortSignal,
): Promise<AdminSalesAnalytics> => {
  const response = await api.get<AdminSalesAnalytics>(
    "/admin/analytics/sales",
    { params: { days }, signal, timeout: 30000 },
  );

  return response.data;
};
