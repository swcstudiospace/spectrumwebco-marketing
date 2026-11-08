import { z } from "zod";
import { readBoundedText } from "@/lib/auth/core/body";
import { authErrorCodes } from "@/lib/auth/core/catalog";
import { AUTH_EVENTS, AUTH_OUTCOMES, authLog, REF_PATTERN, userAgentClass } from "@/lib/auth/core/log";
import { createLimiter } from "@/lib/auth/core/rate-limit";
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

const limited = createLimiter({ windowMs: WINDOW_MS, max: MAX_PER_WINDOW, maxTracked: MAX_TRACKED });

export async function POST(request: Request) {
  if (limited(request, Date.now())) return new Response(null, { status: 429 });

  const read = await readBoundedText(request, MAX_BODY_BYTES);
  if (!read.ok) return new Response(null, { status: 413 });
  const body = read.text;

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
