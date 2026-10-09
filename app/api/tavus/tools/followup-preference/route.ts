import { cleanBeat, SAY } from "@/convex/lib/draft";
import { authorised, loadTool, readToolBody, speak, toolSecret, toolText, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CHANNELS = ["email", "phone", "video"] as const;

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const { conversationId, args } = readToolBody(await request.json().catch(() => null));
  const channel = toolText(args.channel);
  const windows = toolText(args.windows);
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (!(CHANNELS as readonly string[]).includes(channel)) return speak({ ok: false, reason: "channel", say: SAY.missing });
  const cleaned = cleanBeat(windows, 160);
  if (!cleaned.ok) return speak({ ok: false, reason: cleaned.reason, say: cleaned.reason === "blocked" ? SAY.blocked : SAY.empty });
  const saved = await loadTool<{ ok: true } | { ok: false; reason: string }>("mutation", "draft:notePreference", {
    secret: toolSecret(),
    conversationId,
    channel,
    windows: cleaned.text,
  });
  if (!saved.ok || !saved.value.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  return speak({ ok: true, say: SAY.preferenceNoted });
}
