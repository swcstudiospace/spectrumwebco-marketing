import { site } from "@/lib/content";

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE = /^\+?[0-9()\s-]{6,24}$/;

export function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function readBody(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/json")) return (await request.json()) as Record<string, unknown>;
  return Object.fromEntries((await request.formData()).entries()) as Record<string, unknown>;
}

export function origin(request: Request) {
  return process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin || site.url;
}

export function reply(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status });
}

export function wantsJson(request: Request) {
  return (request.headers.get("accept") ?? "").includes("application/json");
}

export function safeNext(value: string | null | undefined, fallback = "/account") {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
