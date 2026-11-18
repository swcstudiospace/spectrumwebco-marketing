import { timingSafeEqual } from "node:crypto";
import { makeFunctionReference, type FunctionReference } from "convex/server";
import { convexClient } from "@/lib/convex/server";
import { getMessage, gmailReady, listUnread } from "@/lib/gmail";
import { serverSecret } from "@/lib/meetings";

type RecordInboundFn = FunctionReference<
  "mutation",
  "public",
  { secret: string; messageId: string; threadId: string; from: string; subject: string; snippet: string; receivedAt: number },
  null
>;

// Function-path reference keeps this route compiling before
// `npx convex dev` generates `convex/_generated/api`.
const RECORD_INBOUND_REF: RecordInboundFn = makeFunctionReference("inbound:recordInbound");

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Constant-time bearer comparison. Unequal byte lengths return false before
// timingSafeEqual, which requires equal-length buffers.
function bearerMatches(header: string | null, expected: string) {
  if (!header) return false;
  const given = Buffer.from(header);
  const want = Buffer.from(`Bearer ${expected}`);
  if (given.length !== want.length) return false;
  return timingSafeEqual(given, want);
}

export async function GET(request: Request) {
  try {
    const expected = process.env.CRON_SECRET;
    if (!expected || !bearerMatches(request.headers.get("authorization"), expected))
      return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
    const secret = serverSecret();
    if (!secret) return Response.json({ ok: false, reason: "store_not_configured" }, { status: 503 });

    if (!gmailReady()) return Response.json({ ok: false, error: "gmail_not_configured" }, { status: 503 });
    const client = convexClient();
    if (!client) return Response.json({ ok: false, error: "store_not_configured" }, { status: 503 });

    const refs = await listUnread();
    let stored = 0;
    let skipped = 0;
    for (const ref of refs) {
      try {
        const msg = await getMessage(ref.id);
        const receivedAt = Date.parse(msg.receivedAt);
        if (Number.isNaN(receivedAt)) {
          skipped += 1;
          continue;
        }
        await client.mutation(RECORD_INBOUND_REF, {
          secret,
          messageId: msg.messageId,
          threadId: msg.threadId,
          from: msg.from,
          subject: msg.subject,
          snippet: msg.snippet,
          receivedAt,
        });
        stored += 1;
      } catch (err) {
        // One failed message must not stop the batch. The error name is the only detail logged: the message itself
        // carries a sender address and subject.
        console.error("gmail inbound message failed", { hop: "gmail-inbound-message", reason: err instanceof Error ? err.name : "unknown" });
      }
    }
    if (skipped > 0) console.warn("gmail inbound skipped unparsable receivedAt", { hop: "gmail-received-at", skipped });
    return Response.json({ ok: true, stored });
  } catch {
    return Response.json({ ok: false, error: "poll_failed" }, { status: 500 });
  }
}
