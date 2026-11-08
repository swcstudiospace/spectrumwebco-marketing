import { lookupPlan } from "@/lib/ming-plans";
import { twilioMessagesUrl, type SmsConfig } from "@/lib/sms";
import { site } from "@/lib/content";
import { voiceAgentSession } from "@/lib/voice-agent";
import { assertProvider, prepareProviderLock, sanitizeTTSInput, surfaceError, degradeFromError, isolateRuntimeCredentials } from "./xai-auth";

export const XAI_SIP_HOST = "sip.voice.x.ai";
export const PHONE_VOICE = "eve";
// Calls end before the 800 s function limit: prompt a wrap-up, then hang up.
const WRAP_UP_AFTER_MS = 11 * 60_000;
const CLOSE_AFTER_MS = 12.5 * 60_000;
const WRAP_UP = sanitizeTTSInput("Time is nearly up. Play back what you have, ask if it is right, thank them, and say Ove follows up in writing. Then say goodbye.");
const TOOL_FAILED = JSON.stringify({ say: sanitizeTTSInput("I don't have that in front of me. Ove will confirm it in writing.") });

const XML: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };


/**
 * Lifecycle of one outbound call: IDLE, CONNECTING, TTS_GENERATION, IN_PROGRESS, ERROR, COMPLETED.
 * Only the transitions listed in `validate` are legal. An illegal transition, or a TTS model that is
 * not an inference model when the heavy provider is off, moves the machine to ERROR and is logged.
 * Steps that do not change state (the provider lock, the socket open) are recorded with `annotate`.
 */
export type OutboundCallerState = "IDLE" | "CONNECTING" | "TTS_GENERATION" | "IN_PROGRESS" | "ERROR" | "COMPLETED";

export interface RuntimeConfig {
  useHeavyProvider?: boolean; // Super Heavy provider flag, read per call
  reEvaluatePerCall?: boolean;
}

export class OutboundCallerStateMachine {
  private state: OutboundCallerState = "IDLE";
  private readonly runtimeConfig: RuntimeConfig;
  private readonly logs: string[] = [];

  constructor(runtimeConfig: RuntimeConfig = {}) {
    this.runtimeConfig = { reEvaluatePerCall: true, ...runtimeConfig };
    this.entry("IDLE");
  }

  private entry(state: OutboundCallerState) {
    this.log("entry", state);
    if (state === "IDLE" && this.state !== "IDLE" && this.state !== "ERROR") this.mismatch("bad_idle_entry");
  }

  private log(action: string, state: OutboundCallerState, extra: Record<string, unknown> = {}) {
    const rec = JSON.stringify({ t: Date.now(), action, state, ...extra, runtime: this.runtimeConfig });
    this.logs.push(rec);
    console.log("[outbound-caller-state-machine]", rec);
  }

  private mismatch(reason: string) {
    this.log("mismatch", this.state, { reason });
    this.state = "ERROR";
    this.log("transition", "ERROR", { reason });
  }

  private validate(from: OutboundCallerState, to: OutboundCallerState): boolean {
    const allowed: Record<OutboundCallerState, OutboundCallerState[]> = {
      IDLE: ["CONNECTING", "ERROR"],
      CONNECTING: ["TTS_GENERATION", "IN_PROGRESS", "ERROR", "COMPLETED"],
      TTS_GENERATION: ["IN_PROGRESS", "ERROR", "COMPLETED"],
      IN_PROGRESS: ["COMPLETED", "ERROR"],
      ERROR: ["IDLE", "COMPLETED"],
      COMPLETED: [],
    };
    return (allowed[from] || []).includes(to);
  }

  get current(): OutboundCallerState { return this.state; }

  transition(next: OutboundCallerState, meta: Record<string, unknown> = {}) {
    const prev = this.state;
    if (this.runtimeConfig.reEvaluatePerCall) this.log("re-evaluate", prev, { next, ...meta });
    const model = typeof meta.model === "string" ? meta.model : undefined;
    if (next === "TTS_GENERATION" && !this.assertTTS(model)) return this.state;
    if (!this.validate(prev, next)) {
      this.mismatch(`invalid_${prev}_to_${next}`);
      return this.state;
    }
    this.state = next;
    this.log("transition", next, { from: prev, ...meta });
    this.entry(next);
    return this.state;
  }

  /** Records a step inside the current state without changing it. */
  annotate(action: string, meta: Record<string, unknown> = {}) {
    this.log(action, this.state, meta);
  }

  /** Moves to ERROR unless the machine has already errored or completed. */
  fail(meta: Record<string, unknown> = {}): OutboundCallerState {
    if (this.state === "ERROR" || this.state === "COMPLETED") return this.state;
    return this.transition("ERROR", meta);
  }

  private assertTTS(model?: string): boolean {
    // The TTS model must be an inference model unless the heavy provider is in use.
    const fromInference = !model || /inference|realtime|heavy/i.test(model) || !!this.runtimeConfig.useHeavyProvider;
    if (!fromInference) this.mismatch("tts_not_inference_model");
    this.log("tts_assert", this.state, { model, fromInference, heavy: !!this.runtimeConfig.useHeavyProvider });
    return fromInference;
  }

  getLogs(): string[] { return [...this.logs]; }

  resetForTest() {
    this.state = "IDLE";
    this.logs.length = 0;
    this.log("entry", "IDLE");
  }
}
export const WORKFLOW_ORCHESTRATION_STEPS = [
  "INIT_CONFIRM_HEAVY_PROVIDER",
  "PREPARE_LOCK_PROVIDER",
  "ROUTE_TO_INFERENCE_TTS",
  "EXECUTE_CALL",
  "HANDLE_TERMINATION_CLEANUP_LOG",
] as const;

export type WorkflowStep = typeof WORKFLOW_ORCHESTRATION_STEPS[number];

/**
 * Runs one outbound call in five steps: confirm the provider, take the provider lock, route TTS to
 * the inference model, execute, then clean up. A failure moves the machine to ERROR, is surfaced,
 * and is rethrown.
 */
export async function workflowStepsOrchestrator(config: {
  runtimeConfig?: RuntimeConfig;
  meetingId?: string;
  callId?: string;
  boundName?: string;
  boundTopic?: string;
  onExecute: (sm: OutboundCallerStateMachine, sessionOrDial: unknown) => Promise<unknown>;
  onCleanup?: (status: "ended" | "failed", logs: string[]) => Promise<void>;
  providerEnv?: Record<string, string | undefined>;
}) {
  const sm = new OutboundCallerStateMachine(config.runtimeConfig);
  const env = config.providerEnv || process.env;
  const useHeavy = !!config.runtimeConfig?.useHeavyProvider;
  try {
    // Step 1: confirm the heavy provider. This enters CONNECTING.
    sm.transition("CONNECTING", { step: "INIT_CONFIRM_HEAVY_PROVIDER", hop: "init", meetingId: config.meetingId, useHeavy });
    assertProvider(env, useHeavy);
    // Step 2: take the provider lock while still connecting.
    sm.annotate("provider_lock", { step: "PREPARE_LOCK_PROVIDER", hop: "lock" });
    prepareProviderLock(env, useHeavy);
    // Step 3: route TTS to the inference model.
    const safe = sanitizeTTSInput({ name: config.boundName, topic: config.boundTopic });
    const model = env.XAI_INFERENCE_MODEL?.trim() || "inference";
    sm.transition("TTS_GENERATION", { step: "ROUTE_TO_INFERENCE_TTS", hop: "route_tts", model, heavy: useHeavy });
    // Step 4: execute. A rejected TTS model has already moved the machine to ERROR; the call still runs.
    if (sm.current !== "ERROR") sm.transition("IN_PROGRESS", { step: "EXECUTE_CALL", hop: "exec" });
    const res = await config.onExecute(sm, { safe, model, callId: config.callId });
    // Step 5: clean up and log.
    sm.transition("COMPLETED", { step: "HANDLE_TERMINATION_CLEANUP_LOG", hop: "term" });
    if (config.onCleanup) await config.onCleanup("ended", sm.getLogs());
    return res;
  } catch (err) {
    const deg = degradeFromError(err, sm.current);
    sm.fail({ step: "HANDLE_TERMINATION_CLEANUP_LOG", hop: "err", reason: err instanceof Error ? err.name : "err", degrade: deg });
    surfaceError(err, "orchestrator_catch");
    if (config.onCleanup) await config.onCleanup("failed", sm.getLogs());
    throw err;
  }
}
export function xmlText(value: string) {
  return value.replace(/[&<>"']/g, (ch) => XML[ch] ?? ch);
}

export function e164(au: string) {
  return au.startsWith("+") ? au : `+${au}`;
}

export function sipUri(fromE164: string, meetingId: string, claimId?: string) {
  return `sip:${fromE164}@${XAI_SIP_HOST};transport=tls?X-Meeting-Id=${encodeURIComponent(meetingId)}${claimId === undefined ? "" : `&X-Outbound-Claim-Id=${encodeURIComponent(claimId)}`}`;
}

export function twimlUrl(meetingId: string, origin = site.url, claimId?: string) {
  const url = new URL("/api/voice/twiml", origin);
  url.searchParams.set("meeting", meetingId);
  if (claimId !== undefined) url.searchParams.set("claim", claimId);
  return url.toString();
}

export function callsUrl(accountSid: string) {
  return twilioMessagesUrl(accountSid).replace(/Messages\.json$/, "Calls.json");
}

export function outboundTwiml(fromE164: string, meetingId: string, claimId?: string) {
  const target = xmlText(sipUri(fromE164, meetingId, claimId));
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Dial answerOnBridge="true" timeout="25"><Sip>${target}</Sip></Dial></Response>`;
}

export function sipHeader(headers: { name?: string; value?: string }[] | undefined, name: string) {
  const wanted = name.toLowerCase();
  const found = headers?.find((header) => header.name?.toLowerCase() === wanted);
  return typeof found?.value === "string" ? found.value : "";
}

function sipHeaderItem(item: unknown) {
  if (!item || typeof item !== "object") return [];
  return [{
    name: "name" in item && typeof item.name === "string" ? item.name : undefined,
    value: "value" in item && typeof item.value === "string" ? item.value : undefined,
  }];
}

export function incomingCall(body: unknown): { callId: string; meetingId: string; claimId?: string } | null {
  if (!body || typeof body !== "object" || !("data" in body)) return null;
  const data = body.data;
  if (!data || typeof data !== "object" || !("call_id" in data) || typeof data.call_id !== "string" || !data.call_id.trim()) return null;
  const headers = "sip_headers" in data && Array.isArray(data.sip_headers) ? data.sip_headers.flatMap(sipHeaderItem) : undefined;
  for (const name of ["X-Meeting-Id", "X-Outbound-Claim-Id"]) {
    const value = sipHeader(headers, name);
    // Keep provider strings exact: SIP query encoding was already decoded by
    // the provider. Present malformed or conflicting metadata is not legacy.
    if (headers?.some((header) => header.name?.toLowerCase() === name.toLowerCase() &&
        (typeof header.value !== "string" || !header.value.trim() || header.value !== value))) return null;
  }
  const meetingId = sipHeader(headers, "X-Meeting-Id");
  const claimId = sipHeader(headers, "X-Outbound-Claim-Id");
  return claimId ? { callId: data.call_id, meetingId, claimId } : { callId: data.call_id, meetingId };
}

export function phoneSession(name: string, topic: string, voice = PHONE_VOICE, collectionId = "", inferenceModel?: string) {
  return voiceAgentSession({ name, topic, voice, collectionId, model: inferenceModel });
}

type ToolCall = (kind: "query" | "mutation", name: string, args: Record<string, unknown>) => Promise<unknown>;

function textArg(value: unknown) {
  return typeof value === "string" ? value : "";
}

function said(say: string, extra: Record<string, unknown> = {}) {
  return JSON.stringify({ say, ...extra });
}

function toolAccepted(value: unknown) {
  return !!value && typeof value === "object" && "ok" in value && value.ok === true;
}

function toolReason(value: unknown) {
  if (!value || typeof value !== "object" || !("reason" in value)) return "";
  return typeof value.reason === "string" ? value.reason : "";
}

function stringField(value: unknown, key: string) {
  if (!value || typeof value !== "object" || !(key in value)) return "";
  const field = value[key as keyof typeof value];
  return typeof field === "string" ? field : "";
}

function draftLines(value: unknown) {
  if (!value || typeof value !== "object" || !("draft" in value) || !value.draft || typeof value.draft !== "object") return [];
  const draft = value.draft;
  return ["goal", "constraints", "candidateArchitecture", "firstSlice", "openQuestion"].flatMap((key) => {
    const line = stringField(draft, key);
    return line ? [line] : [];
  });
}

export async function applyPhoneTool(
  name: string,
  args: Record<string, unknown>,
  ctx: { conversationId: string; secret: string; call: ToolCall; sendPlan?: () => Promise<boolean> },
): Promise<string> {
  const planId = textArg(args.plan) || textArg(args.planId);
  if (name === "lookup_build_plan") {
    const plan = lookupPlan(planId);
    if (!plan) return said("I don't have that plan. I'll leave it for Ove.");
    if (ctx.conversationId) {
      await ctx.call("mutation", "draft:setPlan", {
        secret: ctx.secret,
        conversationId: ctx.conversationId,
        planId: plan.id,
      });
    }
    return said(plan.spoken);
  }
  if (name === "compare_shapes") {
    const plan = lookupPlan(planId);
    if (!plan) return said("I don't have that plan. I'll leave it for Ove.");
    const choice = textArg(args.choice).toLowerCase();
    if (choice === "a" || choice === "b") {
      const stored = await ctx.call("mutation", "draft:chooseShape", {
        secret: ctx.secret,
        conversationId: ctx.conversationId,
        planId: plan.id,
        choice,
      });
      const picked = plan.shapes.find((shape) => shape.id === choice);
      if (!toolAccepted(stored) || !picked) return said("I couldn't store that choice. Ove confirms it in writing.");
      return said(`${picked.spoken} I'll put that on the card as the closer draft. It's not agreed scope.`);
    }
    return said(`${plan.shapes[0].spoken} Or: ${plan.shapes[1].spoken} Ove still confirms it in writing.`);
  }
  if (name === "capture_beat") {
    const stored = await ctx.call("mutation", "draft:captureBeat", {
      secret: ctx.secret,
      conversationId: ctx.conversationId,
      beat: textArg(args.beat),
      text: textArg(args.text),
    });
    if (!toolAccepted(stored)) {
      return said(toolReason(stored) === "blocked" ? "I can't store that. Ove confirms it in writing." : "I couldn't store that beat. Ove confirms it in writing.");
    }
    return said("I'll put that on the card. It's a draft, not agreed scope.");
  }
  if (name === "readback") {
    const card = await ctx.call("query", "draft:readCard", { secret: ctx.secret, conversationId: ctx.conversationId });
    const lines = draftLines(card);
    return said(lines.length ? lines.join(" ") : "The card is still empty. Ove confirms it in writing.");
  }
  if (name === "confirm_draft") {
    const stored = await ctx.call("mutation", "draft:confirmCard", {
      secret: ctx.secret,
      conversationId: ctx.conversationId,
      text: textArg(args.text),
    });
    return said(toolAccepted(stored) ? "You confirmed that draft. Ove still confirms it in writing." : "I couldn't record that. Ove confirms it in writing.");
  }
  if (name === "send_plan_text") {
    const sent = ctx.sendPlan ? await ctx.sendPlan() : false;
    return said(sent ? "I've sent the build plan by text. I won't read the link out." : "I couldn't text that from here. Ove will confirm it in writing.");
  }
  return said("I can't do that from this call. Ove confirms it in writing.");
}

export async function placeOutboundCall(to: string, meetingId: string, config: SmsConfig, origin = site.url, runtimeConfig?: RuntimeConfig, claimId?: string) {
  const sm = new OutboundCallerStateMachine(runtimeConfig);
  // workflow step 1: init confirm heavy provider (enforce)
  sm.transition("CONNECTING", { step: "INIT_CONFIRM_HEAVY_PROVIDER", hop: "dial_init", meetingId });
  try { assertProvider(process.env, !!runtimeConfig?.useHeavyProvider); } catch (e) { surfaceError(e, "place_provider"); }
  // step 2: prepare lock provider
  sm.annotate("provider_lock", { step: "PREPARE_LOCK_PROVIDER", hop: "dial_lock" });
  try { prepareProviderLock(process.env, !!runtimeConfig?.useHeavyProvider); } catch (err) { console.error("provider lock failed", { hop: "provider-lock", reason: err instanceof Error ? err.name : "lock" }); /* degrade later */ }
  sm.annotate("dial", { hop: "dial", meetingId });
  const toNumber = e164(to);
  const fromNumber = e164(config.sender);
  try {
    const res = await fetch(callsUrl(config.accountSid), {
      method: "POST",
      redirect: "manual",
      headers: {
        authorization: `Basic ${btoa(`${config.accountSid}:${config.authToken}`)}`,
        "content-type": "application/x-www-form-urlencoded",
        accept: "application/json",
      },
      body: new URLSearchParams({ To: toNumber, From: fromNumber, Url: twimlUrl(meetingId, origin, claimId), Method: "POST" }).toString(),
      signal: AbortSignal.timeout(4500),
    });
    const data: unknown = await res.json().catch(() => ({}));
    const sid = stringField(data, "sid");
    if (res.ok && sid.trim()) {
      sm.transition("COMPLETED", { hop: "dial", id: sid });
      return { ok: true as const, id: sid };
    }
    const errInfo = { hop: "dial", status: res.status };
    sm.fail(errInfo);
    surfaceError(new Error(`dial_${res.status}`), "place_dial");
    return { ok: false as const, status: res.status, reason: stringField(data, "message") || res.statusText };
  } catch (err) {
    const deg = degradeFromError(err, sm.current);
    sm.fail({ hop: "dial", reason: err instanceof Error ? err.name : "network", degrade: deg });
    surfaceError(err, "place_dial_catch");
    return { ok: false as const, status: 0, reason: err instanceof Error ? err.name : "network", degrade: deg };
  }
}

type PhoneSocket = {
  addEventListener(type: string, listener: (event: { data?: unknown }) => void): void;
  send(data: string): void;
  close(): void;
};

// undici's WebSocket accepts a headers init. The DOM lib only types protocol strings.
const openVoiceSocket = WebSocket as unknown as new (url: string, options: { headers: Record<string, string> }) => PhoneSocket;

export async function runPhoneSession(input: {
  callId: string;
  apiKey: string;
  session: Record<string, unknown>;
  onTool: (name: string, args: Record<string, unknown>) => Promise<string>;
  connect?: (url: string, headers: Record<string, string>) => PhoneSocket;
  wrapUpAfterMs?: number;
  closeAfterMs?: number;
  closeGraceMs?: number;
  runtimeConfig?: RuntimeConfig;
}) {
  if (!input.apiKey || !input.callId) return;
  // Credential isolation: report a runtime key that differs from the key this session was given.
  const isolated = isolateRuntimeCredentials();
  if (isolated && isolated.token !== input.apiKey) {
    surfaceError(new Error("runtime_cred_isolation_violation"), "run_isolate");
  }
  const sm = new OutboundCallerStateMachine(input.runtimeConfig);
  // Step 1: confirm the heavy provider. This enters CONNECTING.
  sm.transition("CONNECTING", { step: "INIT_CONFIRM_HEAVY_PROVIDER", hop: "run_init" });
  try { assertProvider(process.env, !!input.runtimeConfig?.useHeavyProvider); } catch (e) { surfaceError(e, "run_provider"); }
  // Step 2: take the provider lock while still connecting.
  sm.annotate("provider_lock", { step: "PREPARE_LOCK_PROVIDER", hop: "run_lock" });
  try { prepareProviderLock(process.env, !!input.runtimeConfig?.useHeavyProvider); } catch (err) { console.error("provider lock failed", { hop: "provider-lock", reason: err instanceof Error ? err.name : "lock" }); }
  // Step 3: route TTS to the session's model. assertTTS checks that model when the transition is made.
  let model: string | undefined;
  const s = input.session;
  if (s && typeof s === "object" && !Array.isArray(s) && "model" in s) {
    const m = (s as Record<string, unknown>).model;
    if (typeof m === "string") model = m;
  }
  sm.transition("TTS_GENERATION", { step: "ROUTE_TO_INFERENCE_TTS", hop: "run_route_tts", model: model ?? "inference" });
  sm.annotate("voice_ws", { hop: "voice_ws" });
  const url = `wss://api.x.ai/v1/realtime?call_id=${encodeURIComponent(input.callId)}`;
  const headers = { authorization: `Bearer ${input.apiKey}` };
  const ws = input.connect ? input.connect(url, headers) : new openVoiceSocket(url, { headers });
  await new Promise<void>((resolve, reject) => {
    ws.addEventListener("open", () => resolve());
    ws.addEventListener("error", () => reject(new Error("voice_socket")));
    ws.addEventListener("close", () => reject(new Error("voice_socket_closed")));
  });
  sm.annotate("session_update", { hop: "session_update" });
  // Sanitize instructions before they reach the TTS model.
  let sanSess: Record<string, unknown> = { ...input.session };
  const instr = sanSess.instructions;
  if (typeof instr === "string") {
    sanSess = { ...sanSess, instructions: sanitizeTTSInput(instr) };
  }
  ws.send(JSON.stringify({ type: "session.update", session: sanSess }));
  await new Promise<void>((resolve) => {
    let grace: NodeJS.Timeout | undefined;
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      clearTimeout(wrapUp);
      clearTimeout(hangUp);
      clearTimeout(grace);
      sm.transition("COMPLETED", { hop: "settle" });
      resolve();
    };
    const wrapUp = setTimeout(
      () => ws.send(JSON.stringify({ type: "response.create", response: { instructions: sanitizeTTSInput(WRAP_UP) } })),
      input.wrapUpAfterMs ?? WRAP_UP_AFTER_MS,
    );
    const hangUp = setTimeout(() => {
      ws.close();
      // A close that settled the call during ws.close() leaves no grace timer behind.
      if (!settled) grace = setTimeout(settle, input.closeGraceMs ?? 15_000);
    }, input.closeAfterMs ?? CLOSE_AFTER_MS);
    ws.addEventListener("close", settle);
    ws.addEventListener("error", () => {
      const deg = degradeFromError(new Error("ws_error"), "ERROR");
      sm.fail({ hop: "ws_error", degrade: deg });
      surfaceError(new Error("ws_error"), "run_phone_ws");
      settle();
    });
    ws.addEventListener("message", (event: { data?: unknown }) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(String(event.data ?? ""));
      } catch {
        return;
      }
      if (!parsed || typeof parsed !== "object" || !("type" in parsed) || parsed.type !== "response.function_call_arguments.done") return;
      const toolName = "name" in parsed && typeof parsed.name === "string" ? parsed.name : "";
      const toolCallId = "call_id" in parsed && typeof parsed.call_id === "string" ? parsed.call_id : "";
      if (!toolName || !toolCallId) return;
      let args: Record<string, unknown> = {};
      const rawArgs = "arguments" in parsed && typeof parsed.arguments === "string" ? parsed.arguments : "{}";
      try {
        const raw: unknown = JSON.parse(rawArgs);
        if (raw && typeof raw === "object" && !Array.isArray(raw)) args = Object.fromEntries(Object.entries(raw));
      } catch {
        args = {};
      }
      void input.onTool(toolName, args)
        .catch(() => TOOL_FAILED)
        .then((output) => {
          ws.send(JSON.stringify({
            type: "conversation.item.create",
            item: { type: "function_call_output", call_id: toolCallId, output },
          }));
          ws.send(JSON.stringify({ type: "response.create" }));
        });
    });
  });
}
