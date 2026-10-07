import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";

export const WEBHOOK_TOLERANCE_SECONDS = 5 * 60;

export type WebhookVerdict = "ok" | "no_secret" | "missing_headers" | "bad_timestamp" | "stale" | "bad_signature";

type WebhookHeaders = Pick<Headers, "get">;

export function webhookKeys(secret: string | undefined) {
  return (secret ?? "")
    .split("|")
    .map((part) => part.trim().replace(/^(v1,)?(whsec_)?/, ""))
    .filter(Boolean)
    .map((part) => Buffer.from(part, "base64"))
    .filter((key) => key.length > 0);
}

function sameText(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyWebhook(
  body: string,
  headers: WebhookHeaders,
  secret: string | undefined,
  now = Date.now(),
): WebhookVerdict {
  const keys = webhookKeys(secret);
  if (keys.length === 0) return "no_secret";
  const id = headers.get("webhook-id");
  const timestamp = headers.get("webhook-timestamp");
  const signature = headers.get("webhook-signature");
  if (!id || !timestamp || !signature) return "missing_headers";
  if (!/^\d{1,12}$/.test(timestamp)) return "bad_timestamp";
  if (Math.abs(Math.floor(now / 1000) - Number(timestamp)) > WEBHOOK_TOLERANCE_SECONDS) return "stale";
  const content = `${id}.${timestamp}.${body}`;
  const expected = keys.map((key) => createHmac("sha256", key).update(content).digest("base64"));
  const offered = signature
    .split(" ")
    .map((entry) => entry.trim())
    .filter((entry) => entry.startsWith("v1,"))
    .map((entry) => entry.slice(3));
  return offered.some((candidate) => expected.some((value) => sameText(candidate, value))) ? "ok" : "bad_signature";
}
