import { AlertTriangle, CheckCircle2, MapPin, Navigation, Route, Trash2 } from "lucide-react";
import {
  calculateBasketByMarket,
  cheapestPrice,
  money,
  type MarketDirectoryItem,
  type Product,
} from "@/data/priceLensData";

type Props = {
  basket: Record<string, number>;
  products: Product[];
  markets: MarketDirectoryItem[];
  userLocation: string;
  budget: number;
  setBudget: (n: number) => void;
  updateBasket: (name: string, qty: number) => void;
  onAddMore: () => void;
};

export function ConsumerBasket({
  basket,
  products,
  markets,
  userLocation,
  budget,
  setBudget,
  updateBasket,
  onAddMore,
}: Props) {
  const analysis = calculateBasketByMarket(basket, products, userLocation, markets);
  const { singleMarketOptions, bestSingle, worstSingle, split, recommendSplit } = analysis;
  const bestOptionTotal = recommendSplit ? split.total : bestSingle.total;
  const potentialSavings = Math.max(0, worstSingle.total - bestOptionTotal);
  const items = Object.entries(basket);

  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_.8fr]">
      <section className="rounded-[22px] border border-[#ebe9df] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold">Smart Shopping Basket & Optimizer</h3>
            <p className="mt-1 text-sm text-[#7d887f]">
              Compares single-market vs. split-market totals including estimated transport from{" "}
              <b>{userLocation}</b>.
            </p>
          </div>
          {potentialSavings > 0 && (
            <span className="rounded-full bg-[#eaf5e9] px-3 py-1.5 text-xs font-extrabold text-[#147b55]">
              Save up to {money(potentialSavings)}
            </span>
          )}
        </div>

        <div className="mt-4 divide-y divide-[#efefe9]">
          {items.map(([name, qty]) => {
            const p = products.find((x) => x.name === name);
            if (!p) return null;
            const best = cheapestPrice(p);
            return (
              <div key={name} className="flex items-center gap-3 py-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f4f5ed] text-xl">
                  {p.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-extrabold">{name}</div>
                  <div className="text-xs text-[#839087]">
                    {p.unit} · lowest at {best.market} ({money(best.price)})
                  </div>
                </div>
                <div className="flex items-center rounded-lg border border-[#e7e9e1]">
                  <button
                    className="px-3 py-1.5 font-bold hover:bg-[#f4f5ed]"
                    onClick={() => updateBasket(name, qty - 1)}
                    aria-label={`Decrease ${name} quantity`}
                  >
                    −
                  </button>
                  <span className="min-w-6 text-center text-xs font-bold">{qty}</span>
                  <button
                    className="px-3 py-1.5 font-bold hover:bg-[#f4f5ed]"
                    onClick={() => updateBasket(name, qty + 1)}
                    aria-label={`Increase ${name} quantity`}
                  >
                    +
                  </button>
                </div>
                <div className="w-24 text-right text-sm font-extrabold">
                  {money(best.price * qty)}
                </div>
                <button
                  onClick={() => updateBasket(name, 0)}
                  className="p-1.5 text-[#9a9f99] hover:text-red-500"
                  aria-label={`Remove ${name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
          {items.length === 0 && (
            <p className="py-10 text-center text-sm text-[#839087]">
              Your basket is empty. Add essentials from the comparison list.
            </p>
          )}
        </div>

        <button
          onClick={onAddMore}
          className="mt-3 rounded-lg px-1 py-2 text-sm font-bold text-[#16835b] hover:underline"
        >
          + Add more essentials
        </button>

        {items.length > 0 && (
          <div className="mt-6 border-t border-[#eceee6] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#536b57]">
                <Route size={14} className="text-[#16835b]" />
                Market-to-Market Shopping Optimizer (with transport)
              </h4>
              <span className="rounded-full bg-[#fff5df] px-2.5 py-1 text-[10px] font-extrabold text-[#94671d]">
                EST. TRANSPORT INCLUDED
              </span>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {singleMarketOptions.map((entry, idx) => (
                <div
                  key={entry.market}
                  className={`rounded-xl border p-3.5 ${
                    !recommendSplit && idx === 0
                      ? "border-[#147b55] bg-[#eff6ec]"
                      : "border-[#e9ebe4] bg-[#fcfcf9]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#355342]">
                      <MapPin size={12} className="text-[#16835b]" />
                      {entry.market.replace(" Market", "").replace(" Model", "")}
                    </span>
                    {!recommendSplit && idx === 0 && (
                      <span className="rounded-full bg-[#147b55] px-2 py-0.5 text-[9px] font-extrabold text-white">
                        BEST
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-lg font-extrabold text-[#1d392b]">
                    {money(entry.total)}
                  </div>
                  <div className="mt-1 text-[10px] text-[#778279]">
                    Items {money(entry.subtotal)} + Transport {money(entry.transport)}
                  </div>
                </div>
              ))}
            </div>

            <div
              className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                recommendSplit
                  ? "border-[#147b55] bg-[#eff6ec] text-[#1d392b]"
                  : "border-[#e9ebe4] bg-[#f8f7f1] text-[#52675a]"
              }`}
            >
              <div className="flex items-start gap-2">
                <Navigation size={15} className="mt-0.5 shrink-0 text-[#147b55]" />
                <div>
                  <div className="font-extrabold">
                    Split-market strategy ({split.markets.length} market
                    {split.markets.length > 1 ? "s" : ""}): {money(split.total)}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-80">
                    Items {money(split.subtotal)} + est. transport {money(split.transport)} ·{" "}
                    {split.markets.map((m) => m.replace(" Market", "")).join(" + ")}
                  </div>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                  recommendSplit ? "bg-[#147b55] text-white" : "bg-white text-[#52675a]"
                }`}
              >
                {recommendSplit
                  ? `SAVES ${money(bestSingle.total - split.total)}`
                  : "1 MARKET IS CHEAPER"}
              </span>
            </div>
          </div>
        )}
      </section>

      <aside className="h-fit rounded-[22px] bg-[#164e3a] p-6 text-white">
        <h3 className="text-lg font-extrabold">Monthly Budget Planner</h3>
        <label className="mt-4 block text-xs font-semibold text-[#cbdccc]" htmlFor="budget-input">
          Your shopping budget
        </label>
        <div className="mt-2 flex items-center rounded-xl bg-white px-3 text-[#243a2c]">
          <span className="font-bold">₦</span>
          <input
            id="budget-input"
            type="number"
            value={budget}
            min={1}
            onChange={(e) => setBudget(Math.max(1, Number(e.target.value) || 1))}
            className="w-full bg-transparent p-2 text-sm font-bold outline-none"
          />
        </div>

        <div className="mt-5 text-xs text-[#cbdccc]">
          {recommendSplit
            ? "Best split-market estimate (with transport)"
            : `Best single-market (${bestSingle.market})`}
        </div>
        <div className="mt-1 text-3xl font-extrabold">{money(bestOptionTotal)}</div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
          <div
            className={`h-full rounded-full transition-all ${
              bestOptionTotal > budget ? "bg-[#e9a044]" : "bg-[#9ed39e]"
            }`}
            style={{
              width: `${Math.min(100, (bestOptionTotal / Math.max(1, budget)) * 100)}%`,
            }}
          />
        </div>

        <div
          className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-bold ${
            bestOptionTotal <= budget
              ? "bg-[#dff1dc] text-[#205d3a]"
              : "bg-[#fff0d5] text-[#875d1c]"
          }`}
        >
          {bestOptionTotal <= budget ? (
            <CheckCircle2 size={17} className="shrink-0" />
          ) : (
            <AlertTriangle size={17} className="shrink-0" />
          )}
          <span>
            {bestOptionTotal <= budget
              ? `Within budget · ${money(budget - bestOptionTotal)} left`
              : `${money(bestOptionTotal - budget)} over budget`}
          </span>
        </div>

        {potentialSavings > 0 && (
          <div className="mt-3 rounded-xl bg-white/10 p-3 text-xs leading-5 text-[#e4efe4]">
            Choosing the optimized route saves <b>{money(potentialSavings)}</b> compared to{" "}
            <b>{worstSingle.market}</b> (sample prices & estimated transport).
          </div>
        )}

        <div className="mt-5 border-t border-white/20 pt-4 text-xs leading-5 text-[#cbdccc]">
          Transport fees and market prices are illustrative demo estimates. Always verify before
          making bulk purchases.
        </div>
      </aside>
    </div>
  );
}
