import { after } from "next/server";
import { convexCall } from "@/lib/convex/server";
import { sendPlanLinkText, type Meeting } from "@/lib/meetings";
import { applyPhoneTool, incomingCall, phoneSession, runPhoneSession } from "@/lib/outbound-call";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";
import { verifyWebhook } from "@/lib/webhook";
import { resolveVoiceBearer } from "@/lib/xai-auth";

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
  const bearer = await resolveVoiceBearer();
  if (!bearer) {
    console.error("outbound voice failed", { hop: "config" });
    return ack();
  }
  const session = phoneSession(bound.name ?? "", bound.topic ?? "", process.env.XAI_VOICE?.trim() || undefined, process.env.XAI_COLLECTION_ID?.trim() || "");
  const start = () =>
    runPhoneSession({
      callId: incoming.callId,
      apiKey: bearer.token,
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
    }).catch((err: unknown) => {
      console.error("outbound voice failed", { hop: "session", reason: err instanceof Error ? err.name : "session" });
    });
  try {
    after(() => start());
  } catch {
    void start();
  }
  return ack();
}
