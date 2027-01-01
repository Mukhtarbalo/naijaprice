-- Complete PostgreSQL schema for PriceLens on Neon
-- Matches all queries in server/routes/api/*, server/utils/*, and ml/forecast.py

CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id TEXT PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'consumer' CHECK (role IN ('consumer', 'vendor', 'admin')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vendor_listings (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  business_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  market_id TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  unit TEXT NOT NULL,
  price_type TEXT NOT NULL DEFAULT 'physical' CHECK (price_type IN ('physical', 'online')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendor_listings_user
  ON public.vendor_listings (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.price_submissions (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  market_id TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  unit TEXT NOT NULL,
  price_type TEXT NOT NULL DEFAULT 'physical' CHECK (price_type IN ('physical', 'online')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'flagged')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_price_submissions_user
  ON public.price_submissions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_price_submissions_status_date
  ON public.price_submissions (status, created_at DESC);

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

CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  unit TEXT NOT NULL,
  category TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '🛒',
  local_names JSONB NOT NULL DEFAULT '{}'::jsonb,
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.market_prices (
  id BIGSERIAL PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  market TEXT NOT NULL,
  price NUMERIC(12, 2) NOT NULL CHECK (price > 0),
  change NUMERIC(6, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Community Reported',
  source TEXT NOT NULL DEFAULT 'Seeded catalog',
  last_updated TEXT NOT NULL DEFAULT 'Recently updated',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (product_id, market)
);

CREATE INDEX IF NOT EXISTS idx_market_prices_product
  ON public.market_prices (product_id);
