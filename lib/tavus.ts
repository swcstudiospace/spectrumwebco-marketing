import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export type KeyPurpose = "tavus" | "notify";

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
