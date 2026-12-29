import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

// Load .env manually if DATABASE_URL isn't already in process.env (no extra dependency)
const envPath = path.resolve(process.cwd(), ".env");
if (!process.env.DATABASE_URL && fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl || databaseUrl.includes("USER:PASSWORD@HOST")) {
  console.error("ERROR: Set a real DATABASE_URL in .env before running db:init.");
  process.exit(1);
}

const sql = neon(databaseUrl);
const schemaPath = path.resolve(process.cwd(), "server/db/schema.sql");
const rawSql = fs.readFileSync(schemaPath, "utf-8");

// Split on semicolons while ignoring comment-only chunks
const statements = rawSql
  .split(";")
  .map((s) =>
    s
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")
      .trim(),
  )
  .filter(Boolean);

for (const stmt of statements) {
  await sql.query(stmt);
}

const tables = await sql`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_name IN ('user_roles', 'vendor_listings', 'price_submissions', 'price_forecasts')
  ORDER BY table_name
`;

console.log("Neon connection verified! Tables ready:");
for (const row of tables) {
  console.log(`  - public.${row.table_name}`);
}

if (!process.env.NEON_AUTH_BASE_URL || process.env.NEON_AUTH_BASE_URL.includes("YOUR_NEON_AUTH_HOST")) {
  console.warn("\nNOTE: NEON_AUTH_BASE_URL is not configured yet in .env — auth routes (/api/auth/*) require it.");
}
