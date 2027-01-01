import {
  Bell,
  Clock,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  TrendingDown,
  TrendingUp,
  X,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  getPriceConfidence,
  getPriceIntelligence,
  money,
  type Product,
} from "@/data/priceLensData";

type Props = {
  product: Product;
  onClose: () => void;
  onAddToBasket: (productName: string) => void;
  onSetAlert: (productName: string) => void;
};

function dealBadge(diffPct: number) {
  if (diffPct <= -2) {
    return { dot: "bg-[#147b55]", bg: "bg-[#eaf5e9] text-[#147b55]", label: "Good Deal" };
  }
  if (diffPct >= 2) {
    return { dot: "bg-[#c0392b]", bg: "bg-[#fdecea] text-[#a33025]", label: "Expensive" };
  }
  return { dot: "bg-[#e6a43b]", bg: "bg-[#fff5df] text-[#94671d]", label: "Fair Price" };
}

const CONFIDENCE_STYLE: Record<"High" | "Medium" | "Low", string> = {
  High: "bg-[#eaf5e9] text-[#147b55]",
  Medium: "bg-[#fff5df] text-[#94671d]",
  Low: "bg-[#fdecea] text-[#a33025]",
};

export function ProductDetailModal({ product, onClose, onAddToBasket, onSetAlert }: Props) {
  const intel = getPriceIntelligence(product);
  const badge = dealBadge(intel.diffPct);
  const avgChange =
    product.prices.reduce((sum, p) => sum + p.change, 0) / Math.max(1, product.prices.length);
  const chartData = product.history.map((h) => ({ month: h.month, price: h.price }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#164e3a]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[24px] bg-white p-5 shadow-2xl sm:rounded-[24px] sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#f6f7f5] text-3xl">
              {product.icon}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-[#164e3a]">{product.name}</h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${badge.bg}`}
                >
                  <span className={`h-2 w-2 rounded-full ${badge.dot}`} />
                  {badge.label}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#66736a]">
                per {product.unit} · {product.category}
                {product.localNames.hausa && ` · ${product.localNames.hausa} (HA)`}
                {product.localNames.yoruba && ` · ${product.localNames.yoruba} (YO)`}
                {product.localNames.igbo && ` · ${product.localNames.igbo} (IG)`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-[#66736a] hover:bg-[#f6f7f5]"
            aria-label="Close product details"
          >
            <X size={20} />
          </button>
        </div>

        {/* NaijaPrice Intelligence Summary */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-[#f6f7f5] p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#66736a]">Average price</div>
            <div className="mt-1 text-base font-extrabold text-[#164e3a]">{money(intel.avg)}</div>
          </div>
          <div className="rounded-2xl bg-[#eaf5e9] p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#147b55]">Lowest price</div>
            <div className="mt-1 text-base font-extrabold text-[#147b55]">
              {money(intel.best.price)}
            </div>
          </div>
          <div className="rounded-2xl bg-[#f6f7f5] p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#66736a]">Highest price</div>
            <div className="mt-1 text-base font-extrabold text-[#164e3a]">
              {money(intel.high.price)}
            </div>
          </div>
          <div className="rounded-2xl bg-[#f6f7f5] p-3.5">
            <div className="text-[10px] font-bold uppercase text-[#66736a]">Price movement</div>
            <div
              className={`mt-1 inline-flex items-center gap-1 text-base font-extrabold ${
                avgChange > 0 ? "text-[#c0392b]" : "text-[#147b55]"
              }`}
            >
              {avgChange > 0 ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              {avgChange > 0 ? "+" : ""}
              {avgChange.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* 6-month history chart */}
        <div className="mt-5 rounded-2xl border border-[#e6e9e4] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#164e3a]">
              6-month price history (sample)
            </h3>
            <span className="rounded-full bg-[#fff5df] px-2.5 py-0.5 text-[10px] font-extrabold text-[#94671d]">
              DEMO DATA
            </span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 6, right: 10, left: 2, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceee6" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#66736a" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#66736a" }}
                  tickFormatter={(v) => `₦${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip formatter={(value: number) => money(value)} />
                <Line
                  type="monotone"
                  dataKey="price"
                  name={product.name}
                  stroke="#147b55"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Market breakdown with trust, source, last updated, confidence */}
        <div className="mt-5">
          <h3 className="mb-3 text-sm font-extrabold text-[#164e3a]">
            Market prices & trust indicators
          </h3>
          <div className="space-y-2.5">
            {[...product.prices]
              .sort((a, b) => a.price - b.price)
              .map((mp, idx) => {
                const conf = getPriceConfidence(mp);
                const sourceLabel =
                  mp.source ??
                  (mp.status === "Verified Price"
                    ? "Verified Market Reporter"
                    : mp.status === "Community Reported"
                      ? "Community Contributor"
                      : "Pending Field Check");
                return (
                  <div
                    key={mp.market}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                      idx === 0 ? "border-[#147b55] bg-[#f3faf2]" : "border-[#e6e9e4] bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold text-[#164e3a]">
                        <MapPin size={14} className="text-[#147b55]" />
                        <span>{mp.market}</span>
                        {idx === 0 && (
                          <span className="rounded-full bg-[#147b55] px-2 py-0.5 text-[9px] font-extrabold text-white">
                            CHEAPEST
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#66736a]">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck size={12} className="text-[#147b55]" /> {mp.status}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {mp.lastUpdated}
                        </span>
                        <span>Source: {sourceLabel}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-extrabold text-[#164e3a]">
                        {money(mp.price)}
                      </div>
                      <div className="mt-1 flex items-center justify-end gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${CONFIDENCE_STYLE[conf]}`}
                        >
                          {conf} confidence
                        </span>
                        <span
                          className={`text-[10px] font-bold ${
                            mp.change > 0 ? "text-[#c0392b]" : "text-[#147b55]"
                          }`}
                        >
                          {mp.change > 0 ? "+" : ""}
                          {mp.change}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            onClick={() => onAddToBasket(product.name)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#147b55] px-4 py-3 text-sm font-bold text-white hover:bg-[#0f6848]"
          >
            <ShoppingBasket size={16} /> Add to shopping basket
          </button>
          <button
            onClick={() => onSetAlert(product.name)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#dce6da] bg-white px-4 py-3 text-sm font-bold text-[#164e3a] hover:bg-[#f6f7f5]"
          >
            <Bell size={16} /> Set price alert
          </button>
        </div>

        <p className="mt-3 text-center text-[10px] text-[#7c877f]">
          Illustrative demonstration prices only. Always verify unit sizes and market quotes in
          person before travelling.
        </p>
      </div>
    </div>
  );
}
