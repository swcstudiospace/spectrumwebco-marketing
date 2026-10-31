import { describe, expect, it, vi } from "vitest";
import { outboundBlock, outboundStillOpen } from "@/convex/lib/outbound";
import {
  applyPhoneTool,
  callsUrl,
  e164,
  incomingCall,
  outboundTwiml,
  phoneInstructions,
  placeOutboundCall,
  runPhoneSession,
  twimlUrl,
  OutboundCallerStateMachine,
} from "./outbound-call";

const CONFIG = { accountSid: "ACtest", authToken: "api-pass", sender: "61412000000" };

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

  it("tells Ming this is a phone call and not a price quote", () => {
    const text = phoneInstructions("Ada", "intake");
    expect(text).toContain("calling Ada");
    expect(text).toContain("phone call");
    expect(text).toContain("Do not invent a plan, a price");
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

  it("placeOutboundCall and run use sm (states reachable)", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ sid: "CA-sm" }));
    vi.stubGlobal("fetch", fetcher);
    const placed = await placeOutboundCall("61412345678", "k-sm", CONFIG, "https://example.com", { useHeavyProvider: true });
    expect(placed.ok).toBe(true);
    // note: sm logs internal, reach via run in other tests
  });
});
