import { SAY, readbackSay, type DraftCard } from "@/convex/lib/draft";
import { authorised, loadTool, readToolBody, speak, toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId } = readToolBody(await request.json().catch(() => null));
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const loaded = await loadTool<{ ok: true; endsAt: number; draft: DraftCard } | { ok: false; reason: "missing" }>(
    "query",
    "draft:readCard",
    { secret: toolSecret(), conversationId },
  );
  if (!loaded.ok || !loaded.value.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  return speak({ ok: true, draft: loaded.value.draft, say: readbackSay(loaded.value.draft), action: "readback" });
}
