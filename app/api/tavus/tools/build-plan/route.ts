import { lookupPlan } from "@/lib/aimee-plans";
import { legacyTavusKey, sameKey, siteKey } from "@/lib/tavus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorised(request: Request) {
  const key = new URL(request.url).searchParams.get("key") ?? "";
  return sameKey(key, siteKey("tavus")) || sameKey(key, legacyTavusKey());
}

function planId(body: unknown) {
  if (!body || typeof body !== "object") return "";
  const record = body as { plan?: unknown; arguments?: unknown };
  if (typeof record.plan === "string") return record.plan;
  if (typeof record.arguments !== "string") return "";
  try {
    const inner = JSON.parse(record.arguments) as { plan?: unknown };
    return typeof inner?.plan === "string" ? inner.plan : "";
  } catch {
    return "";
  }
}

export async function POST(request: Request) {
  if (!authorised(request)) return new Response(null, { status: 401 });
  const plan = lookupPlan(planId(await request.json().catch(() => null)));
  if (!plan) return Response.json({ error: "unknown_plan" }, { status: 404 });
  return Response.json(plan);
}
