import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const boundary = vi.hoisted(() => ({ ready: vi.fn(), status: vi.fn(), busy: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  convexReady: boundary.ready,
  convexCall: vi.fn(async (_kind: string, name: string) => {
    if (name === "meetings:status") return boundary.status();
    if (name === "meetings:busy") return boundary.busy();
    throw new Error(`Unexpected isolated Convex call: ${name}`);
  }),
}));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn() }));

import { booking } from "@/lib/content";
import { must } from "@/lib/must";
import * as slots from "@/lib/slots";
import { GET } from "./route";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-10-12T00:00:00.000Z"));
  vi.stubEnv("SITE_SERVER_SECRET", "isolated-slots-test-secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
  boundary.ready.mockReset();
  boundary.ready.mockReturnValue(true);
  boundary.status.mockReset();
  boundary.status.mockResolvedValue({ tavus: true, voice: false });
  boundary.busy.mockReset();
  boundary.busy.mockResolvedValue({ busy: [] });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("GET /api/meetings/slots with the real inventory helper", () => {
  it("returns 503 no-store without fictitious availability or provider error details", async () => {
    boundary.busy.mockRejectedValueOnce(new Error("PRIVATE_OCCUPANCY_PROVIDER_DETAILS"));
    const res = await GET();
    expect(res.status).toBe(503);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expect(boundary.busy).toHaveBeenCalledTimes(1);
  });

  it("records the lookup cause server-side while keeping the generic 503 body", async () => {
    boundary.busy.mockRejectedValueOnce(new Error("isolated slots lookup failure"));
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false, message: booking.states.failed });
    expect(console.error).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith("meetings slots failed", "isolated slots lookup failure");
  });

  it("preserves the successful wire shape and exact generated slots", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({
      slots: slots.candidateSlots().map((slot) => slot.toISOString()),
      now: true,
      live: true,
      zone: slots.ZONE,
    });
  });

  it("returns real filtered inventory, not occupied candidates", async () => {
    const candidates = slots.candidateSlots();
    const first = must(candidates[0], "first candidate slot");
    boundary.busy.mockResolvedValueOnce({ busy: [{ start: first.getTime(), end: first.getTime() + slots.SLOT_MINUTES * 60_000 }] });
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ slots: candidates.slice(1).map((slot) => slot.toISOString()) });
  });

  it("recovers on a subsequent successful request after failed occupancy", async () => {
    boundary.busy.mockRejectedValueOnce(new Error("isolated inventory failure"));
    expect((await GET()).status).toBe(503);
    const recovered = await GET();
    expect(recovered.status).toBe(200);
    expect(recovered.headers.get("Cache-Control")).toBe("no-store");
    expect(await recovered.json()).toEqual({
      slots: slots.candidateSlots().map((slot) => slot.toISOString()),
      now: true,
      live: true,
      zone: slots.ZONE,
    });
  });

  it("preserves genuine empty candidates as successful empty scheduling while live remains enabled", async () => {
    vi.spyOn(slots, "candidateSlots").mockReturnValueOnce([]);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ slots: [], now: true, live: true, zone: slots.ZONE });
    expect(boundary.busy).not.toHaveBeenCalled();
  });

  it("preserves the unconfigured empty-success branch without status or occupancy calls", async () => {
    boundary.ready.mockReturnValue(false);
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ slots: [], now: false, live: false, zone: slots.ZONE });
    expect(boundary.status).not.toHaveBeenCalled();
    expect(boundary.busy).not.toHaveBeenCalled();
  });

  it("does not turn disabled live booking into an inventory error or erase valid scheduled candidates", async () => {
    boundary.status.mockResolvedValueOnce({ tavus: false, voice: false });
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      slots: slots.candidateSlots().map((slot) => slot.toISOString()),
      now: false,
      live: false,
      zone: slots.ZONE,
    });
  });
});
