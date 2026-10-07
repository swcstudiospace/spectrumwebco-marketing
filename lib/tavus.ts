import { createHash } from "node:crypto";

export function webhookKey() {
  return createHash("sha256").update(`${process.env.SITE_SERVER_SECRET ?? ""}:tavus`).digest("hex").slice(0, 40);
}
