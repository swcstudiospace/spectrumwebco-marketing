import { convexTest } from "convex-test";
import { makeFunctionReference } from "convex/server";
import schema from "@/convex/schema";
import { must } from "@/lib/must";
import { signOutboundOp } from "@/convex/lib/outboundOpMac";
import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as OutboundCall from "@/lib/outbound-call";

const afterMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("next/server", () => ({ after: afterMock }));
vi.mock("@/lib/outbound-call", async (importOriginal) => {
  const actual = await importOriginal<typeof OutboundCall>();
  return { ...actual, runPhoneSession: vi.fn() };
});

import { convexCall } from "@/lib/convex/server";
import { runPhoneSession } from "@/lib/outbound-call";
import { clearVoiceBearerCache } from "@/lib/xai-auth";
import { POST } from "./route";

const call = vi.mocked(convexCall);
const run = vi.mocked(runPhoneSession);
const KEY = Buffer.from("spectrum-web-co-xai-fallback-test-key");
const SECRET = `whsec_${KEY.toString("base64")}`;
const OP_KEY = "spectrum-web-co-xai-fallback-op-test-key";

function request(meetingId = "k9", claimId?: string) {
  const raw = JSON.stringify({
    type: "realtime.call.incoming",
    data: { call_id: "call-9", sip_headers: [
      { name: "X-Meeting-Id", value: meetingId },
      ...(claimId === undefined ? [] : [{ name: "X-Outbound-Claim-Id", value: claimId }]),
    ] },
  });
  const id = "msg_fallback_1";
  const ts = String(Math.floor(Date.now() / 1000));
  const signature = `v1,${createHmac("sha256", KEY).update(`${id}.${ts}.${raw}`).digest("base64")}`;
  return new Request("https://www.spectrumweb.co/api/voice/xai", {
    method: "POST",
    headers: { "webhook-id": id, "webhook-timestamp": ts, "webhook-signature": signature, "content-type": "application/json" },
    body: raw,
  });
}

describe("xAI voice authentication fallback", () => {
  beforeEach(() => {
    clearVoiceBearerCache();
    vi.stubEnv("XAI_SIP_WEBHOOK_SECRET", SECRET);
    vi.stubEnv("SITE_SERVER_SECRET", "test-secret");
    vi.stubEnv("XAI_OAUTH_REFRESH_TOKEN", "refresh-1");
    vi.stubEnv("XAI_API_KEY", "api-key-1");
    vi.stubEnv("XAI_SUPER_HEAVY", "");
    vi.stubEnv("XAI_HEAVY_PROVIDER", "");
    vi.stubEnv("XAI_VOICE_PROVIDER", "grok-super-heavy");
    vi.stubEnv("OUTBOUND_OP_KEY", OP_KEY);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ access_token: "oauth-1", expires_in: 3600 })));
    call.mockReset();
    run.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each([false, true])("CB11 retries OAuth with the API key on one real bound identity, then ends once (claim=%s)", async (withClaim) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    const starts: (() => unknown)[] = [];
    afterMock.mockReset();
    afterMock.mockImplementation((fn: () => unknown) => { starts.push(fn); });
    const t = convexTest(schema, {
      "./_generated/api.js": async () => ({}),
      "./voice.ts": () => import("@/convex/voice"),
    });
    const meetingId = await t.run(async (ctx) => {
      const id = await ctx.db.insert("meetings", {
        name: "Ada", email: "ada@example.test", topic: "intake", phone: "0412345678", smsOptIn: true,
        mode: "scheduled", startsAt: Date.now(), endsAt: Date.now() + 1_800_000,
        timezone: "Australia/Sydney", siteUrl: "https://www.spectrumweb.co", status: "scheduled",
        attempts: 0, lastError: "", createdAt: Date.now(),
      });
      await ctx.db.insert("smsConsents", { phone: "61412345678", consentedAt: Date.now(), confirmedAt: Date.now(), kinds: ["invite", "plan"], stopped: false, updatedAt: Date.now() });
      return id;
    });
    const claimed = await t.mutation(makeFunctionReference<"mutation", { secret: string; meetingId: string; opMac: string; opTs: number; opNonce: string }, { ok: boolean; claimId?: string }>("voice:claimOutbound"), { secret: "test-secret", meetingId, ...(await signOutboundOp({ op: "claim", meetingId })) });
    expect(claimed).toMatchObject({ ok: true, claimId: expect.any(String) });
    const claimId = claimed.claimId;
    if (!claimId) throw new Error("missing actual claim");
    const finished: unknown[] = [];
    call.mockImplementation(async <T>(kind: "query" | "mutation" | "action", name: string, args: Record<string, unknown>) => {
      if (kind !== "mutation") throw new Error("unexpected RPC kind");
      const result = await t.mutation(makeFunctionReference<"mutation", Record<string, unknown>, unknown>(name), args);
      if (name === "voice:finishOutbound") finished.push(result);
      return result as T;
    });
    run.mockRejectedValueOnce(new Error("voice_socket")).mockResolvedValueOnce(undefined);
    const res = await POST(request(meetingId, withClaim ? claimId : undefined));
    expect(res.status).toBe(200);
    expect(starts).toHaveLength(1);
    await must(starts[0], "scheduled start")();
    expect(finished).toEqual([{ ok: true, claimId, duplicate: false }]);
    expect(run.mock.calls.map(([input]) => [input.callId, input.apiKey])).toEqual([["call-9", "oauth-1"], ["call-9", "api-key-1"]]);
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1);
    expect(call.mock.calls.filter(([, name]) => name === "voice:bindPhoneCall")).toHaveLength(1);
    expect(call.mock.calls.find(([, name]) => name === "voice:finishOutbound")?.[2]).toEqual({ secret: "test-secret", meetingId, claimId, xaiCallId: "call-9", status: "ended", opMac: expect.any(String), opTs: expect.any(Number), opNonce: expect.any(String) });
    const snapshot = () => t.run(async (ctx) => ({
      rows: await ctx.db.query("outboundCalls").collect(),
      meeting: await ctx.db.get(meetingId),
      scheduler: await ctx.db.system.query("_scheduled_functions").collect(),
    }));
    const ended = await snapshot();
    expect(ended.rows).toMatchObject([{ status: "ended", xaiCallId: "call-9" }]);
    expect(ended.meeting?.phoneCallId).toBe("call-9");
    expect(ended.scheduler).toHaveLength(1);
    expect((await POST(request(meetingId, withClaim ? claimId : undefined))).status).toBe(200);
    expect(await snapshot()).toEqual(ended);
    expect(run).toHaveBeenCalledTimes(2);
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1);
  });
});
