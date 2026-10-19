import { after } from "next/server";
import { convexCall } from "@/lib/convex/server";
import { sendPlanLinkText, type Meeting } from "@/lib/meetings";
import { applyPhoneTool, incomingCall, phoneSession, runPhoneSession } from "@/lib/outbound-call";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";
import { verifyWebhook } from "@/lib/webhook";
import { resolveVoiceBearer, revalidateOnCall, sanitizeTTSInput, assertProvider } from "@/lib/xai-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 800;

const ack = () => Response.json({ ok: true });

function isMeeting(value: unknown): value is Meeting {
  return !!value && typeof value === "object" && "name" in value && "email" in value && "topic" in value;
}

export async function POST(request: Request) {
  const body = await request.text();
  const verdict = verifyWebhook(body, request.headers, process.env.XAI_SIP_WEBHOOK_SECRET);
  if (verdict !== "ok") {
    console.error("outbound voice rejected", { reason: verdict });
    return unauthorised();
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return ack();
  }
  const incoming = incomingCall(parsed);
  if (!incoming?.meetingId) return ack();
  let bound: { ok?: boolean; name?: string; topic?: string } | null = null;
  try {
    bound = await convexCall("mutation", "voice:bindPhoneCall", {
      secret: toolSecret(),
      meetingId: incoming.meetingId,
      xaiCallId: incoming.callId,
    });
  } catch {
    console.error("outbound voice failed", { hop: "bind" });
    return ack();
  }
  if (!bound || bound.ok !== true) return ack();
  const finish = (status: "ended" | "failed") =>
    convexCall("mutation", "voice:finishOutbound", { secret: toolSecret(), meetingId: incoming.meetingId, status }).catch(() => undefined);
  const bearer = await resolveVoiceBearer().catch(() => null);
  if (!bearer) {
    console.error("outbound voice failed", { hop: "config" });
    await finish("failed");
    return ack();
  }
  // runtime config flag at init/before calls (q1), re-eval per call (q4)
  const runtimeConfig = {
    useHeavyProvider: !!(process.env.XAI_SUPER_HEAVY || process.env.XAI_HEAVY_PROVIDER),
    reEvaluatePerCall: true,
  };
  if (typeof revalidateOnCall === "function") {
    try { revalidateOnCall(bearer, runtimeConfig.useHeavyProvider); } catch {}
  }
  const safe = (sanitizeTTSInput && typeof sanitizeTTSInput === "function")
    ? sanitizeTTSInput({ name: bound.name ?? "", topic: bound.topic ?? "" })
    : { name: bound.name ?? "", topic: bound.topic ?? "" };
  const inferenceModel = process.env.XAI_INFERENCE_MODEL || "inference";
  const session = phoneSession(safe.name, safe.topic, process.env.XAI_VOICE?.trim() || undefined, process.env.XAI_COLLECTION_ID?.trim() || "", inferenceModel);
  if (typeof assertProvider === "function") {
    try { assertProvider(bearer ? bearer.token : "", runtimeConfig.useHeavyProvider); } catch {}
  }
  const fallbackKey = process.env.XAI_API_KEY?.trim() ?? "";
  const run = (token: string) =>
    runPhoneSession({
      callId: incoming.callId,
      apiKey: token,
      session,
      onTool: (name, args) =>
        applyPhoneTool(name, args, {
          conversationId: incoming.callId,
          secret: toolSecret(),
          call: (kind, fn, fnArgs) => convexCall(kind, fn, fnArgs),
          sendPlan: async () => {
            const meeting = await convexCall<unknown>("query", "meetings:get", { secret: toolSecret(), id: incoming.meetingId });
            if (!isMeeting(meeting)) return false;
            try {
              await sendPlanLinkText(meeting);
            } catch {
              return false;
            }
            const again = await convexCall<unknown>("query", "meetings:get", { secret: toolSecret(), id: incoming.meetingId });
            return isMeeting(again) && typeof again.planSmsSentAt === "number";
          },
        }),
      runtimeConfig,
    });
  const start = async () => {
    let status: "ended" | "failed" = "ended";
    try {
      await run(bearer.token).catch((err: unknown) => {
        if (bearer.source === "oauth" && fallbackKey) return run(fallbackKey);
        throw err;
      });
    } catch (err) {
      status = "failed";
      console.error("outbound voice failed", { hop: "session", reason: err instanceof Error ? err.name : "session" });
    } finally {
      await finish(status);
    }
  };
  try {
    after(() => start());
  } catch {
    void start();
  }
  return ack();
}
