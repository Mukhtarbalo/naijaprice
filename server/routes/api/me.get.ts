import { defineHandler } from "nitro";
import { sql } from "../../utils/db";
import { requireUserId } from "../../utils/authorization";

export default defineHandler(async (event) => {
  const userId = requireUserId(event);
  const rows = await sql`SELECT role FROM public.user_roles WHERE user_id = ${userId} LIMIT 1`;
  return { role: rows[0]?.role ?? "consumer" };
});
