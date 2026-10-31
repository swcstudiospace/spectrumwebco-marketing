import { SAY, isPaceCue, paceLine, type DraftCard } from "@/convex/lib/draft";
import { authorised, loadTool, readToolRequest, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: body.reason }, 413);
  const { conversationId, args } = body;
  const cue = toolText(args.cue);
  if (!isPaceCue(cue)) return speak({ ok: false, reason: "cue", say: "What's the one job this product has to do?" });
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const loaded = await loadTool<{ ok: true; endsAt: number; draft: DraftCard } | { ok: false; reason: "missing" }>(
    "query",
    "draft:readCard",
    { secret: toolSecret(), conversationId },
  );
  if (!loaded.ok || !loaded.value.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const paced = paceLine({ cue, endsAt: loaded.value.endsAt, now: Date.now(), draft: loaded.value.draft });
  return speak({ ok: true, action: paced.action, say: paced.say });
}
