import { defineHandler } from "nitro";
import { createError, readBody } from "nitro/h3";
import { sql } from "../../utils/db";
import { requireUserId } from "../../utils/authorization";

export default defineHandler(async (event) => {
  const userId = requireUserId(event);
  const body = await readBody<{ productName?: string; marketId?: string; price?: number; unit?: string }>(event);
  const productName = body?.productName?.trim();
  const marketId = body?.marketId?.trim();
  const unit = body?.unit?.trim();
  const price = Number(body?.price);
  if (!productName || productName.length > 120 || !marketId || !unit || unit.length > 80 || !Number.isFinite(price) || price <= 0) {
    throw createError({ statusCode: 400, statusMessage: "Invalid submission" });
  }
  const rows = await sql`INSERT INTO public.price_submissions (user_id, product_name, market_id, price, unit, price_type) VALUES (${userId}, ${productName}, ${marketId}, ${price}, ${unit}, 'physical') RETURNING id, product_name AS name, market_id AS market, price, unit, status, created_at`;
  return rows[0];
});
