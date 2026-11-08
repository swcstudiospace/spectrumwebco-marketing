import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn(), convexReady: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn() }));

import { convexCall, convexReady } from "@/lib/convex/server";
import { must } from "@/lib/must";
import { openSlots } from "./meetings";
import * as slots from "./slots";

const call = vi.mocked(convexCall);
const ready = vi.mocked(convexReady);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-10-12T00:00:00.000Z"));
  call.mockReset();
  ready.mockReset();
  ready.mockReturnValue(true);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("openSlots occupancy boundary", () => {
  it("propagates failed occupancy instead of advertising free candidates", async () => {
    const failure = new Error("isolated occupancy failure");
    call.mockRejectedValueOnce(failure);
    await expect(openSlots()).rejects.toBe(failure);
    expect(call.mock.calls.map(([, name]) => name)).toEqual(["meetings:busy"]);
  });

  it("returns actual generated candidates after a successful empty occupancy query", async () => {
    const candidates = slots.candidateSlots();
    expect(candidates.length).toBeGreaterThan(1);
    call.mockResolvedValueOnce({ busy: [] });
    expect(await openSlots()).toEqual(candidates);
    expect(call).toHaveBeenCalledWith("action", "meetings:busy", {
      secret: expect.any(String),
      from: must(candidates[0], "first candidate").getTime(),
      to: must(candidates[candidates.length - 1], "last candidate").getTime() + slots.SLOT_MINUTES * 60_000,
    });
  });

  it("excludes the occupied slot while keeping the exactly adjacent free slot", async () => {
    const candidates = slots.candidateSlots();
    const first = must(candidates[0], "first candidate");
    call.mockResolvedValueOnce({ busy: [{ start: first.getTime(), end: first.getTime() + slots.SLOT_MINUTES * 60_000 }] });
    const available = await openSlots();
    expect(available).toEqual(candidates.slice(1));
    expect(must(available[0], "first available slot").getTime()).toBe(first.getTime() + slots.SLOT_MINUTES * 60_000);
  });

  it("permits a later successful lookup after rejection without retaining fabricated inventory", async () => {
    call.mockRejectedValueOnce(new Error("isolated occupancy failure")).mockResolvedValueOnce({ busy: [] });
    await expect(openSlots()).rejects.toThrow("isolated occupancy failure");
    expect(await openSlots()).toEqual(slots.candidateSlots());
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("preserves genuinely absent candidates as a successful empty result without querying occupancy", async () => {
    vi.spyOn(slots, "candidateSlots").mockReturnValueOnce([]);
    expect(await openSlots()).toEqual([]);
    expect(call).not.toHaveBeenCalled();
  });

  it("preserves unconfigured Convex as a successful empty result without querying occupancy", async () => {
    ready.mockReturnValue(false);
    expect(await openSlots()).toEqual([]);
    expect(call).not.toHaveBeenCalled();
  });
});
