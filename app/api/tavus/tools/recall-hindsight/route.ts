import { cleanBeat } from "@/convex/lib/draft";
import { hindsightConfig, isHindsightBank, recallNotes } from "@/convex/lib/hindsight";
import { authorised, loadTool, readToolRequest, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FAIL = "I don't have that in front of me. Ove will confirm it in writing.";

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: "too_large" }, 413);
  const { conversationId, args } = body;
  const bank = toolText(args.bank);
  const query = toolText(args.query).slice(0, 300);
  if (!conversationId || !query || !isHindsightBank(bank)) {
    return speak({ ok: false, reason: "missing", say: FAIL });
  }
  const found = await loadTool<{ tag: string; id: string } | null>("query", "draft:visitorTag", { secret: toolSecret(), conversationId });
  if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: FAIL });
  // Dormant config fails closed without a fetch and without a log, and a
  // memory-off visitorTag already returned null above.
  const config = hindsightConfig();
  if (!config) return speak({ ok: false, reason: "empty", say: FAIL });
  const out = await recallNotes(config, bank, query, found.value.tag);
  if (!out.ok) {
    console.error("hindsight recall failed", { id: found.value.id, reason: out.reason });
    return speak({ ok: false, reason: "empty", say: FAIL });
  }
  if (!out.text) return speak({ ok: false, reason: "empty", say: FAIL });
  const cleaned = cleanBeat(out.text);
  if (!cleaned.ok) return speak({ ok: false, reason: cleaned.reason, say: FAIL });
  return speak({ ok: true, bank, say: `From the notes: ${cleaned.text}` });
}
