import { createHash, randomBytes } from "node:crypto";

type Options = { windowMs: number; max: number; maxTracked: number };

// Best effort only. Serverless instances do not share memory, so the real ceiling is `max` times the number of
// warm instances; this only stops one noisy client flooding one instance. Keys are salted hashes so no client
// address is kept in memory, and the address is never logged. Each limiter has its own salt and map.
export function createLimiter({ windowMs, max, maxTracked }: Options) {
  const salt = randomBytes(16);
  const hits = new Map<string, { count: number; windowStart: number }>();

  return function limited(request: Request, now: number): boolean {
    const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const key = createHash("sha256").update(salt).update(address).digest("hex");
    const entry = hits.get(key);
    if (!entry || now - entry.windowStart >= windowMs) {
      // Re-inserting moves the key to the end, so the first key is always the oldest.
      hits.delete(key);
      hits.set(key, { count: 1, windowStart: now });
      while (hits.size > maxTracked) hits.delete(hits.keys().next().value as string);
      return false;
    }
    entry.count += 1;
    return entry.count > max;
  };
}
