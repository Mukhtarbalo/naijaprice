import { defineHandler } from "nitro";
import { getRequestHeaders, getRequestURL, readRawBody } from "nitro/h3";
import { normalizeAuthCookieHeader } from "../../../utils/session";

const NEON_AUTH_BASE_URL = process.env.NEON_AUTH_BASE_URL;
const FORWARDED_REQUEST_HEADERS = new Set([
  "accept",
  "accept-language",
  "authorization",
  "content-type",
  "cookie",
  "origin",
  "referer",
  "user-agent",
]);

export default defineHandler(async (event) => {
  if (!NEON_AUTH_BASE_URL) {
    throw new Error("NEON_AUTH_BASE_URL is not configured");
  }

  const url = getRequestURL(event);
  const pathname = url.pathname;
  const upstreamPath = pathname.startsWith("/api/auth")
    ? pathname.slice("/api/auth".length) || "/"
    : pathname;
  const headers = new Headers();
  const incoming = getRequestHeaders(event);

  for (const [key, value] of Object.entries(incoming)) {
    const headerName = key.toLowerCase();
    if (value && FORWARDED_REQUEST_HEADERS.has(headerName)) {
      headers.set(headerName, value);
    }
  }

  const cookie = headers.get("cookie");
  if (cookie) {
    const normalized = normalizeAuthCookieHeader(cookie, url.protocol === "http:");
    if (normalized) headers.set("cookie", normalized);
    else headers.delete("cookie");
  }

  const body = event.method === "GET" || event.method === "HEAD"
    ? undefined
    : await readRawBody(event, false);
  const upstream = await fetch(`${NEON_AUTH_BASE_URL}${upstreamPath}${url.search}`, {
    method: event.method,
    headers,
    body: body as BodyInit | undefined,
    redirect: "manual",
  });
  const responseHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "set-cookie") responseHeaders.append(key, value);
  });

  for (let cookieValue of upstream.headers.getSetCookie?.() ?? []) {
    if (url.protocol === "http:") {
      cookieValue = cookieValue.replaceAll("__Secure-", "__Secure_").replaceAll("__Host-", "__Host_");
      cookieValue = cookieValue.replaceAll("; Secure", "").replaceAll(";Secure", "").replaceAll("; Partitioned", "").replaceAll(";Partitioned", "");
      cookieValue = cookieValue.replace(/;[ ]*Domain=[^;]*/gi, "");
      cookieValue = cookieValue.replaceAll("; SameSite=None", "; SameSite=Lax").replaceAll(";SameSite=None", ";SameSite=Lax");
    }
    responseHeaders.append("set-cookie", cookieValue);
  }

  return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: responseHeaders });
});
