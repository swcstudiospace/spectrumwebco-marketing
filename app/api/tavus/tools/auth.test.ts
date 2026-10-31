import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { legacyTavusKey, siteKey } from "@/lib/tavus";
import type * as Sms from "@/lib/sms";
import type * as Hindsight from "@/convex/lib/hindsight";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({
  mailResource: vi.fn(async () => true),
  mailResourceOverview: vi.fn(async () => true),
  mailCardLink: vi.fn(async () => true),
  mailBuildPlanPdf: vi.fn(async () => true),
}));
vi.mock("@/lib/sms", async (importOriginal) => {
  const actual = await importOriginal<typeof Sms>();
  return { ...actual, sendSms: vi.fn() };
});
vi.mock("@/convex/lib/hindsight", async (importOriginal) => {
  const actual = await importOriginal<typeof Hindsight>();
  return { ...actual, recallNotes: vi.fn() };
});

import { convexCall } from "@/lib/convex/server";
import { mailBuildPlanPdf, mailCardLink, mailResource, mailResourceOverview } from "@/lib/mailers";
import { sendSms } from "@/lib/sms";
import { recallNotes } from "@/convex/lib/hindsight";
import { POST as buildPlan } from "./build-plan/route";
import { POST as captureBeat } from "./capture-beat/route";
import { POST as compareShapes } from "./compare-shapes/route";
import { POST as confirmDraft } from "./confirm-draft/route";
import { POST as followupPreference } from "./followup-preference/route";
import { POST as noteSplit } from "./note-split/route";
import { POST as pace } from "./pace/route";
import { POST as readback } from "./readback/route";
import { POST as recallHindsight } from "./recall-hindsight/route";
import { POST as screenObserved } from "./screen-observed/route";
import { POST as sendResource } from "./send-resource/route";
import { POST as voiceFollowup } from "./voice-followup/route";

const callTool = vi.mocked(convexCall);
const fetchMock = vi.fn();
const mailers = [mailBuildPlanPdf, mailCardLink, mailResource, mailResourceOverview];
const limit = 32 * 1024;
const encoder = new TextEncoder();

type Handler = (request: Request) => Promise<Response>;

const routes: Array<[name: string, handler: Handler]> = [
  ["build-plan", buildPlan],
  ["compare-shapes", compareShapes],
  ["capture-beat", captureBeat],
  ["confirm-draft", confirmDraft],
  ["readback", readback],
  ["recall-hindsight", recallHindsight],
  ["pace", pace],
  ["note-split", noteSplit],
  ["voice-followup", voiceFollowup],
  ["send-resource", sendResource],
  ["followup-preference", followupPreference],
  ["screen-observed", screenObserved],
];

const body = {
  conversation_id: "conv1",
  consent: true,
  plan: "video-intake",
  beat: "goal",
  text: "Ship it",
  cue: "detail",
  askNext: "a",
  positionA: "b",
  positionB: "c",
};

function call(name: string, key?: string) {
  const url = new URL(`https://www.spectrumweb.co/api/tavus/tools/${name}`);
  if (key !== undefined) url.searchParams.set("key", key);
  return new Request(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
}

function callHeader(name: string, key?: string) {
  const url = new URL(`https://www.spectrumweb.co/api/tavus/tools/${name}`);
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(key === undefined ? {} : { "x-site-key": key }) },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
  for (const mailer of mailers) vi.mocked(mailer).mockClear();
  vi.mocked(sendSms).mockReset();
  vi.mocked(recallNotes).mockReset();
  fetchMock.mockReset();
  fetchMock.mockRejectedValue(new Error("unexpected provider fetch"));
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("HINDSIGHT_API_URL", "");
  vi.stubEnv("HINDSIGHT_API_KEY", "");
  // One benign shape satisfies every handler that reaches Convex after a valid key.
  callTool.mockImplementation(async (_kind, name) => {
    if (name === "draft:contactForResource") {
      return {
        id: "meet1",
        name: "Auth Probe",
        email: "probe@example.com",
        cardToken: "ab".repeat(16),
        resourcesSent: [],
        siteUrl: "https://example.test",
      };
    }
    return { ok: true, id: "meet1", beat: "goal", text: "Ship it", endsAt: Date.now() + 20 * 60_000, draft: {} };
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("tavus tool route auth", () => {
  it.each(routes)("%s rejects a missing key with an empty 401", async (name, handler) => {
    const res = await handler(call(name));
    expect(res.status).toBe(401);
    expect(await res.text()).toBe("");
  });

  it.each(routes)("%s rejects a wrong key with an empty 401", async (name, handler) => {
    const res = await handler(call(name, "nope"));
    expect(res.status).toBe(401);
    expect(await res.text()).toBe("");
  });

  it.each(routes)("%s accepts the site key", async (name, handler) => {
    const res = await handler(call(name, siteKey("tavus")));
    expect(res.status).not.toBe(401);
  });

  it.each(routes)("%s accepts the legacy key", async (name, handler) => {
    const res = await handler(call(name, legacyTavusKey()));
    expect(res.status).not.toBe(401);
  });

  it.each(routes)("%s accepts the x-site-key header with either key", async (name, handler) => {
    for (const key of [siteKey("tavus"), legacyTavusKey()]) {
      const res = await handler(callHeader(name, key));
      expect(res.status).not.toBe(401);
    }
  });

  it.each(routes)("%s rejects a missing or wrong header with an empty 401", async (name, handler) => {
    for (const req of [callHeader(name), callHeader(name, "nope")]) {
      const res = await handler(req);
      expect(res.status).toBe(401);
      expect(await res.text()).toBe("");
    }
  });
});

type Carrier = "query" | "header";

function toolUrl(name: string, carrier: Carrier, key?: string) {
  const url = new URL(`https://www.spectrumweb.co/api/tavus/tools/${name}`);
  if (carrier === "query" && key !== undefined) url.searchParams.set("key", key);
  return url;
}

function keyHeaders(carrier: Carrier, key?: string): Record<string, string> {
  return carrier === "header" && key !== undefined ? { "x-site-key": key } : {};
}

function streamCall(name: string, carrier: Carrier, key: string | undefined, chunks: Uint8Array[] | null, headers: Record<string, string> = {}) {
  let pulls = 0;
  const cancel = vi.fn();
  const body = new ReadableStream<Uint8Array>({
    pull(controller) {
      pulls += 1;
      if (chunks === null) throw new Error("unauthorised body must not be read");
      const chunk = chunks[pulls - 1];
      if (chunk) controller.enqueue(chunk);
      else controller.close();
    },
    cancel,
  }, { highWaterMark: 0 });
  const request = new Request(toolUrl(name, carrier, key), {
    method: "POST", headers: { ...keyHeaders(carrier, key), ...headers }, body, duplex: "half",
  } as RequestInit);
  return { request, body, cancel, pulls: () => pulls };
}

function expectNoEffects() {
  expect(callTool).not.toHaveBeenCalled();
  for (const mailer of mailers) expect(mailer).not.toHaveBeenCalled();
  expect(sendSms).not.toHaveBeenCalled();
  expect(recallNotes).not.toHaveBeenCalled();
  expect(fetchMock).not.toHaveBeenCalled();
}

function validBody(name: string): Record<string, unknown> {
  return {
    ...body,
    ...(name === "followup-preference" ? { channel: "email", windows: "Weekday mornings" } : {}),
    ...(name === "screen-observed" ? { kind: "code", summary: "A sign-in form" } : {}),
    ...(name === "recall-hindsight" ? { bank: "swc-solutions-architect", query: "stack" } : {}),
  };
}

function sizedBody(name: string, bytes: number) {
  const fields = { ...validBody(name), padding: "" };
  const paddingBytes = bytes - encoder.encode(JSON.stringify(fields)).byteLength;
  return encoder.encode(JSON.stringify({ ...fields, padding: "a".repeat(paddingBytes) }));
}

describe("twelve-tool bounded request boundary (AC-3)", () => {
  describe.each([
    ["missing query", "query", undefined],
    ["wrong query", "query", "nope"],
    ["missing header", "header", undefined],
    ["wrong header", "header", "nope"],
  ] as const)("%s", (_label, carrier, key) => {
    it.each(routes)("%s leaves a poisonous stream unread before returning an empty 401", async (name, handler) => {
      const { request, body, cancel, pulls } = streamCall(name, carrier, key, null);
      const response = await handler(request);
      expect(response.status).toBe(401);
      expect(await response.text()).toBe("");
      expect(pulls()).toBe(0);
      expect(cancel).not.toHaveBeenCalled();
      expect(body.locked).toBe(false);
      expect(request.bodyUsed).toBe(false);
      expectNoEffects();
    });

    it.each(routes)("%s still returns an unread empty 401 for a declared oversized poisonous stream", async (name, handler) => {
      const { request, body, cancel, pulls } = streamCall(name, carrier, key, null, { "content-length": String(limit + 1) });
      const response = await handler(request);
      expect(response.status).toBe(401);
      expect(await response.text()).toBe("");
      expect(pulls()).toBe(0);
      expect(cancel).not.toHaveBeenCalled();
      expect(body.locked).toBe(false);
      expect(request.bodyUsed).toBe(false);
      expectNoEffects();
    });
  });

  describe.each([
    ["current query", "query", () => siteKey("tavus")],
    ["legacy query", "query", legacyTavusKey],
    ["current header", "header", () => siteKey("tavus")],
    ["legacy header", "header", legacyTavusKey],
  ] as const)("%s", (_label, carrier, keyFor) => {
    const key = () => keyFor();

    it.each(routes)("%s refuses a declared oversize body with 413 before any work", async (name, handler) => {
      const { request, body, pulls } = streamCall(name, carrier, key(), [sizedBody(name, limit + 1)], {
        "content-length": String(limit + 1),
      });
      const response = await handler(request);
      expect(response.status).toBe(413);
      expect(await response.json()).toEqual({ ok: false, reason: "too_large" });
      expect(pulls()).toBe(0);
      expect(request.bodyUsed).toBe(false);
      expect(body.locked).toBe(false);
      expectNoEffects();
    });

    it.each(routes)("%s refuses actual chunked bytes over 32KiB before any work", async (name, handler) => {
      const bytes = sizedBody(name, limit + 1);
      const { request, body, cancel, pulls } = streamCall(name, carrier, key(), [
        bytes.subarray(0, limit), bytes.subarray(limit), encoder.encode("unread"),
      ]);
      const response = await handler(request);
      expect(response.status).toBe(413);
      expect(await response.json()).toEqual({ ok: false, reason: "too_large" });
      expect(pulls()).toBe(2);
      expect(cancel).toHaveBeenCalledOnce();
      expect(body.locked).toBe(false);
      expectNoEffects();
    });

    it.each(routes)("%s refuses understated content-length using actual bytes before any work", async (name, handler) => {
      const bytes = sizedBody(name, limit + 1);
      const { request, body, cancel, pulls } = streamCall(name, carrier, key(), [
        bytes.subarray(0, limit), bytes.subarray(limit), encoder.encode("unread"),
      ], { "content-length": "1" });
      const response = await handler(request);
      expect(response.status).toBe(413);
      expect(await response.json()).toEqual({ ok: false, reason: "too_large" });
      expect(pulls()).toBe(2);
      expect(cancel).toHaveBeenCalledOnce();
      expect(body.locked).toBe(false);
      expectNoEffects();
    });
  });

  describe.each([undefined, "application/json", "text/plain", "application/x-www-form-urlencoded"])(
    "native JSON with content-type %s",
    (contentType) => {
      it.each(routes)("%s accepts exactly 32KiB and reaches its existing domain path", async (name, handler) => {
        const bytes = sizedBody(name, limit);
        const { request } = streamCall(name, "header", siteKey("tavus"), [
          bytes.subarray(0, 17), bytes.subarray(17),
        ], contentType === undefined ? {} : { "content-type": contentType });
        const response = await handler(request);
        expect(response.status).toBe(200);
        const result = await response.json();
        if (name === "build-plan") {
          expect(result).toMatchObject({ id: "video-intake" });
        } else if (name === "recall-hindsight") {
          expect(result).toMatchObject({ ok: false, reason: "empty" });
        } else {
          expect(result).toMatchObject({ ok: true });
        }
        if (name === "send-resource") expect(mailResource).toHaveBeenCalledOnce();
        expect(sendSms).not.toHaveBeenCalled();
        expect(recallNotes).not.toHaveBeenCalled();
        expect(fetchMock).not.toHaveBeenCalled();
      });
    },
  );
});
