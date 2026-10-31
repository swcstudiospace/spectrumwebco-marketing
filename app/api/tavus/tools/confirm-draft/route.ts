import { SAY } from "@/convex/lib/draft";
import { authorised, loadTool, speak, toolSecret, toolText, unauthorised, readToolRequest } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SAYS = { missing: SAY.missing, empty: SAY.empty, blocked: SAY.blocked } as const;

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: "too_large" }, 413);
  const { conversationId, args } = body;
  const text = toolText(args.text);
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const loaded = await loadTool<{ ok: true } | { ok: false; reason: keyof typeof SAYS }>(
    "mutation",
    "draft:confirmCard",
    { secret: toolSecret(), conversationId, text },
  );
  if (!loaded.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!loaded.value.ok) {
    const reason = loaded.value.reason in SAYS ? loaded.value.reason : "missing";
    return speak({ ok: false, reason, say: SAYS[reason] });
  }
  return speak({ ok: true, say: SAY.confirmed });
}
