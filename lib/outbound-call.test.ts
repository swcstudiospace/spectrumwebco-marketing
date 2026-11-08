import { once } from "node:events";
import { createServer } from "node:http";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { outboundBlock, outboundStillOpen } from "@/convex/lib/outbound";
import { providerStatus } from "./xai-auth";
import {
  applyPhoneTool,
  callsUrl,
  e164,
  incomingCall,
  outboundTwiml,
  placeOutboundCall,
  runPhoneSession,
  sipUri,
  twimlUrl,
  OutboundCallerStateMachine,
  workflowStepsOrchestrator,
} from "./outbound-call";

const CONFIG = { accountSid: "ACtest", authToken: "api-pass", sender: "61412000000" };
const nativeFetch = globalThis.fetch;

async function localRedirectServer(status: 303 | 307 | 308) {
  const state = { requests: [] as { path: string; method: string; body: string }[], acceptedPosts: 0 };
  const server = createServer(async (request, response) => {
    try {
      let body = "";
      for await (const chunk of request) body += String(chunk);
      const path = request.url ?? "";
      const method = request.method ?? "";
      state.requests.push({ path, method, body });
      if (method === "POST") state.acceptedPosts++;
      if (path === "/calls") {
        response.writeHead(status, { location: "/destination", "content-type": "application/json", connection: "close" });
        response.end(JSON.stringify({ accepted: true }));
      } else {
        response.writeHead(404, { "content-type": "application/json", connection: "close" });
        response.end(JSON.stringify({ message: "receipt missing" }));
      }
    } catch {
      response.destroy();
    }
  });
  const listening = once(server, "listening");
  server.listen(0, "127.0.0.1");
  await listening;
  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    server.closeAllConnections();
    throw new Error("missing loopback port");
  }
  return {
    state,
    origin: `http://127.0.0.1:${address.port}`,
    async close() {
      const closed = Promise.withResolvers<void>();
      server.close((error) => error ? closed.reject(error) : closed.resolve());
      server.closeAllConnections();
      await closed.promise;
    },
  };
}

describe("outbound call gate", () => {
  it("refuses a missing number, an unticked booking, STOP, an unconfirmed YES, quiet hours and an open call", () => {
    expect(outboundBlock({ phone: null, smsOptIn: true, stopped: false, confirmed: true, quiet: false, open: false })).toBe("phone");
    expect(outboundBlock({ phone: "61412345678", smsOptIn: false, stopped: false, confirmed: true, quiet: false, open: false })).toBe("consent");
    expect(outboundBlock({ phone: "61412345678", smsOptIn: true, stopped: true, confirmed: true, quiet: false, open: false })).toBe("stopped");
    expect(outboundBlock({ phone: "61412345678", smsOptIn: true, stopped: false, confirmed: false, quiet: false, open: false })).toBe("unconfirmed");
    expect(outboundBlock({ phone: "61412345678", smsOptIn: true, stopped: false, confirmed: true, quiet: true, open: false })).toBe("quiet");
    expect(outboundBlock({ phone: "61412345678", smsOptIn: true, stopped: false, confirmed: true, quiet: false, open: true })).toBe("open");
    expect(outboundBlock({ phone: "61412345678", smsOptIn: true, stopped: false, confirmed: true, quiet: false, open: false })).toBeNull();
  });

  it("AC-1 keeps dialing and bridging pending without expiry while preserving the two-hour live policy", () => {
    for (const status of ["dialing", "bridging"]) {
      expect(outboundStillOpen(status, 0, 16 * 60 * 1000)).toBe(true);
      expect(outboundStillOpen(status, 0, 3 * 24 * 60 * 60 * 1000)).toBe(true);
    }
    expect(outboundStillOpen("live", 0, 2 * 60 * 60 * 1000 - 1)).toBe(true);
    expect(outboundStillOpen("live", 0, 2 * 60 * 60 * 1000)).toBe(false);
    expect(outboundStillOpen("failed", 0, 1)).toBe(false);
    expect(outboundStillOpen("ended", 0, 1)).toBe(false);
  });
});

describe("outbound TwiML", () => {
  it("bridges the answered call to the registered xAI SIP URI and names the meeting", () => {
    const xml = outboundTwiml(e164("61412000000"), "k123");
    expect(xml).toContain("sip:+61412000000@sip.voice.x.ai;transport=tls");
    expect(xml).toContain("sip:+61412000000@sip.voice.x.ai;transport=tls?X-Meeting-Id=k123");
    expect(xml).not.toContain("61412345678");
    expect(xml).not.toContain("<Header");
    expect(outboundTwiml("+61412000000", 'k"1')).toContain("X-Meeting-Id=k%221");
    expect(twimlUrl("k123", "https://www.spectrumweb.co")).toBe("https://www.spectrumweb.co/api/voice/twiml?meeting=k123");
    expect(callsUrl("ACtest")).toBe("https://api.twilio.com/2010-04-01/Accounts/ACtest/Calls.json");
  });

  it("reads the meeting id from the SIP header xAI forwards", () => {
    expect(incomingCall({
      data: { call_id: "call-1", sip_headers: [{ name: "X-Meeting-Id", value: "k123" }] },
    })).toEqual({ callId: "call-1", meetingId: "k123" });
    expect(incomingCall({ data: {} })).toBeNull();
  });
});

describe("CB10 outbound claim protocol", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("round-trips encoded meeting/claim through canonical URL and XML-escaped SIP metadata", () => {
    const meetingId = 'meeting /雪?&"';
    const claimId = "claim/+?&'雪";
    const canonical = new URL(twimlUrl(meetingId, "https://canonical.test/path", claimId));
    expect(canonical.origin).toBe("https://canonical.test");
    expect(canonical.pathname).toBe("/api/voice/twiml");
    expect([...canonical.searchParams]).toEqual([["meeting", meetingId], ["claim", claimId]]);
    const sip = sipUri("+61412000000", meetingId, claimId);
    const metadata = new URLSearchParams(sip.slice(sip.indexOf("?") + 1));
    expect([...metadata]).toEqual([["X-Meeting-Id", meetingId], ["X-Outbound-Claim-Id", claimId]]);
    const xml = outboundTwiml("+61412000000", meetingId, claimId);
    expect(xml).toContain(`X-Meeting-Id=${encodeURIComponent(meetingId)}&amp;X-Outbound-Claim-Id=${encodeURIComponent(claimId).replace(/'/g, "&apos;")}`);
    expect(xml).not.toContain("&X-Outbound-Claim-Id=");
    expect(incomingCall({ data: { call_id: "xai-1", sip_headers: [...metadata].map(([name, value]) => ({ name, value })) } })).toEqual({ callId: "xai-1", meetingId, claimId });
  });

  it("preserves actual legacy URL/SIP/parser shapes when the claim is omitted", () => {
    expect(twimlUrl("meeting /雪", "https://canonical.test")).toBe("https://canonical.test/api/voice/twiml?meeting=meeting+%2F%E9%9B%AA");
    expect(sipUri("+61412000000", "legacy")).toBe("sip:+61412000000@sip.voice.x.ai;transport=tls?X-Meeting-Id=legacy");
    expect(incomingCall({ data: { call_id: "xai-legacy", sip_headers: [{ name: "X-Meeting-Id", value: "legacy" }] } })).toEqual({ callId: "xai-legacy", meetingId: "legacy" });
  });

  it("reads case-insensitive same-value duplicate identities without inventing Twilio/xAI translation", () => {
    expect(incomingCall({ data: { call_id: "xai-not-twilio", sip_headers: [
      { name: "x-meeting-id", value: "m1" }, { name: "X-Meeting-Id", value: "m1" },
      { name: "x-outbound-claim-id", value: "c1" }, { name: "X-Outbound-Claim-Id", value: "c1" },
    ] } })).toEqual({ callId: "xai-not-twilio", meetingId: "m1", claimId: "c1" });
  });

  it.each([
    { extra: [{ name: "X-Outbound-Claim-Id", value: "" }] },
    { extra: [{ name: "X-Outbound-Claim-Id", value: "   " }] },
    { extra: [{ name: "X-Outbound-Claim-Id", value: 7 }] },
    { extra: [{ name: "X-Outbound-Claim-Id" }] },
    { extra: [{ name: "X-Outbound-Claim-Id", value: "c1" }, { name: "x-outbound-claim-id", value: "c2" }] },
    { extra: [{ name: "x-meeting-id", value: "different" }] },
    { extra: [{ name: "X-Meeting-Id", value: " " }] },
  ])("rejects invalid or conflicting present identity headers rather than dropping to legacy ($extra)", ({ extra }) => {
    expect(incomingCall({ data: { call_id: "xai-1", sip_headers: [{ name: "X-Meeting-Id", value: "m1" }, ...extra] } })).toBeNull();
  });

  it("rejects whitespace-only xAI call IDs", () => {
    expect(incomingCall({ data: { call_id: "  ", sip_headers: [{ name: "X-Meeting-Id", value: "m1" }] } })).toBeNull();
  });

  it("places one provider request with claim in its real Twilio form URL as the sixth argument", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA-with-claim" }));
    vi.stubGlobal("fetch", fetcher);
    expect(await placeOutboundCall("61412345678", "m /雪", CONFIG, "https://canonical.test", undefined, "c/+雪")).toEqual({ ok: true, id: "CA-with-claim" });
    expect(fetcher).toHaveBeenCalledOnce();
    const [url, request] = fetcher.mock.calls[0]!;
    expect(url).toBe("https://api.twilio.com/2010-04-01/Accounts/ACtest/Calls.json");
    expect(request).toMatchObject({ method: "POST", headers: { authorization: `Basic ${btoa("ACtest:api-pass")}`, "content-type": "application/x-www-form-urlencoded", accept: "application/json" } });
    const form = new URLSearchParams(String(request.body));
    expect([...form]).toEqual([["To", "+61412345678"], ["From", "+61412000000"], ["Url", "https://canonical.test/api/voice/twiml?meeting=m+%2F%E9%9B%AA&claim=c%2F%2B%E9%9B%AA"], ["Method", "POST"]]);
  });

  it.each([{}, { sid: "" }, { sid: "   " }, { sid: 42 }])("keeps nominal 2xx without a usable SID ambiguous (%j)", async (body) => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(body, { status: 201 }));
    vi.stubGlobal("fetch", fetcher);
    expect(await placeOutboundCall("61412345678", "m1", CONFIG)).toMatchObject({ ok: false, status: 201 });
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("keeps malformed successful provider JSON as an ambiguous 2xx result", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("not-json", { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    expect(await placeOutboundCall("61412345678", "m1", CONFIG)).toMatchObject({ ok: false, status: 200 });
    expect(fetcher).toHaveBeenCalledOnce();
  });
});

describe("REV-F56-01 native irreversible POST redirect boundary", () => {
  beforeEach(() => {
    vi.useRealTimers();
    vi.stubEnv("XAI_SUPER_HEAVY", "");
    vi.stubEnv("XAI_VOICE_PROVIDER", "grok-super-heavy");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it.each([303, 307, 308] as const)("placeOutboundCall preserves original %i without destination requests or a second action", async (status) => {
    const local = await localRedirectServer(status);
    const loopbackFetch: typeof fetch = (input, init) => {
      if (String(input) !== callsUrl(CONFIG.accountSid)) return Promise.reject(new Error("unexpected external URL"));
      // Only the initial provider URL is remapped. Native fetch itself handles
      // redirect mechanics, so default-follow code really reaches /destination.
      return nativeFetch(`${local.origin}/calls`, init);
    };
    vi.stubGlobal("fetch", loopbackFetch);
    try {
      const result = await placeOutboundCall("61412345678", "local-meeting", CONFIG, "https://canonical.test", undefined, "local-claim");
      expect(local.state.requests.map(({ path, method }) => ({ path, method }))).toEqual([{ path: "/calls", method: "POST" }]);
      expect(local.state.acceptedPosts).toBe(1);
      expect(result).toMatchObject({ ok: false, status });
    } finally {
      await local.close();
    }
  });
});

describe("phone agent", () => {
  it("speaks a catalogue plan and refuses an unknown one", async () => {
    const call = vi.fn().mockResolvedValue({ ok: true });
    const known = JSON.parse(await applyPhoneTool("lookup_build_plan", { plan: "video-intake" }, { conversationId: "call-1", secret: "s", call }));
    expect(known.say).toContain("Next.js");
    expect(known.say).not.toMatch(/\$|price|team of/i);
    expect(call).toHaveBeenCalledWith("mutation", "draft:setPlan", expect.objectContaining({ planId: "video-intake", conversationId: "call-1" }));
    const missing = JSON.parse(await applyPhoneTool("lookup_build_plan", { plan: "nope" }, { conversationId: "call-1", secret: "s", call }));
    expect(missing.say).toContain("don't have that plan");
  });

  it("does not claim a text was sent when the sender refuses", async () => {
    const said = JSON.parse(await applyPhoneTool("send_plan_text", {}, { conversationId: "call-1", secret: "s", call: vi.fn(), sendPlan: async () => false }));
    expect(said.say).toContain("couldn't text");
  });

  it("places the Twilio call at the signed TwiML URL", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA1" }));
    vi.stubGlobal("fetch", fetcher);
    const placed = await placeOutboundCall("61412345678", "k123", CONFIG, "https://www.spectrumweb.co");
    expect(placed).toEqual({ ok: true, id: "CA1" });
    const body = new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
    expect(body.get("To")).toBe("+61412345678");
    expect(body.get("From")).toBe("+61412000000");
    expect(body.get("Url")).toBe("https://www.spectrumweb.co/api/voice/twiml?meeting=k123");
    vi.unstubAllGlobals();
  });

  it("configures the session and returns the tool result on the same socket", async () => {
    const sent: string[] = [];
    const listeners = new Map<string, (event: { data?: unknown }) => void>();
    const socket = {
      addEventListener(type: string, listener: (event: { data?: unknown }) => void) {
        listeners.set(type, listener);
        if (type === "open") listener({});
      },
      send(data: string) {
        sent.push(data);
      },
      close() {
        listeners.get("close")?.({});
      },
    };
    const running = runPhoneSession({
      callId: "call-1",
      apiKey: "key",
      session: { voice: "eve" },
      onTool: async () => JSON.stringify({ say: "draft only" }),
      connect: () => socket,
    });
    await vi.waitFor(() => expect(sent.some((line) => line.includes("session.update"))).toBe(true));
    listeners.get("message")?.({ data: JSON.stringify({ type: "response.function_call_arguments.done", name: "readback", call_id: "fn1", arguments: "{}" }) });
    await vi.waitFor(() => expect(sent.some((line) => line.includes("function_call_output"))).toBe(true));
    socket.close();
    await running;
    expect(sent.find((line) => line.includes("function_call_output"))).toContain("draft only");
  });
});

describe("phone session", () => {
  function fakeSocket() {
    const sent: string[] = [];
    const listeners = new Map<string, (event: { data?: unknown }) => void>();
    const socket = {
      addEventListener(type: string, listener: (event: { data?: unknown }) => void) {
        listeners.set(type, listener);
        if (type === "open") listener({});
      },
      send(data: string) {
        sent.push(data);
      },
      close() {
        listeners.get("close")?.({});
      },
    };
    const emit = (data: unknown) => listeners.get("message")?.({ data: JSON.stringify(data) });
    return { sent, socket, emit };
  }

  it("sends a safe failure answer back on the socket when a tool throws", async () => {
    const fake = fakeSocket();
    const running = runPhoneSession({
      callId: "call-1",
      apiKey: "key",
      session: {},
      onTool: async () => {
        throw new Error("backend down");
      },
      connect: () => fake.socket,
    });
    await vi.waitFor(() => expect(fake.sent.some((line) => line.includes("session.update"))).toBe(true));
    fake.emit({ type: "response.function_call_arguments.done", name: "readback", call_id: "fn1", arguments: "{}" });
    await vi.waitFor(() => expect(fake.sent.some((line) => line.includes("function_call_output"))).toBe(true));
    expect(fake.sent.find((line) => line.includes("function_call_output"))).toContain("confirm it in writing");
    fake.socket.close();
    await running;
  });

  it("asks for a wrap-up and then hangs up, so the call ends inside the function limit", async () => {
    const fake = fakeSocket();
    await runPhoneSession({
      callId: "call-1",
      apiKey: "key",
      session: {},
      onTool: async () => "{}",
      connect: () => fake.socket,
      wrapUpAfterMs: 5,
      closeAfterMs: 30,
    });
    expect(fake.sent.some((line) => line.includes("Time is nearly up"))).toBe(true);
  });

  it("rejects when the socket closes before it opens", async () => {
    const socket = {
      addEventListener(type: string, listener: (event: { data?: unknown }) => void) {
        if (type === "close") listener({});
      },
      send() {},
      close() {},
    };
    await expect(runPhoneSession({
      callId: "call-1",
      apiKey: "key",
      session: {},
      onTool: async () => "{}",
      connect: () => socket,
    })).rejects.toThrow("voice_socket_closed");
  });

  it("settles after the grace when the socket ignores close", async () => {
    const fake = fakeSocket();
    const close = vi.fn();
    await runPhoneSession({
      callId: "call-1",
      apiKey: "key",
      session: {},
      onTool: async () => "{}",
      connect: () => ({ ...fake.socket, close }),
      wrapUpAfterMs: 5,
      closeAfterMs: 10,
      closeGraceMs: 10,
    });
    expect(close).toHaveBeenCalledOnce();
  });
});
describe("outbound-caller-state-machine (SPE-16280 n2 states, SPE-16281 n4)", () => {
  it("transitions through all 6 states with entry, tts assert, logs, re-eval per clarifs q1/q4", () => {
    const sm = new OutboundCallerStateMachine({ useHeavyProvider: true, reEvaluatePerCall: true });
    expect(sm.current).toBe("IDLE");
    sm.transition("CONNECTING", { hop: "test" });
    expect(sm.current).toBe("CONNECTING");
    sm.transition("TTS_GENERATION", { model: "inference-realtime" });
    expect(sm.current).toBe("TTS_GENERATION");
    sm.transition("IN_PROGRESS");
    expect(sm.current).toBe("IN_PROGRESS");
    sm.transition("COMPLETED");
    expect(sm.current).toBe("COMPLETED");
    const logs = sm.getLogs();
    expect(logs.length).toBeGreaterThan(6);
    expect(logs.some((l) => l.includes("entry"))).toBe(true);
    expect(logs.some((l) => l.includes("tts_assert"))).toBe(true);
    expect(logs.some((l) => l.includes("re-evaluate"))).toBe(true);
    expect(logs.some((l) => l.includes("transition"))).toBe(true);
  });

  it("mismatch and invalid trans go to ERROR with log", () => {
    const sm = new OutboundCallerStateMachine();
    sm.transition("IN_PROGRESS"); // invalid from IDLE
    expect(sm.current).toBe("ERROR");
    const logs = sm.getLogs();
    expect(logs.some((l) => l.includes("mismatch"))).toBe(true);
    sm.resetForTest();
    expect(sm.current).toBe("IDLE");
  });

  it("TTS assert fails to ERROR if not inference model and no heavy", () => {
    const sm = new OutboundCallerStateMachine({ useHeavyProvider: false });
    sm.transition("TTS_GENERATION", { model: "bad-model" });
    expect(sm.current).toBe("ERROR");
  });

  it("preserves the fifth RuntimeConfig provider override without adding a claim to legacy calls", async () => {
    vi.stubEnv("XAI_SUPER_HEAVY", "not-heavy");
    vi.spyOn(Date, "now").mockReturnValue(1_906_000_000_000);
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA-sm" }));
    vi.stubGlobal("fetch", fetcher);
    try {
      expect(await placeOutboundCall("61412345678", "k-sm", CONFIG, "https://example.com", { useHeavyProvider: true })).toEqual({ ok: true, id: "CA-sm" });
      expect(providerStatus().lastValidated).toBe(1_906_000_000_000);
      const form = new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
      expect(form.get("Url")).toBe("https://example.com/api/voice/twiml?meeting=k-sm");
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
      vi.restoreAllMocks();
    }
  });
});

describe("outbound caller lifecycle in production paths", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  // Captures the state-machine log records emitted through console.log.
  function captureStateLogs() {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    return () => spy.mock.calls
      .filter(([tag]) => tag === "[outbound-caller-state-machine]")
      .map(([, rec]) => JSON.parse(String(rec)) as { action: string; state: string; reason?: string });
  }

  function recordingSocket() {
    const sent: string[] = [];
    const listeners = new Map<string, (event: { data?: unknown }) => void>();
    const socket = {
      addEventListener(type: string, listener: (event: { data?: unknown }) => void) {
        listeners.set(type, listener);
        if (type === "open") listener({});
      },
      send(data: string) {
        sent.push(data);
      },
      close() {
        listeners.get("close")?.({});
      },
    };
    return { sent, listeners, socket };
  }

  it("a dial that Twilio accepts walks CONNECTING to COMPLETED with no mismatch", async () => {
    const logged = captureStateLogs();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ sid: "CA-ok" })));
    expect(await placeOutboundCall("61412345678", "m-ok", CONFIG, "https://example.com")).toEqual({ ok: true, id: "CA-ok" });
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "COMPLETED"]);
    expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
  });

  it("a dial that Twilio refuses ends in ERROR once with no mismatch", async () => {
    const logged = captureStateLogs();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ message: "no" }, { status: 400 })));
    expect(await placeOutboundCall("61412345678", "m-no", CONFIG, "https://example.com")).toMatchObject({ ok: false, status: 400 });
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "ERROR"]);
    expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
  });

  it("a socket error followed by close completes the session once", async () => {
    const logged = captureStateLogs();
    const { sent, listeners, socket } = recordingSocket();
    const running = runPhoneSession({
      callId: "call-err",
      apiKey: "key",
      session: {},
      onTool: async () => "{}",
      connect: () => socket,
      wrapUpAfterMs: 60_000,
      closeAfterMs: 60_000,
    });
    await vi.waitFor(() => expect(sent.some((line) => line.includes("session.update"))).toBe(true));
    listeners.get("error")?.({});
    listeners.get("close")?.({});
    await running;
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "TTS_GENERATION", "ERROR", "COMPLETED"]);
    expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
  });

  it("a close fired by the hang-up does not schedule a second completion", async () => {
    vi.useFakeTimers();
    try {
      const logged = captureStateLogs();
      const { socket } = recordingSocket();
      const running = runPhoneSession({
        callId: "call-close",
        apiKey: "key",
        session: {},
        onTool: async () => "{}",
        connect: () => socket,
        wrapUpAfterMs: 60_000,
        closeAfterMs: 5,
        closeGraceMs: 5,
      });
      await vi.advanceTimersByTimeAsync(5);
      await running;
      await vi.advanceTimersByTimeAsync(30);
      expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "TTS_GENERATION", "COMPLETED"]);
      expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("a rejected TTS model at CONNECTING stays in ERROR instead of being overwritten", () => {
    const logged = captureStateLogs();
    const sm = new OutboundCallerStateMachine({ useHeavyProvider: false });
    sm.transition("CONNECTING");
    sm.transition("TTS_GENERATION", { model: "bad-model" });
    expect(sm.current).toBe("ERROR");
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "ERROR"]);
  });

  it("fail() moves to ERROR once and never leaves COMPLETED", () => {
    const logged = captureStateLogs();
    const failing = new OutboundCallerStateMachine();
    failing.transition("CONNECTING");
    failing.fail({ hop: "a" });
    failing.fail({ hop: "b" });
    expect(failing.current).toBe("ERROR");
    const done = new OutboundCallerStateMachine();
    done.transition("CONNECTING");
    done.transition("COMPLETED");
    done.fail({ hop: "late" });
    expect(done.current).toBe("COMPLETED");
    expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
  });

  it("the orchestrator runs its five steps without a mismatch", async () => {
    const logged = captureStateLogs();
    const onCleanup = vi.fn(async () => {});
    const result = await workflowStepsOrchestrator({
      runtimeConfig: { useHeavyProvider: true },
      providerEnv: {},
      meetingId: "m-orch",
      onExecute: async () => "executed",
      onCleanup,
    });
    expect(result).toBe("executed");
    expect(onCleanup).toHaveBeenCalledWith("ended", expect.any(Array));
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "TTS_GENERATION", "IN_PROGRESS", "COMPLETED"]);
    expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
  });

  it("an execute failure that already set ERROR records no mismatch when the orchestrator catches it", async () => {
    const logged = captureStateLogs();
    const onCleanup = vi.fn(async () => {});
    await expect(workflowStepsOrchestrator({
      runtimeConfig: { useHeavyProvider: true },
      providerEnv: {},
      onExecute: async (sm) => {
        sm.transition("ERROR", { hop: "run" });
        throw new Error("socket went away");
      },
      onCleanup,
    })).rejects.toThrow("socket went away");
    expect(onCleanup).toHaveBeenCalledWith("failed", expect.any(Array));
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "TTS_GENERATION", "IN_PROGRESS", "ERROR"]);
    expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
  });

  it("a cleanup failure after COMPLETED is not recorded as a transition out of COMPLETED", async () => {
    const logged = captureStateLogs();
    await expect(workflowStepsOrchestrator({
      runtimeConfig: { useHeavyProvider: true },
      providerEnv: {},
      onExecute: async () => "ok",
      onCleanup: async (status) => {
        if (status === "ended") throw new Error("cleanup broke");
      },
    })).rejects.toThrow("cleanup broke");
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "TTS_GENERATION", "IN_PROGRESS", "COMPLETED"]);
    expect(logged().filter((r) => r.action === "mismatch")).toEqual([]);
  });

  it("a rejected TTS model lets the call run in ERROR and then complete, with only the model mismatch logged", async () => {
    const logged = captureStateLogs();
    const onExecute = vi.fn(async () => "ran");
    await expect(workflowStepsOrchestrator({
      runtimeConfig: { useHeavyProvider: false },
      providerEnv: { XAI_INFERENCE_MODEL: "bad-model" },
      onExecute,
    })).resolves.toBe("ran");
    expect(onExecute).toHaveBeenCalledOnce();
    expect(logged().filter((r) => r.action === "transition").map((r) => r.state)).toEqual(["CONNECTING", "ERROR", "COMPLETED"]);
    expect(logged().filter((r) => r.action === "mismatch").map((r) => r.reason)).toEqual(["tts_not_inference_model"]);
  });
});
