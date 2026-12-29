import { defineHandler } from "nitro";
import { createError, getQuery } from "nitro/h3";
import { sql } from "../../utils/db";

type ForecastRow = {
  id: number;
  product_name: string;
  market_id: string;
  unit: string;
  forecast_date: string;
  predicted_price: string | number;
  lower_bound: string | number;
  upper_bound: string | number;
  model_name: string;
  generated_at: string;
};

export default defineHandler(async (event) => {
  const query = getQuery(event);
  const product = typeof query.product === "string" ? query.product.trim() : "";
  const market = typeof query.market === "string" ? query.market.trim() : "";
  const daysParam = query.days !== undefined ? Number(query.days) : 30;

  if (!Number.isInteger(daysParam) || daysParam < 1 || daysParam > 90) {
    throw createError({ statusCode: 400, statusMessage: "days must be an integer between 1 and 90" });
  }

  let rows: ForecastRow[];
  if (product && market) {
    rows = (await sql`
      SELECT id, product_name, market_id, unit, forecast_date, predicted_price, lower_bound, upper_bound, model_name, generated_at
      FROM public.price_forecasts
      WHERE LOWER(product_name) = LOWER(${product})
        AND market_id = ${market}
        AND forecast_date >= CURRENT_DATE
        AND forecast_date < CURRENT_DATE + (${daysParam} * INTERVAL '1 day')
      ORDER BY forecast_date ASC
    `) as ForecastRow[];
  } else if (product) {
    rows = (await sql`
      SELECT id, product_name, market_id, unit, forecast_date, predicted_price, lower_bound, upper_bound, model_name, generated_at
      FROM public.price_forecasts
      WHERE LOWER(product_name) = LOWER(${product})
        AND forecast_date >= CURRENT_DATE
        AND forecast_date < CURRENT_DATE + (${daysParam} * INTERVAL '1 day')
      ORDER BY forecast_date ASC, market_id ASC
    `) as ForecastRow[];
  } else if (market) {
    rows = (await sql`
      SELECT id, product_name, market_id, unit, forecast_date, predicted_price, lower_bound, upper_bound, model_name, generated_at
      FROM public.price_forecasts
      WHERE market_id = ${market}
        AND forecast_date >= CURRENT_DATE
        AND forecast_date < CURRENT_DATE + (${daysParam} * INTERVAL '1 day')
      ORDER BY forecast_date ASC, product_name ASC
    `) as ForecastRow[];
  } else {
    rows = (await sql`
      SELECT id, product_name, market_id, unit, forecast_date, predicted_price, lower_bound, upper_bound, model_name, generated_at
      FROM public.price_forecasts
      WHERE forecast_date >= CURRENT_DATE
        AND forecast_date < CURRENT_DATE + (${daysParam} * INTERVAL '1 day')
      ORDER BY forecast_date ASC, product_name ASC, market_id ASC
    `) as ForecastRow[];
  }

  return {
    forecasts: rows.map((row) => ({
      id: row.id,
      product: row.product_name,
      market: row.market_id,
      unit: row.unit,
      date: row.forecast_date,
      predictedPrice: Number(row.predicted_price),
      lowerBound: Number(row.lower_bound),
      upperBound: Number(row.upper_bound),
      model: row.model_name,
      generatedAt: row.generated_at,
    })),
  };
});
