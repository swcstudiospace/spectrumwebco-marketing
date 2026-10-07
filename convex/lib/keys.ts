export type KeyPurpose = "tavus" | "notify";

const hex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

export async function siteKey(purpose: KeyPurpose) {
  const secret = process.env.SITE_SERVER_SECRET ?? "";
  if (!secret) throw new Error("site_secret_missing");
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(purpose)));
}

export const hexId = (id: string) => hex(new TextEncoder().encode(id));
