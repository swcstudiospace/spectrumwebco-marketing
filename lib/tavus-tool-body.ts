import { readBoundedBytes } from "@/lib/auth/core/body";
import { convexCall, type ConvexCallOptions } from "@/lib/convex/server";
import { sameKey, siteKey } from "@/lib/tavus";
import { TAVUS_BILLING, TAVUS_RATE_LIMITED } from "@/convex/lib/draft";

export function readToolBody(body: unknown): { conversationId: string; args: Record<string, unknown> } {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { conversationId: "", args: {} };
  const record = body as Record<string, unknown>;
  let nested: Record<string, unknown> = {};
  const raw = record.arguments ?? record.args;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) nested = parsed as Record<string, unknown>;
    } catch {
      nested = {};
    }
  } else if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    nested = raw as Record<string, unknown>;
  }
  const args = { ...record, ...nested };
  delete args.arguments;
  delete args.args;
  const conversationId =
    typeof args.conversation_id === "string" ? args.conversation_id : typeof args.conversationId === "string" ? args.conversationId : "";
  return { conversationId, args };
}

export async function readToolRequest(
  request: Request,
): Promise<{ ok: true; conversationId: string; args: Record<string, unknown> } | { ok: false; reason: "too_large" }> {
  let body: unknown = null;
  try {
    const bounded = await readBoundedBytes(request, 32 * 1024);
    if (!bounded.ok) return bounded;
    // Like Request.json(), native JSON ignores Content-Type and consumes the BOM.
    body = await new Response(bounded.bytes).json();
  } catch {
    // Malformed JSON and transport failures keep the existing empty-envelope path.
  }
  return { ok: true, ...readToolBody(body) };
}

export function toolText(value: unknown) {
  return typeof value === "string" ? value : "";
}

// Every route authenticates with the "tavus" key in x-site-key. Only the webhook (allowQueryKey) also accepts ?key=,
// and only the webhook-purpose key there, so a leaked callback URL never authorises a tool route.
export function authorised(request: Request, options: { allowQueryKey?: boolean } = {}) {
  const header = request.headers.get("x-site-key") ?? "";
  if (sameKey(header, siteKey("tavus"))) return true;
  if (!options.allowQueryKey) return false;
  const query = new URL(request.url).searchParams.get("key") ?? "";
  return sameKey(query, siteKey("tavus-webhook"));
}

export function unauthorised() {
  return new Response(null, { status: 401 });
}

export function speak(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status });
}

export function toolSecret() {
  return process.env.SITE_SERVER_SECRET ?? "";
}

export async function loadTool<T>(
  kind: "query" | "mutation" | "action",
  name: string,
  args: Record<string, unknown>,
  options?: ConvexCallOptions,
) {
  try {
    // Only forward options when given, so existing callers keep their three-argument convexCall shape.
    const value = options === undefined ? await convexCall<T>(kind, name, args) : await convexCall<T>(kind, name, args, options);
    return { ok: true as const, value };
  } catch (err) {
    console.error("tavus tool failed", { name, error: err instanceof Error ? err.name : "unknown" });
    // A deadline is not a failure: convexCall leaves the Convex call running,
    // so the caller may still succeed. Matched by name so a mocked
    // lib/convex/server without the class still works.
    const timedOut = err instanceof Error && err.name === "ConvexTimeout";
    // Forward only allowlisted typed voice errors, by exact token before any provider detail colon.
    // Provider-shaped detail and meeting fields never cross this hop.
    const token = err instanceof Error ? err.message.split(":")[0].trim() : "";
    const typedError = token === TAVUS_RATE_LIMITED || token === TAVUS_BILLING ? token : undefined;
    return { ok: false as const, timedOut, typedError };
  }
}
