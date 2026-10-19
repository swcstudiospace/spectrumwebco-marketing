import { SAY } from "@/convex/lib/draft";
import { authorised, loadTool, readToolBody, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAYS = { missing: SAY.missing, empty: SAY.splitMissing, blocked: SAY.blocked } as const;

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  const askNext = toolText(args.askNext) || toolText(args.ask_next);
  const positionA = toolText(args.positionA) || toolText(args.position_a);
  const positionB = toolText(args.positionB) || toolText(args.position_b);
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!positionA.trim() || !positionB.trim()) return speak({ ok: false, reason: "empty", say: SAY.splitMissing });
  const loaded = await loadTool<{ ok: true } | { ok: false; reason: keyof typeof SAYS }>("mutation", "draft:noteSplit", {
    secret: toolSecret(),
    conversationId,
    askNext,
    positionA,
    positionB,
  });
  if (!loaded.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!loaded.value.ok) {
    const reason = loaded.value.reason in SAYS ? loaded.value.reason : "missing";
    return speak({ ok: false, reason, say: SAYS[reason] });
  }
  return speak({ ok: true, say: SAY.split });
}
