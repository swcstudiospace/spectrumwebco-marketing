import { after } from "next/server";
import { readBoundedText } from "@/lib/auth/core/body";
import { convexCall } from "@/lib/convex/server";
import { signOutboundOp } from "@/convex/lib/outboundOpMac";
import { sendPlanLinkText, type Meeting } from "@/lib/meetings";
import { applyPhoneTool, incomingCall, phoneSession, runPhoneSession, workflowStepsOrchestrator } from "@/lib/outbound-call";
import { toolSecret, unauthorised } from "@/lib/tavus-tool-body";
import { verifyWebhook } from "@/lib/webhook";
import { resolveVoiceBearer, sanitizeTTSInput, surfaceError, degradeFromError, isolateRuntimeCredentials } from "@/lib/xai-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 800;

const ack = () => Response.json({ ok: true });

function isMeeting(value: unknown): value is Meeting {
  return !!value && typeof value === "object" && "name" in value && "email" in value && "topic" in value;
}

type BoundCall = { ok: true; claimId: string; duplicate: false; name: string; topic: string };

function isFirstBind(value: unknown): value is BoundCall {
  return !!value && typeof value === "object" && "ok" in value && value.ok === true &&
    "duplicate" in value && value.duplicate === false &&
    "claimId" in value && typeof value.claimId === "string" && !!value.claimId.trim() &&
    "name" in value && typeof value.name === "string" && "topic" in value && typeof value.topic === "string";
}

export async function POST(request: Request) {
  const bounded = await readBoundedText(request, 64 * 1024);
  if (!bounded.ok) return Response.json({ ok: false, reason: bounded.reason }, { status: 413 });
  const body = bounded.text;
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
  let bound: unknown;
  try {
    const signed = await signOutboundOp({ op: "bind", meetingId: incoming.meetingId, xaiCallId: incoming.callId, claimId: incoming.claimId });
    bound = await convexCall("mutation", "voice:bindPhoneCall", {
      secret: toolSecret(),
      meetingId: incoming.meetingId,
      xaiCallId: incoming.callId,
      ...(incoming.claimId === undefined ? {} : { claimId: incoming.claimId }),
      opMac: signed.opMac,
      opTs: signed.opTs,
      opNonce: signed.opNonce,
    });
  } catch {
    console.error("outbound voice failed", { hop: "bind" });
    return ack();
  }
  if (!isFirstBind(bound) || (incoming.claimId !== undefined && incoming.claimId !== bound.claimId)) return ack();
  const { claimId, name: boundName, topic: boundTopic } = bound;
  const finish = (status: "ended" | "failed") =>
    signOutboundOp({ op: "finish", meetingId: incoming.meetingId, claimId, xaiCallId: incoming.callId, status })
      .then((signed) => convexCall("mutation", "voice:finishOutbound", {
        secret: toolSecret(), meetingId: incoming.meetingId, claimId, xaiCallId: incoming.callId, status,
        opMac: signed.opMac, opTs: signed.opTs, opNonce: signed.opNonce,
      }))
      .catch(() => undefined);
  const bearer = await resolveVoiceBearer().catch(() => null);
  if (!bearer) {
    console.error("outbound voice failed", { hop: "config" });
    await finish("failed");
    return ack();
  }
  // Runtime flag read per call; the machine re-evaluates on every call.
  const runtimeConfig = {
    useHeavyProvider: !!(process.env.XAI_SUPER_HEAVY || process.env.XAI_HEAVY_PROVIDER),
    reEvaluatePerCall: true,
  };
  const fallbackKey = process.env.XAI_API_KEY?.trim() ?? "";
  // Runtime credential isolation check.
  const iso = isolateRuntimeCredentials(process.env);
  if (!iso) {
    surfaceError(new Error("no_runtime_isolated_creds"), "route_iso");
    await finish("failed");
    return ack();
  }
  // The orchestrator sequences provider confirmation, TTS routing, the call and cleanup.
  const start = async () => {
    let status: "ended" | "failed" = "ended";
    try {
      await workflowStepsOrchestrator({
        runtimeConfig,
        meetingId: incoming.meetingId,
        callId: incoming.callId,
        boundName,
        boundTopic,
        providerEnv: process.env,
        onExecute: async (sm, extra: unknown) => {
          // Runs inside the orchestrator's execute step: routes TTS to the inference model and runs the call.
          let safeName = "";
          let safeTopic = "";
          let useModel = process.env.XAI_INFERENCE_MODEL || "inference";
          if (extra && typeof extra === "object") {
            const e = extra as Record<string, unknown>;
            const s = e.safe;
            if (s && typeof s === "object") {
              const so = s as Record<string, unknown>;
              safeName = typeof so.name === "string" ? so.name : "";
              safeTopic = typeof so.topic === "string" ? so.topic : "";
            } else if (typeof s === "string") {
              safeName = s;
            }
            if (typeof e.model === "string") useModel = e.model;
          }
          if (!safeName && !safeTopic) {
            safeName = boundName;
            safeTopic = boundTopic;
          }
          safeName = sanitizeTTSInput(safeName) as string;
          safeTopic = sanitizeTTSInput(safeTopic) as string;
          const model = useModel;
          // TTS uses the inference model unless the heavy provider is enabled at runtime.
          const sess = phoneSession(
            safeName,
            safeTopic,
            process.env.XAI_VOICE?.trim() || undefined,
            process.env.XAI_COLLECTION_ID?.trim() || "",
            model
          );
          const runWith = (token: string) =>
            runPhoneSession({
              callId: incoming.callId,
              apiKey: token,
              session: sess,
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
          try {
            await runWith(bearer.token).catch((err: unknown) => {
              const d = degradeFromError(err, sm.current);
              if (d === "degraded" && bearer.source === "oauth" && fallbackKey) return runWith(fallbackKey);
              throw err;
            });
          } catch (e) {
            sm.fail({ hop: "run", reason: e instanceof Error ? e.name : "run" });
            surfaceError(e, "route_onexec");
            throw e;
          }
          return { ok: true };
        },
        onCleanup: async (st) => {
          await finish(st);
        },
      });
    } catch (err) {
      status = "failed";
      surfaceError(err, "route_orch_catch");
      console.error("outbound voice failed", { hop: "orchestrator", reason: err instanceof Error ? err.name : "session" });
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
