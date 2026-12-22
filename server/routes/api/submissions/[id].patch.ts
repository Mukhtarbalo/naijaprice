import { defineHandler } from "nitro";
import { createError, getRouterParam, readBody } from "nitro/h3";
import { sql } from "../../../utils/db";
import { requireRole, requireUserId } from "../../../utils/authorization";

export default defineHandler(async (event) => {
  const userId = requireUserId(event);
  await requireRole(userId, ["admin"]);
  const id = Number(getRouterParam(event, "id"));
  const status = (await readBody<{ status?: string }>(event))?.status;
  if (!Number.isSafeInteger(id) || id < 1 || !["approved", "rejected", "flagged"].includes(status ?? "")) {
    throw createError({ statusCode: 400, statusMessage: "Invalid review" });
  }
  const rows = await sql`UPDATE public.price_submissions SET status = ${status} WHERE id = ${id} RETURNING id, status`;
  if (!rows.length) throw createError({ statusCode: 404, statusMessage: "Submission not found" });
  return rows[0];
});
