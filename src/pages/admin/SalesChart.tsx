import { useMemo, useState } from "react";

import { salesPeriods, type DailySales, type SalesPeriod } from "@/api/admin";
import style from "./admin.module.scss";

type ChartMetric = "revenue" | "orders";

interface SalesChartProps {
  data: DailySales[];
  days: SalesPeriod;
  loading: boolean;
  error: boolean;
  onDaysChange: (days: SalesPeriod) => void;
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export default function SalesChart({
  data,
  days,
  loading,
  error,
  onDaysChange,
}: SalesChartProps) {
  const [metric, setMetric] = useState<ChartMetric>("revenue");

  const chart = useMemo(() => {
    const values = data.map((day) => Math.max(0, Number(day[metric]) || 0));
    const highest = Math.max(0, ...values);

    const yMax =
      metric === "orders"
        ? Math.max(1, Math.ceil(highest))
        : Math.max(1, highest * 1.12);

    const tickCount = metric === "orders" ? Math.min(4, yMax) : 4;

    const width = 940;
    const left = 84;
    const right = 20;
    const top = 22;
    const bottom = 240;
    const plotWidth = width - left - right;
    const plotHeight = bottom - top;

    const points = values.map((value, index) => ({
      x: left + (index / Math.max(values.length - 1, 1)) * plotWidth,
      y: bottom - (value / yMax) * plotHeight,
      day: data[index],
    }));

    const line = points
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
      .join(" ");

    const area =
      points.length > 0
        ? `${line} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`
        : "";

    const tickIntervals = Math.min(6, Math.max(1, points.length - 1));

    const xTicks =
      points.length < 2
        ? points
        : Array.from(
            { length: tickIntervals + 1 },
            (_, i) =>
              points[Math.round((i * (points.length - 1)) / tickIntervals)],
          );

    const markers =
      days <= 30 ? points : points.filter((point) => point.day.orders > 0);

    const yTicks = Array.from({ length: tickCount + 1 }, (_, index) => {
      const fraction = index / tickCount;

      return {
        value: fraction * yMax,
        y: bottom - fraction * plotHeight,
      };
    });

    return {
      markers,
      line,
      area,
      xTicks,
      yTicks,
      highest,
      left,
      right,
      width,
      bottom,
    };
  }, [data, days, metric]);

  const totalRevenue = data.reduce((sum, day) => sum + day.revenue, 0);
  const totalOrders = data.reduce((sum, day) => sum + day.orders, 0);

  const yLabel = (value: number) =>
    metric === "revenue"
      ? `$${Number(value.toFixed(2))}`
      : String(Math.round(value));

  return (
    <section
      className={style.salesChartCard}
      aria-labelledby="sales-chart-heading"
    >
      <div className={style.salesChartHeader}>
        <div>
          <h2 id="sales-chart-heading">Sales Analytics</h2>

          <p>
            Daily revenue and number of completed orders.
            {!loading && !error && data.length > 0 && (
              <span>
                {" "}
                {data[0].date} – {data[data.length - 1].date} (UTC)
              </span>
            )}
          </p>
        </div>

        <div
          className={style.chartControls}
          role="group"
          aria-label="Sales period"
        >
          {salesPeriods.map((period) => (
            <button
              key={period}
              type="button"
              className={
                days === period ? style.chartActiveButton : style.chartButton
              }
              aria-pressed={days === period}
              onClick={() => onDaysChange(period)}
            >
              {period} days
            </button>
          ))}
        </div>
      </div>

      <div className={style.chartSummary}>
        <div>
          <span>Revenue in selected period</span>
          <strong>{loading || error ? "—" : money.format(totalRevenue)}</strong>
        </div>

        <div>
          <span>Completed orders</span>
          <strong>{loading || error ? "—" : totalOrders}</strong>
        </div>
      </div>

      <div
        className={style.chartMetricToggle}
        role="group"
        aria-label="Chart metric"
      >
        <button
          type="button"
          className={
            metric === "revenue" ? style.chartActiveButton : style.chartButton
          }
          aria-pressed={metric === "revenue"}
          onClick={() => setMetric("revenue")}
        >
          Revenue
        </button>

        <button
          type="button"
          className={
            metric === "orders" ? style.chartActiveButton : style.chartButton
          }
          aria-pressed={metric === "orders"}
          onClick={() => setMetric("orders")}
        >
          Orders
        </button>
      </div>

      {loading ? (
        <p className={style.chartFeedback} role="status">
          Loading sales data...
        </p>
      ) : error ? (
        <p className={style.chartFeedback} role="alert">
          Could not load the chart. Verify GET /admin/analytics/sales in
          Swagger.
        </p>
      ) : data.length === 0 ? (
        <p className={style.chartFeedback}>No sales data for this period.</p>
      ) : (
        <>
          <div className={style.chartCanvas}>
            <svg
              className={style.chartSvg}
              viewBox="0 0 940 286"
              role="img"
              aria-label={`${days}-day ${metric} trend. Revenue ${money.format(totalRevenue)}, completed orders ${totalOrders}.`}
            >
              <defs>
                <linearGradient
                  id="cake-house-sales-gradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#dc597b" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#dc597b" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {chart.yTicks.map((tick) => (
                <g key={tick.y}>
                  <line
                    x1={chart.left}
                    x2={chart.width - chart.right}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="#efe5e8"
                    strokeDasharray={tick.value === 0 ? undefined : "4 5"}
                  />

                  <text
                    x={chart.left - 12}
                    y={tick.y + 4}
                    textAnchor="end"
                    fill="#8c7a80"
                    fontSize="12"
                  >
                    {yLabel(tick.value)}
                  </text>
                </g>
              ))}

              {chart.area && (
                <path d={chart.area} fill="url(#cake-house-sales-gradient)" />
              )}

              {chart.line && (
                <path
                  d={chart.line}
                  fill="none"
                  stroke="#dc597b"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {chart.markers.map((point) => (
                <circle
                  key={point.day.date}
                  cx={point.x}
                  cy={point.y}
                  r={days === 7 ? 5 : 3.5}
                  fill="#dc597b"
                  stroke="#fff"
                  strokeWidth="1.5"
                >
                  <title>
                    {`${formatDate(point.day.date)}: ${money.format(point.day.revenue)} revenue, ${point.day.orders} completed orders`}
                  </title>
                </circle>
              ))}

              {chart.xTicks.map((point, index) => (
                <text
                  key={point.day.date}
                  x={point.x}
                  y={266}
                  textAnchor={
                    index === 0
                      ? "start"
                      : index === chart.xTicks.length - 1
                        ? "end"
                        : "middle"
                  }
                  fill="#8c7a80"
                  fontSize="12"
                >
                  {formatDate(point.day.date)}
                </text>
              ))}
            </svg>
          </div>

          {totalOrders === 0 ? (
            <p className={style.chartNote}>
              No completed sales in the selected period.
              {days < 365 && " Select a longer period to see earlier sales."}
            </p>
          ) : (
            <p className={style.chartNote}>
              Hover over a dot for daily details.
            </p>
          )}
        </>
      )}
    </section>
  );
}
