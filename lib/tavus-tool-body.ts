import { convexCall, type ConvexCallOptions } from "@/lib/convex/server";
import { legacyTavusKey, sameKey, siteKey } from "@/lib/tavus";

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

export function toolText(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function authorised(request: Request) {
  const url = new URL(request.url);
  const header = request.headers.get("x-site-key") ?? "";
  const query = url.searchParams.get("key") ?? "";
  return (
    sameKey(header, siteKey("tavus")) ||
    sameKey(header, legacyTavusKey()) ||
    sameKey(query, siteKey("tavus")) ||
    sameKey(query, legacyTavusKey())
  );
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
    console.error("tavus tool failed", { name, error: err instanceof Error ? err.message : String(err) });
    // A deadline is not a failure: convexCall leaves the Convex call running,
    // so the caller may still succeed. Matched by name so a mocked
    // lib/convex/server without the class still works.
    return { ok: false as const, timedOut: err instanceof Error && err.name === "ConvexTimeout" };
  }
}
