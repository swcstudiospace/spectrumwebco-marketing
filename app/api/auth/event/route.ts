import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { authErrorCodes } from "@/lib/auth/core/errors";
import { AUTH_EVENTS, AUTH_OUTCOMES, authLog, REF_PATTERN, userAgentClass } from "@/lib/auth/core/log";
import { AUTH_METHOD_IDS } from "@/lib/auth/core/types";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 1024;
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const MAX_TRACKED = 5000;

// Clients send no free text: every field is an enum or a pattern, and uaClass is never accepted from the body.
const schema = z
  .object({
    event: z.enum(AUTH_EVENTS),
    method: z.enum(AUTH_METHOD_IDS).optional(),
    outcome: z.enum(AUTH_OUTCOMES),
    code: z.enum(authErrorCodes).optional(),
    ref: z.string().regex(REF_PATTERN).optional(),
  })
  .strict();

// Best effort only. Serverless instances do not share memory, so the real ceiling is MAX_PER_WINDOW times
// the number of warm instances; this only stops one noisy client flooding one instance's log. Keys are
// salted hashes so no client address is kept in memory, and the address is never logged.
const salt = randomBytes(16);
const hits = new Map<string, { count: number; windowStart: number }>();

function limited(request: Request, now: number) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const key = createHash("sha256").update(salt).update(address).digest("hex");
  const entry = hits.get(key);
  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    // Re-inserting moves the key to the end, so the first key is always the oldest.
    hits.delete(key);
    hits.set(key, { count: 1, windowStart: now });
    while (hits.size > MAX_TRACKED) hits.delete(hits.keys().next().value as string);
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  if (limited(request, Date.now())) return new Response(null, { status: 429 });

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return new Response(null, { status: 413 });
  const body = await request.text();
  if (Buffer.byteLength(body) > MAX_BODY_BYTES) return new Response(null, { status: 413 });

  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return new Response(null, { status: 400 });

  authLog({ ...parsed.data, uaClass: userAgentClass(request.headers) });
  return new Response(null, { status: 204 });
}
