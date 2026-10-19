import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { legacyTavusKey, siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({
  mailResource: vi.fn(async () => true),
  mailResourceOverview: vi.fn(async () => true),
  mailCardLink: vi.fn(async () => true),
  mailBuildPlanPdf: vi.fn(async () => true),
}));

import { convexCall } from "@/lib/convex/server";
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
