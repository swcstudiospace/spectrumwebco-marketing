import type { FunctionReference } from "convex/server";
import { convexClient } from "@/lib/convex/server";
import { getMessage, gmailReady, listUnread } from "@/lib/gmail";

type RecordInboundFn = FunctionReference<
  "mutation",
  "public",
  { messageId: string; threadId: string; from: string; subject: string; snippet: string; receivedAt: string },
  null
>;

// Function-path reference keeps this route compiling before
// `npx convex dev` generates `convex/_generated/api`.
const RECORD_INBOUND_REF = "inbound:recordInbound" as unknown as RecordInboundFn;

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const expected = process.env.CRON_SECRET;
    if (!expected || request.headers.get("authorization") !== `Bearer ${expected}`)
      return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });

    if (!gmailReady()) return Response.json({ ok: false, error: "gmail_not_configured" });
    const client = convexClient();
    if (!client) return Response.json({ ok: false, error: "store_not_configured" });

    const refs = await listUnread();
    let stored = 0;
    for (const ref of refs) {
      try {
        const msg = await getMessage(ref.id);
        await client.mutation(RECORD_INBOUND_REF, {
          messageId: msg.messageId,
          threadId: msg.threadId,
          from: msg.from,
          subject: msg.subject,
          snippet: msg.snippet,
          receivedAt: msg.receivedAt,
        });
        stored += 1;
      } catch {
        continue;
      }
    }
    return Response.json({ ok: true, stored });
  } catch {
    return Response.json({ ok: false, error: "poll_failed" });
  }
}
