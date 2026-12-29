# NaijaPrice ML Forecasting

Lightweight Python batch forecasting pipeline that reads historical market prices from PostgreSQL (`public.price_submissions`) and writes daily forecasts into `public.price_forecasts` for the `/api/forecasts` Nitro endpoint and Recharts dashboards.

## Setup

```powershell
python -m venv ml\.venv
ml\.venv\Scripts\pip install -r ml\requirements.txt
```

## Usage

Set `DATABASE_URL` in your environment (or a `.env` file at the project root), then run:

```powershell
# First run: create public.price_forecasts and generate 14-day forecasts
ml\.venv\Scripts\python ml\forecast.py --apply-schema

# Preview without writing to the database
ml\.venv\Scripts\python ml\forecast.py --dry-run

# Include pending submissions while bootstrapping early data
ml\.venv\Scripts\python ml\forecast.py --include-pending --horizon 30
```
