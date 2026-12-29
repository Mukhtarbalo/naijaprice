import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, BarChart3, Sparkles } from "lucide-react";
import {
  money,
  SAMPLE_HISTORY_POINTS,
  type Product,
} from "@/data/priceLensData";

type ForecastApiRow = {
  id: number;
  product: string;
  market: string;
  unit: string;
  date: string;
  predictedPrice: number;
  lowerBound: number;
  upperBound: number;
  model: string;
};

type Props = {
  products: Product[];
};

export function MarketInsights({ products }: Props) {
  const [selectedProduct, setSelectedProduct] = useState(products[0]?.name ?? "Local rice");
  const [liveForecasts, setLiveForecasts] = useState<ForecastApiRow[] | null>(null);
  const [loadingForecasts, setLoadingForecasts] = useState(false);

  useEffect(() => {
    let active = true;
    const loadForecasts = async () => {
      setLoadingForecasts(true);
      try {
        const res = await fetch(`/api/forecasts?days=14&product=${encodeURIComponent(selectedProduct)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { forecasts?: ForecastApiRow[] };
        if (active && Array.isArray(data.forecasts) && data.forecasts.length > 0) {
          setLiveForecasts(data.forecasts);
        }
      } catch {
        // Fallback to sample estimates when backend or DB is not connected
      } finally {
        if (active) setLoadingForecasts(false);
      }
    };
    loadForecasts();
    return () => {
      active = false;
    };
  }, [selectedProduct]);

  const activeProduct = products.find((p) => p.name === selectedProduct) ?? products[0];
  const barData = activeProduct
    ? activeProduct.prices.map((p) => ({
        market: p.market.replace(" Market", "").replace(" Model", ""),
        price: p.price,
        change: p.change,
      }))
    : [];

  const trendData =
    liveForecasts && liveForecasts.length > 0
      ? liveForecasts.map((row) => ({
          label: row.date.slice(5),
          predicted: row.predictedPrice,
          lower: row.lowerBound,
          upper: row.upperBound,
        }))
      : SAMPLE_HISTORY_POINTS;

  const usingLiveForecast = Boolean(liveForecasts && liveForecasts.length > 0);

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
      <section className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold">Price trend & estimated outlook</h3>
            <p className="mt-1 text-xs text-[#7d887f]">
              {usingLiveForecast
                ? `Model output from /api/forecasts (${liveForecasts?.[0]?.model})`
                : "Illustrative historical sample & simple estimated trend"}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#fff5df] px-2.5 py-1 text-[10px] font-extrabold text-[#94671d]">
            <Sparkles size={12} />
            {usingLiveForecast ? "ESTIMATE (API)" : "SAMPLE + ESTIMATE"}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-[#52675a]" htmlFor="insights-product">
            Commodity:
          </label>
          <select
            id="insights-product"
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="h-9 rounded-xl border border-[#e7e9e1] bg-[#fcfcf9] px-3 text-xs font-semibold outline-none focus:border-[#16835b]"
          >
            {products.map((p) => (
              <option key={p.id} value={p.name}>
                {p.icon} {p.name} ({p.unit})
              </option>
            ))}
          </select>
          {loadingForecasts && (
            <span className="text-[11px] font-medium text-[#7d887f]">Checking forecasts…</span>
          )}
        </div>

        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {usingLiveForecast ? (
              <LineChart data={trendData} margin={{ top: 8, right: 12, left: 6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceee6" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#718074" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#718074" }}
                  tickFormatter={(v) => `₦${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip formatter={(value: number) => money(value)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="predicted"
                  name="Predicted price"
                  stroke="#147b55"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="upper"
                  name="Upper bound"
                  stroke="#e6a43b"
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="lower"
                  name="Lower bound"
                  stroke="#94b5a0"
                  strokeDasharray="4 4"
                  dot={false}
                />
              </LineChart>
            ) : (
              <LineChart data={trendData} margin={{ top: 8, right: 12, left: 6, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceee6" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#718074" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#718074" }}
                  tickFormatter={(v) => `₦${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip formatter={(value: number) => money(value)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="rice"
                  name="Local rice (sample)"
                  stroke="#147b55"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="forecast"
                  name="Estimated outlook*"
                  stroke="#e6a43b"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  dot={{ r: 3 }}
                  connectNulls
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#f7f6f0] p-3 text-xs leading-5 text-[#718074]">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-[#c58b2a]" />
          <span>
            {usingLiveForecast
              ? "Forecast values are statistical estimates generated from stored market submissions, not guaranteed future prices."
              : "This chart shows illustrative sample data (*estimated trend) for demonstration. Connect a PostgreSQL database and run ml/forecast.py to populate model-backed forecasts."}
          </span>
        </p>
      </section>

      <section className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
        <h3 className="text-lg font-extrabold">Market comparison</h3>
        <p className="mt-1 text-xs text-[#7d887f]">
          {activeProduct
            ? `${activeProduct.name} · sample price per ${activeProduct.unit}`
            : "Indicative sample prices"}
        </p>

        <div className="mt-5 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eceee6" />
              <XAxis dataKey="market" tick={{ fontSize: 11, fill: "#718074" }} />
              <YAxis
                tick={{ fontSize: 11, fill: "#718074" }}
                tickFormatter={(v) => `₦${Math.round(Number(v) / 1000)}k`}
              />
              <Tooltip formatter={(value: number) => money(value)} />
              <Bar dataKey="price" name="Sample price" fill="#147b55" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-5 rounded-xl bg-[#eaf4e9] p-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#21633f]">
            <BarChart3 size={15} /> Shopping tip
          </div>
          <p className="mt-1 text-xs leading-5 text-[#617967]">
            Always factor in transport cost and exact unit sizes before switching markets for a single item.
          </p>
        </div>
      </section>
    </div>
  );
}
