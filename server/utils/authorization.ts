import { createError } from "nitro/h3";
import { sql } from "./db";

export type AppRole = "consumer" | "vendor" | "admin";

export async function requireRole(userId: string, allowed: AppRole[]) {
  const rows = await sql`SELECT role FROM public.user_roles WHERE user_id = ${userId} LIMIT 1`;
  const role = (rows[0]?.role ?? "consumer") as AppRole;
  if (!allowed.includes(role)) throw createError({ statusCode: 403, statusMessage: "Forbidden" });
  return role;
}

export function requireUserId(event: { context: { userId?: string } }) {
  if (!event.context.userId) throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  return event.context.userId;
}
