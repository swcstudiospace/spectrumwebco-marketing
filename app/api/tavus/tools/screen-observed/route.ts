import { cleanBeat, SAY, TEXT_MAX } from "@/convex/lib/draft";
import { authorised, loadTool, readToolRequest, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KINDS = ["dashboard", "code", "diagram", "document", "other"] as const;

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: "too_large" }, 413);
  const { conversationId, args } = body;
  const kind = toolText(args.kind);
  const summary = toolText(args.summary);
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!(KINDS as readonly string[]).includes(kind)) return speak({ ok: false, reason: "kind", say: SAY.screenKind });
  const cleaned = cleanBeat(summary);
  if (!cleaned.ok) return speak({ ok: false, reason: cleaned.reason, say: cleaned.reason === "blocked" ? SAY.blocked : SAY.empty });
  const saved = await loadTool<{ ok: true } | { ok: false; reason: string }>("mutation", "draft:observeScreen", {
    secret: toolSecret(),
    conversationId,
    text: `${kind}: ${cleaned.text}`.slice(0, TEXT_MAX),
  });
  if (!saved.ok || !saved.value.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  return speak({ ok: true, kind, say: SAY.screenObserved(kind) });
}
