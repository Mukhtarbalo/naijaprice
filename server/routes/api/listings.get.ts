import { defineHandler } from "nitro";
import { sql } from "../../utils/db";
import { requireRole, requireUserId } from "../../utils/authorization";

export default defineHandler(async (event) => {
  const userId = requireUserId(event);
  await requireRole(userId, ["vendor"]);
  return sql`SELECT id, business_name AS name, product_name AS product, market_id AS market, price, unit, created_at FROM public.vendor_listings WHERE user_id = ${userId} ORDER BY created_at DESC`;
});
