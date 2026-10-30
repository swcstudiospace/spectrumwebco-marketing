import { createLimiter } from "@/lib/auth/core/rate-limit";
import { recordIntake } from "@/lib/convex/server";
import { contact } from "@/lib/content";
import { EMAIL, PHONE, readBody, text } from "@/lib/http";
import { mailContact } from "@/lib/mailers";
import { dbReady, rpc } from "@/lib/supabase/rpc";

type Payload = {
  name: string;
  email: string;
  phone: string;
  preferred: "email" | "call";
  need: string;
  message: string;
};

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const MAX_TRACKED = 5000;
// One limiter per route. It runs after validation so an invalid body never uses up the quota.
const limited = createLimiter({ windowMs: WINDOW_MS, max: MAX_PER_WINDOW, maxTracked: MAX_TRACKED });

function parse(body: Record<string, unknown>): Payload | null {
  const preferred = text(body.preferred, 10) === "call" ? "call" : "email";
  const payload: Payload = {
    name: text(body.name, 120),
    email: text(body.email, 200).toLowerCase(),
    phone: text(body.phone, 40),
    preferred,
    need: text(body.need, 40),
    message: text(body.message, 5000),
  };
  if (!EMAIL.test(payload.email) || payload.message.length < 2) return null;
  if (preferred === "call" && !PHONE.test(payload.phone)) return null;
  if (payload.phone && !PHONE.test(payload.phone)) payload.phone = "";
  if (!contact.needs.some((n) => n.value === payload.need)) payload.need = "other";
  return payload;
}

async function forward(payload: Payload, needLabel: string) {
  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (!webhook) return false;
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, needLabel, source: "spectrumwebco-site", receivedAt: new Date().toISOString() }),
      signal: AbortSignal.timeout(4500),
    });
    return res.ok;
  } catch (err) {
    console.error("contact forward failed", { hop: "contact-webhook", error: err instanceof Error ? err.name : "unknown" });
    return false;
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const type = request.headers.get("content-type") ?? "";
    body = type.includes("application/json") ? ((await request.json()) as Record<string, unknown>) : await readBody(request);
  } catch {
    return Response.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  if (text(body.company, 200)) return Response.json({ ok: true });

  const payload = parse(body);
  if (!payload) return Response.json({ ok: false, error: "invalid_fields" }, { status: 422 });
  if (limited(request, Date.now())) return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const needLabel = contact.needs.find((n) => n.value === payload.need)?.label ?? payload.need;

  const stored = dbReady()
    ? await rpc<string>("site_contact_create", { p: { ...payload, need: needLabel } }).then(
        () => true,
        () => false,
      )
    : false;
  const [mailed, forwarded] = await Promise.all([
    mailContact({ name: payload.name || undefined, email: payload.email, phone: payload.phone || undefined, preferred: payload.preferred, need: needLabel, message: payload.message }),
    forward(payload, needLabel),
  ]);
  if (!stored && !mailed && !forwarded) return Response.json({ ok: false, error: "not_delivered" }, { status: 503 });
  recordIntake("contact", { ...payload, needLabel });
  return Response.json({ ok: true });
}
