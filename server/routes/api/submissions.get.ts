import { defineHandler } from "nitro";
import { sql } from "../../utils/db";
import { requireUserId } from "../../utils/authorization";

export default defineHandler(async (event) => {
  const userId = requireUserId(event);
  return sql`SELECT id, product_name AS name, market_id AS market, price, unit, status, created_at FROM public.price_submissions WHERE user_id = ${userId} ORDER BY created_at DESC`;
});
