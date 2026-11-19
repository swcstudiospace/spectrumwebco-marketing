import { createHash, createHmac, timingSafeEqual } from "node:crypto";

// "tavus-webhook" signs only the ?key= on Tavus callback URLs. Tavus stores a callback URL and can surface it in its
// dashboards and logs, so it must never carry the "tavus" key that authorises the tool routes.
export type KeyPurpose = "tavus" | "tavus-webhook" | "notify" | "participant-tag";

const secret = () => process.env.SITE_SERVER_SECRET ?? "";

export function siteKey(purpose: KeyPurpose) {
  return secret() ? createHmac("sha256", secret()).update(purpose).digest("hex") : "";
}

export function legacyTavusKey() {
  return secret() ? createHash("sha256").update(`${secret()}:tavus`).digest("hex").slice(0, 40) : "";
}

export function sameKey(given: string, expected: string) {
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
