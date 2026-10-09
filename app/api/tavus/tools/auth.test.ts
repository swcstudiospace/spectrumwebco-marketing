import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { legacyTavusKey, siteKey } from "@/lib/tavus";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { POST as buildPlan } from "./build-plan/route";
import { POST as captureBeat } from "./capture-beat/route";
import { POST as compareShapes } from "./compare-shapes/route";
import { POST as noteSplit } from "./note-split/route";
import { POST as pace } from "./pace/route";
import { POST as readback } from "./readback/route";
import { POST as voiceFollowup } from "./voice-followup/route";

const callTool = vi.mocked(convexCall);

type Handler = (request: Request) => Promise<Response>;

const routes: Array<[name: string, handler: Handler]> = [
  ["build-plan", buildPlan],
  ["compare-shapes", compareShapes],
  ["capture-beat", captureBeat],
  ["readback", readback],
  ["pace", pace],
  ["note-split", noteSplit],
  ["voice-followup", voiceFollowup],
];

const body = {
  conversation_id: "conv1",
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

beforeEach(() => {
  vi.stubEnv("SITE_SERVER_SECRET", "route-test-secret");
  callTool.mockReset();
  // One benign shape satisfies every handler that reaches Convex after a valid key.
  callTool.mockResolvedValue({ ok: true, id: "meet1", beat: "goal", text: "Ship it", endsAt: Date.now() + 20 * 60_000, draft: {} });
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
});
