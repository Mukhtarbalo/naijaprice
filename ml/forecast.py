"""Batch price forecasting script for NaijaPrice.

Reads historical prices from PostgreSQL (`public.price_submissions`), fits a
lightweight per-(product, market, unit) linear trend model, and upserts daily
forecasts into `public.price_forecasts`.
"""

from __future__ import annotations

import argparse
import json
import os
from datetime import timedelta
from pathlib import Path

import numpy as np
import pandas as pd
import psycopg
from dotenv import load_dotenv
from sklearn.linear_model import LinearRegression

MODEL_NAME = "linear_trend_v1"
SCHEMA_PATH = Path(__file__).with_name("schema.sql")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate NaijaPrice forecasts")
    parser.add_argument(
        "--horizon",
        type=int,
        default=14,
        help="Number of days ahead to forecast (default: 14)",
    )
    parser.add_argument(
        "--min-points",
        type=int,
        default=5,
        help="Minimum distinct daily observations required per series (default: 5)",
    )
    parser.add_argument(
        "--include-pending",
        action="store_true",
        help="Include pending submissions in addition to approved ones",
    )
    parser.add_argument(
        "--apply-schema",
        action="store_true",
        help="Run ml/schema.sql before writing forecasts",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Compute forecasts and print summary JSON without writing to Postgres",
    )
    return parser.parse_args()


def load_history(conn: psycopg.Connection, include_pending: bool) -> pd.DataFrame:
    statuses = ("approved", "pending") if include_pending else ("approved",)
    query = """
        SELECT
            product_name,
            market_id,
            unit,
            created_at::date AS price_date,
            price::double precision AS price
        FROM public.price_submissions
        WHERE status = ANY(%s)
        ORDER BY price_date ASC
    """
    with conn.cursor() as cur:
        cur.execute(query, (list(statuses),))
        rows = cur.fetchall()
    return pd.DataFrame(
        rows, columns=["product_name", "market_id", "unit", "price_date", "price"]
    )


def forecast_series(
    group: pd.DataFrame, horizon: int, min_points: int
) -> list[dict]:
    daily = (
        group.groupby("price_date", as_index=False)["price"]
        .median()
        .sort_values("price_date")
    )
    if len(daily) < min_points:
        return []

    first_date = pd.to_datetime(daily["price_date"].iloc[0])
    last_date = pd.to_datetime(daily["price_date"].iloc[-1])
    x = (pd.to_datetime(daily["price_date"]) - first_date).dt.days.to_numpy().reshape(-1, 1)
    y = daily["price"].to_numpy(dtype=float)

    model = LinearRegression()
    model.fit(x, y)

    residuals = y - model.predict(x)
    std = float(np.std(residuals, ddof=1)) if len(residuals) > 2 else float(np.std(residuals))
    margin = 1.96 * std

    product_name = str(group["product_name"].iloc[0])
    market_id = str(group["market_id"].iloc[0])
    unit = str(group["unit"].iloc[0])

    results: list[dict] = []
    last_day_index = int(x[-1, 0])
    for step in range(1, horizon + 1):
        future_x = np.array([[last_day_index + step]])
        pred = max(0.0, float(model.predict(future_x)[0]))
        lower = max(0.0, pred - margin)
        upper = max(lower, pred + margin)
        forecast_date = (last_date + timedelta(days=step)).date()
        results.append(
            {
                "product_name": product_name,
                "market_id": market_id,
                "unit": unit,
                "forecast_date": forecast_date.isoformat(),
                "predicted_price": round(pred, 2),
                "lower_bound": round(lower, 2),
                "upper_bound": round(upper, 2),
                "model_name": MODEL_NAME,
            }
        )
    return results


def upsert_forecasts(conn: psycopg.Connection, rows: list[dict]) -> None:
    if not rows:
        return
    sql = """
        INSERT INTO public.price_forecasts (
            product_name,
            market_id,
            unit,
            forecast_date,
            predicted_price,
            lower_bound,
            upper_bound,
            model_name,
            generated_at
        )
        VALUES (
            %(product_name)s,
            %(market_id)s,
            %(unit)s,
            %(forecast_date)s,
            %(predicted_price)s,
            %(lower_bound)s,
            %(upper_bound)s,
            %(model_name)s,
            NOW()
        )
        ON CONFLICT (product_name, market_id, unit, forecast_date)
        DO UPDATE SET
            predicted_price = EXCLUDED.predicted_price,
            lower_bound = EXCLUDED.lower_bound,
            upper_bound = EXCLUDED.upper_bound,
            model_name = EXCLUDED.model_name,
            generated_at = NOW()
    """
    with conn.cursor() as cur:
        cur.executemany(sql, rows)
    conn.commit()


def main() -> None:
    load_dotenv()
    args = parse_args()

    if args.horizon < 1 or args.horizon > 90:
        raise SystemExit("--horizon must be between 1 and 90")
    if args.min_points < 2:
        raise SystemExit("--min-points must be at least 2")

    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise SystemExit("DATABASE_URL environment variable is required")

    with psycopg.connect(database_url) as conn:
        if args.apply_schema and not args.dry_run:
            conn.execute(SCHEMA_PATH.read_text(encoding="utf-8"))
            conn.commit()

        history = load_history(conn, include_pending=args.include_pending)
        if history.empty:
            print(json.dumps({"series": 0, "forecasts": 0, "message": "No price history found"}))
            return

        all_forecasts: list[dict] = []
        series_count = 0
        for _, group in history.groupby(["product_name", "market_id", "unit"]):
            preds = forecast_series(group, horizon=args.horizon, min_points=args.min_points)
            if preds:
                series_count += 1
                all_forecasts.extend(preds)

        if args.dry_run:
            print(
                json.dumps(
                    {
                        "dryRun": True,
                        "series": series_count,
                        "forecasts": len(all_forecasts),
                        "sample": all_forecasts[:5],
                    },
                    indent=2,
                )
            )
            return

        upsert_forecasts(conn, all_forecasts)
        print(
            json.dumps(
                {
                    "dryRun": False,
                    "series": series_count,
                    "forecasts": len(all_forecasts),
                    "model": MODEL_NAME,
                },
                indent=2,
            )
        )


if __name__ == "__main__":
    main()
