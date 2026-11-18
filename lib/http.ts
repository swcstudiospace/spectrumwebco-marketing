import { safeReturnPath } from "@/lib/login-entry";
import { site } from "@/lib/content";
import { readBoundedBytes } from "@/lib/auth/core/body";

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE = /^\+?[0-9()\s-]{6,24}$/;

export function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export class BodyError extends Error {
  readonly status: 400 | 413;

  constructor(readonly reason: "invalid_body" | "too_large") {
    super(reason === "too_large" ? "Request body too large" : "Invalid request body");
    this.name = "BodyError";
    this.status = reason === "too_large" ? 413 : 400;
  }
}

export async function readBody(request: Request, maxBytes = 65536): Promise<Record<string, unknown>> {
  try {
    const bounded = await readBoundedBytes(request, maxBytes);
    if (!bounded.ok) throw new BodyError("too_large");
    const type = request.headers.get("content-type") ?? "";
    const body = new Response(bounded.bytes, { headers: { "content-type": type } });
    if (type.includes("application/json")) {
      const value: unknown = await body.json();
      if (value === null || typeof value !== "object" || Array.isArray(value)) throw new BodyError("invalid_body");
      return value as Record<string, unknown>;
    }
    return Object.fromEntries((await body.formData()).entries());
  } catch (error) {
    if (error instanceof BodyError) throw error;
    throw new BodyError("invalid_body");
  }
}

export function origin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured;
  // Only the production deployment pins the redirect authority. Previews run in production mode but keep the request
  // host, because their PKCE cookie is host-only and the callback has to return to the host the visitor started on.
  if (process.env.VERCEL_ENV === "production") return canonicalOrigin();
  return new URL(request.url).origin;
}

// Cookie-authenticated POST routes call this first. Browsers send Sec-Fetch-Site and Origin on cross-site
// submissions, and the victim's cookies would otherwise ride along. Server-to-server callers send neither.
// The Origin is compared with the host the request arrived on (Host, or X-Forwarded-Host behind a proxy), not with
// request.url: `next start` rewrites request.url's host (127.0.0.1 becomes localhost), so a real same-origin form
// post would otherwise be refused. A cross-site page cannot set either header on the victim's request.
export function sameOriginRequest(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const sent = request.headers.get("origin");
  if (sent === null) return true;
  let sentHost: string;
  try {
    sentHost = new URL(sent).host;
  } catch {
    return false;
  }
  const arrived = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || new URL(request.url).host;
  return sentHost === arrived;
}

// Public emitted/stored URLs never derive authority from an incoming request.
// Cookie-bound browser redirects deliberately keep using origin(request).
export function canonicalOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim() || site.url;
  try {
    const url = new URL(configured);
    if (url.protocol === "http:" || url.protocol === "https:") return url.origin;
  } catch {
    // Invalid configuration is not permission to trust a request authority.
  }
  throw new Error("Invalid NEXT_PUBLIC_SITE_URL: expected an absolute HTTP(S) URL");
}

export function reply(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status });
}

export function safeNext(value: string | null | undefined, fallback = "/account") {
  return safeReturnPath(value, fallback);
}
