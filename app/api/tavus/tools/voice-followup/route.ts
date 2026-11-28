import { SAY, TAVUS_RATE_LIMITED } from "@/convex/lib/draft";
import { authorised, loadTool, readToolRequest, speak, toolSecret, unauthorised } from "@/lib/tavus-tool-body";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!authorised(request)) return unauthorised();
  const body = await readToolRequest(request);
  if (!body.ok) return speak({ ok: false, reason: body.reason }, 413);
  const { conversationId, args } = body;
  if (args.consent !== true) return speak({ ok: false, reason: "consent", say: SAY.voiceConsent });
  if (!conversationId) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const found = await loadTool<{ id: string } | null>("query", "draft:meetingForVoice", { secret: toolSecret(), conversationId });
  if (!found.ok || !found.value) return speak({ ok: false, reason: "missing", say: SAY.missing });
  const started = await loadTool<{ ok: true; url?: string; duplicate?: boolean; pending?: boolean } | { ok: false; reason?: string }>(
    "action",
    "voice:startVoice",
    { secret: toolSecret(), id: found.value.id, consent: true },
    { timeoutMs: 35_000 },
  );
  // On the deadline voice:startVoice is still running and saves the link to
  // the card when Tavus answers, so say it is on its way, not that it failed.
  if (!started.ok && started.timedOut) return speak({ ok: true, pending: true, say: SAY.voicePending });
  if (!started.ok && started.typedError === TAVUS_RATE_LIMITED) return speak({ ok: false, reason: "voice", say: SAY.voiceRateLimited });
  if (!started.ok) return speak({ ok: false, reason: "voice", say: SAY.voiceFailed });
  if (!started.value.ok && started.value.reason === "consent") return speak({ ok: false, reason: "consent", say: SAY.voiceConsent });
  if (!started.value.ok && started.value.reason === "expired") return speak({ ok: false, reason: "expired", say: SAY.voiceExpired });
  if (!started.value.ok) return speak({ ok: false, reason: "missing", say: SAY.missing });
  if (started.value.duplicate) return speak({ ok: true, duplicate: true, say: SAY.voiceDuplicate });
  if (started.value.pending) return speak({ ok: true, pending: true, say: SAY.voicePending });
  return speak({ ok: true, say: SAY.voiceReady });
}
