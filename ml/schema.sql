-- Schema for storing Python-generated market price forecasts in PostgreSQL (Neon)
CREATE TABLE IF NOT EXISTS public.price_forecasts (
  id BIGSERIAL PRIMARY KEY,
  product_name TEXT NOT NULL,
  market_id TEXT NOT NULL,
  unit TEXT NOT NULL,
  forecast_date DATE NOT NULL,
  predicted_price NUMERIC(12, 2) NOT NULL CHECK (predicted_price >= 0),
  lower_bound NUMERIC(12, 2) NOT NULL CHECK (lower_bound >= 0),
  upper_bound NUMERIC(12, 2) NOT NULL CHECK (upper_bound >= lower_bound),
  model_name TEXT NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_name, market_id, unit, forecast_date)
);

CREATE INDEX IF NOT EXISTS idx_price_forecasts_lookup
  ON public.price_forecasts (product_name, market_id, forecast_date);
