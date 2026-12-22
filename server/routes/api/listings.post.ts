import { defineHandler } from "nitro";
import { createError, readBody } from "nitro/h3";
import { sql } from "../../utils/db";
import { requireRole, requireUserId } from "../../utils/authorization";

export default defineHandler(async (event) => {
  const userId = requireUserId(event);
  await requireRole(userId, ["vendor"]);
  const body = await readBody<{ businessName?: string; productName?: string; marketId?: string; price?: number; unit?: string }>(event);
  const businessName = body?.businessName?.trim();
  const productName = body?.productName?.trim();
  const marketId = body?.marketId?.trim();
  const unit = body?.unit?.trim();
  const price = Number(body?.price);
  if (!businessName || businessName.length > 120 || !productName || productName.length > 120 || !marketId || !unit || unit.length > 80 || !Number.isFinite(price) || price <= 0) {
    throw createError({ statusCode: 400, statusMessage: "Invalid listing" });
  }
  const rows = await sql`INSERT INTO public.vendor_listings (user_id, business_name, product_name, market_id, price, unit, price_type) VALUES (${userId}, ${businessName}, ${productName}, ${marketId}, ${price}, ${unit}, 'physical') RETURNING id, business_name AS name, product_name AS product, market_id AS market, price, unit, created_at`;
  return rows[0];
});
