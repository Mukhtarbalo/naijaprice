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
import { AlertTriangle, BarChart3, ShieldCheck, Sparkles } from "lucide-react";
import {
  getPriceIntelligence,
  money,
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

const RATING_STYLE: Record<string, string> = {
  "Excellent Deal": "bg-[#147b55] text-white",
  "Good Deal": "bg-[#dff1dc] text-[#147b55]",
  "Fair Price": "bg-[#eef1ec] text-[#455a4c]",
  Expensive: "bg-[#fff1db] text-[#94671d]",
  Overpriced: "bg-[#fff0ec] text-[#a34b3d]",
};

export function MarketInsights({ products }: Props) {
  const [selectedProduct, setSelectedProduct] = useState(products[0]?.name ?? "Local rice");
  const [liveForecasts, setLiveForecasts] = useState<ForecastApiRow[] | null>(null);
  const [loadingForecasts, setLoadingForecasts] = useState(false);

  useEffect(() => {
    let active = true;
    const loadForecasts = async () => {
      setLoadingForecasts(true);
      setLiveForecasts(null);
      try {
        const res = await fetch(
          `/api/forecasts?days=14&product=${encodeURIComponent(selectedProduct)}`,
        );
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
  const intel = getPriceIntelligence(activeProduct);

  const barData = activeProduct.prices.map((p) => ({
    market: p.market.replace(" Market", "").replace(" Model", ""),
    price: p.price,
    change: p.change,
  }));

  const usingLiveForecast = Boolean(liveForecasts && liveForecasts.length > 0);
  const trendData = usingLiveForecast
    ? liveForecasts!.map((row) => ({
        label: row.date.slice(5),
        predicted: row.predictedPrice,
        lower: row.lowerBound,
        upper: row.upperBound,
      }))
    : [
        ...activeProduct.history.map((h, idx, arr) => ({
          label: h.month,
          price: h.price,
          forecast: idx === arr.length - 1 ? h.price : (null as number | null),
        })),
        {
          label: "Jul*",
          price: null as number | null,
          forecast: Math.round(
            activeProduct.history[activeProduct.history.length - 1].price * 0.985,
          ),
        },
        {
          label: "Aug*",
          price: null as number | null,
          forecast: Math.round(
            activeProduct.history[activeProduct.history.length - 1].price * 0.972,
          ),
        },
      ];

  return (
    <div className="mt-6 space-y-5">
      {/* NaijaPrice Price Intelligence Score */}
      <section className="rounded-[22px] border border-[#dce6da] bg-[#eff6ec] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#147b55]">
              <ShieldCheck size={14} /> NaijaPrice Price Intelligence Score
            </div>
            <h3 className="mt-1 text-xl font-extrabold text-[#1d392b]">
              {activeProduct.icon} {activeProduct.name} · per {activeProduct.unit}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              id="insights-product"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="h-9 rounded-xl border border-[#cbdcc8] bg-white px-3 text-xs font-semibold outline-none focus:border-[#16835b]"
            >
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.icon} {p.name}
                </option>
              ))}
            </select>
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-extrabold ${
                RATING_STYLE[intel.rating] ?? RATING_STYLE["Fair Price"]
              }`}
            >
              {intel.rating}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-white p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#7d887f]">Best price</div>
            <div className="mt-1 text-lg font-extrabold text-[#147b55]">
              {money(intel.best.price)}
            </div>
            <div className="text-[10px] text-[#7d887f]">{intel.best.market}</div>
          </div>
          <div className="rounded-xl bg-white p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#7d887f]">Market average</div>
            <div className="mt-1 text-lg font-extrabold text-[#1d392b]">{money(intel.avg)}</div>
            <div className="text-[10px] text-[#147b55]">
              {Math.abs(intel.diffPct)}% {intel.diffPct <= 0 ? "cheaper" : "higher"} than avg
            </div>
          </div>
          <div className="rounded-xl bg-white p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#7d887f]">Cheapest recorded</div>
            <div className="mt-1 text-lg font-extrabold text-[#1d392b]">
              {money(intel.lowestRecorded)}
            </div>
            <div className="text-[10px] text-[#7d887f]">Sample 6-month history</div>
          </div>
          <div className="rounded-xl bg-white p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#7d887f]">Potential savings</div>
            <div className="mt-1 text-lg font-extrabold text-[#94671d]">
              {money(intel.savings)}
            </div>
            <div className="text-[10px] text-[#7d887f]">vs. {intel.high.market}</div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <section className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold">Price history & estimated trend</h3>
              <p className="mt-1 text-xs text-[#7d887f]">
                {usingLiveForecast
                  ? `Model output from /api/forecasts (${liveForecasts?.[0]?.model})`
                  : `${activeProduct.name} 6-month sample history + simple trend estimate*`}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#fff5df] px-2.5 py-1 text-[10px] font-extrabold text-[#94671d]">
              <Sparkles size={12} />
              {usingLiveForecast ? "ESTIMATE (API)" : "SAMPLE + ESTIMATE"}
            </span>
          </div>

          {loadingForecasts && (
            <p className="mt-2 text-[11px] font-medium text-[#7d887f]">
              Checking `/api/forecasts`…
            </p>
          )}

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
                    dataKey="price"
                    name={`${activeProduct.name} (sample)`}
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
                ? "Forecast values are statistical estimates from stored market submissions, not guaranteed future prices."
                : "Chart shows illustrative sample history (*estimated outlook). Connect Neon PostgreSQL and run ml/forecast.py to generate model-backed forecasts."}
            </span>
          </p>
        </section>

        <section className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
          <h3 className="text-lg font-extrabold">Hyperlocal market prices</h3>
          <p className="mt-1 text-xs text-[#7d887f]">
            {activeProduct.name} · per {activeProduct.unit}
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
              Compare full basket totals including transport cost in the <b>My basket</b> tab before
              switching markets.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
