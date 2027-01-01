import { defineHandler } from "nitro";
import { sql } from "../../utils/db";

type ProductDbRow = {
  id: string;
  name: string;
  unit: string;
  category: string;
  icon: string;
  local_names: Record<string, string>;
  history: { month: string; price: number }[];
};

type MarketPriceDbRow = {
  product_id: string;
  market: string;
  price: string | number;
  change: string | number;
  status: string;
  source: string;
  last_updated: string;
};

export default defineHandler(async () => {
  const products = (await sql`
    SELECT id, name, unit, category, icon, local_names, history
    FROM public.products
    ORDER BY name ASC
  `) as ProductDbRow[];

  const prices = (await sql`
    SELECT product_id, market, price, change, status, source, last_updated
    FROM public.market_prices
    ORDER BY product_id ASC, price ASC
  `) as MarketPriceDbRow[];

  const pricesByProduct = new Map<string, MarketPriceDbRow[]>();
  for (const row of prices) {
    const list = pricesByProduct.get(row.product_id) ?? [];
    list.push(row);
    pricesByProduct.set(row.product_id, list);
  }

  return {
    source: "neon",
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      unit: p.unit,
      category: p.category,
      icon: p.icon,
      localNames: p.local_names ?? {},
      history: Array.isArray(p.history) ? p.history : [],
      prices: (pricesByProduct.get(p.id) ?? []).map((mp) => ({
        market: mp.market,
        price: Number(mp.price),
        change: Number(mp.change),
        status: mp.status,
        source: mp.source,
        lastUpdated: mp.last_updated,
      })),
    })),
  };
});
