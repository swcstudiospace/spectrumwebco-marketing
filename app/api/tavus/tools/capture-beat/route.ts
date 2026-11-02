import { SAY, isBeat } from "@/convex/lib/draft";
import { authorised, loadTool, speak, toolSecret, toolText, unauthorised, readToolRequest } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAYS = { missing: SAY.missing, empty: SAY.empty, blocked: SAY.blocked, beat: SAY.beat } as const;

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: "too_large" }, 413);
  const { conversationId, args } = body;
  const beat = toolText(args.beat);
  const text = toolText(args.text);
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!isBeat(beat)) return speak({ ok: false, reason: "beat", say: SAY.beat });
  const loaded = await loadTool<{ ok: true; beat: string; text: string } | { ok: false; reason: keyof typeof SAYS }>(
    "mutation",
    "draft:captureBeat",
    { secret: toolSecret(), conversationId, beat, text },
  );
  if (!loaded.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!loaded.value.ok) {
    const reason = loaded.value.reason in SAYS ? loaded.value.reason : "missing";
    return speak({ ok: false, reason, say: SAYS[reason] });
  }
  return speak({ ok: true, beat: loaded.value.beat, text: loaded.value.text, say: SAY.captured });
}
