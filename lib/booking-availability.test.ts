import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bookingDayKey, bookingDays, canSubmitBooking, initialBookingInventory, loadBookingAvailability,
  parseBookingAvailability, reduceBookingInventory, type BookingAvailability, type BookingInventory,
} from "@/lib/booking-availability";
import { must } from "@/lib/must";

const a = "2026-10-12T09:00:00+11:00";
const aLater = "2026-10-12T09:30:00+11:00";
const b = "2026-10-13T09:00:00+11:00";
const bLater = "2026-10-13T09:30:00+11:00";
const valid: BookingAvailability = { slots: [a, aLater, b, bLater], now: true, live: true };
const loaded = (data = valid) => reduceBookingInventory(initialBookingInventory, { type: "loaded", request: 0, data });
const selected = (slot = a) => {
  const day = reduceBookingInventory(loaded(), { type: "day", day: bookingDayKey(slot) });
  return reduceBookingInventory(day, { type: "slot", slot });
};
const refresh = (state: BookingInventory, data: BookingAvailability) => {
  const request = state.request + 1;
  return reduceBookingInventory(reduceBookingInventory(state, { type: "loading", request }), { type: "loaded", request, data });
};

beforeEach(() => vi.stubEnv("TZ", "Australia/Sydney"));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("validated booking inventory", () => {
  it.each([
    null, [], "slots", {},
    { slots: [], live: true }, { slots: [], now: false },
    { slots: [], now: "false", live: true }, { slots: [], now: false, live: 1 },
    { slots: null, now: false, live: true }, { slots: {}, now: false, live: true },
  ])("rejects malformed inventory without producing disabled or empty success: %j", (value) => {
    expect(() => parseBookingAvailability(value)).toThrow();
  });

  it.each([
    null, 0, {}, [], "", "not a date", "Infinity", "2026-10-12", "2026-10-12T09:00:00",
    "2026-02-30T09:00:00Z", "2026-02-29T09:00:00Z", "2026-13-01T09:00:00Z",
    "2026-10-00T09:00:00Z", "2026-10-12T24:00:00Z", "2026-10-12T09:60:00Z",
    "2026-10-12T09:00:60Z", "2026-10-12T09:00:00+24:00", "2026-10-12T09:00:00+11:60",
    "+999999-01-01T00:00:00Z",
  ])("rejects an invalid slot even alongside otherwise valid slots: %j", (slot) => {
    expect(() => parseBookingAvailability({ ...valid, slots: [a, slot, b] })).toThrow();
  });

  it("deduplicates equivalent instants in first-returned order, preserving the wire timestamp", () => {
    const data = parseBookingAvailability({ ...valid, slots: [b, a, a, "2026-10-11T22:00:00Z", aLater], zone: "unused", extra: true });
    expect(data.slots).toEqual([b, a, aLater]);
    expect(bookingDays(data).map(([, slots]) => slots)).toEqual([[b], [a, aLater]]);
    expect(parseBookingAvailability({ ...valid, slots: ["2028-02-29T09:00:00.123Z"] }).slots).toEqual(["2028-02-29T09:00:00.123Z"]);
  });

  it.each([
    { slots: [], now: false, live: false },
    { slots: [], now: false, live: true },
    { slots: [a], now: false, live: false },
  ])("preserves real empty/live/request-by-email distinctions: %j", (data) => {
    const accepted = parseBookingAvailability(data);
    expect(accepted).toEqual(data);
    const state = loaded(accepted);
    expect(state.phase).toBe("ready");
    expect(state.data?.live).toBe(data.live);
    expect(state.day).toBe(data.slots.length ? bookingDayKey(a) : "");
    expect(canSubmitBooking(state)).toBe(false);
    if (data.slots.length) expect(canSubmitBooking(reduceBookingInventory(state, { type: "slot", slot: a }))).toBe(true);
  });
});

describe("actual availability request boundary", () => {
  it.each([503, 409, 404])("refuses HTTP %i even if the response body looks like valid inventory", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(valid, { status })));
    await expect(loadBookingAvailability(new AbortController().signal)).rejects.toThrow();
  });

  it("refuses network failure, invalid JSON and malformed HTTP 200, then accepts an explicit retry", async () => {
    const fetcher = vi.fn()
      .mockRejectedValueOnce(new TypeError("isolated network failure"))
      .mockResolvedValueOnce(new Response("not json"))
      .mockResolvedValueOnce(Response.json({ slots: [], now: "true", live: true }))
      .mockResolvedValueOnce(Response.json(valid));
    vi.stubGlobal("fetch", fetcher);
    for (let attempt = 0; attempt < 3; attempt++) {
      await expect(loadBookingAvailability(new AbortController().signal)).rejects.toThrow();
    }
    await expect(loadBookingAvailability(new AbortController().signal)).resolves.toEqual(valid);
    expect(fetcher).toHaveBeenLastCalledWith("/api/meetings/slots", expect.objectContaining({ cache: "no-store", signal: expect.any(AbortSignal) }));
  });

  it("does not accept a late response after cancellation, even if a transport ignores abort", async () => {
    let resolveResponse!: (response: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => { resolveResponse = resolve; })));
    const controller = new AbortController();
    const pending = loadBookingAvailability(controller.signal);
    const rejected = expect(pending).rejects.toMatchObject({ name: "AbortError" });
    controller.abort();
    resolveResponse(Response.json(valid));
    await rejected;
  });

  it("refuses an already cancelled request before starting transport", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const controller = new AbortController();
    controller.abort();
    await expect(loadBookingAvailability(controller.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe("consumer selection and submit transitions", () => {
  it("blocks initial loading, failed inventory and both modes during refresh without losing a valid prior choice", () => {
    expect(canSubmitBooking(initialBookingInventory)).toBe(false);
    const choice = selected();
    const pending = reduceBookingInventory(choice, { type: "loading", request: 1 });
    expect(pending).toMatchObject({ day: bookingDayKey(a), slot: a, phase: "loading" });
    expect(canSubmitBooking(pending)).toBe(false);
    const failed = reduceBookingInventory(pending, { type: "failed", request: 1 });
    expect(failed).toMatchObject({ data: valid, slot: a, phase: "error" });
    expect(canSubmitBooking(failed)).toBe(false);
    const recovered = refresh(failed, valid);
    expect(recovered).toMatchObject({ slot: a, day: bookingDayKey(a), phase: "ready" });
    expect(canSubmitBooking(recovered)).toBe(true);
    const now = reduceBookingInventory(choice, { type: "mode", mode: "now" });
    expect(canSubmitBooking(now)).toBe(true);
    expect(canSubmitBooking(reduceBookingInventory(now, { type: "loading", request: 1 }))).toBe(false);
    expect(canSubmitBooking({ ...now, phase: "error" })).toBe(false);
  });

  it("preserves selection on same-day activation but clears time immediately on a different day", () => {
    const choice = selected();
    expect(reduceBookingInventory(choice, { type: "day", day: choice.day })).toBe(choice);
    const changed = reduceBookingInventory(choice, { type: "day", day: bookingDayKey(b) });
    expect(changed).toMatchObject({ day: bookingDayKey(b), slot: "" });
    expect(canSubmitBooking(changed)).toBe(false);
    expect(reduceBookingInventory(changed, { type: "slot", slot: a })).toBe(changed);
    const newChoice = reduceBookingInventory(changed, { type: "slot", slot: bLater });
    expect(canSubmitBooking(newChoice)).toBe(true);
    expect(newChoice.slot).toBe(bLater);
  });

  it("retains a still-current exact day/time; clears missing time, missing day and empty inventory", () => {
    const choice = selected(b);
    expect(refresh(choice, valid)).toMatchObject({ day: bookingDayKey(b), slot: b });
    const missingTime = refresh(choice, { ...valid, slots: [a, bLater] });
    expect(missingTime).toMatchObject({ day: bookingDayKey(b), slot: "", notice: "choose-time" });
    expect(canSubmitBooking(missingTime)).toBe(false);
    expect(refresh(choice, { ...valid, slots: [a, aLater] })).toMatchObject({ day: bookingDayKey(a), slot: "" });
    expect(refresh(choice, { ...valid, slots: [] })).toMatchObject({ day: "", slot: "" });
  });

  it("refuses direct submission of cross-day, stale and hidden eleventh-day slots", () => {
    const choice = selected();
    expect(canSubmitBooking({ ...choice, day: bookingDayKey(b) })).toBe(false);
    expect(canSubmitBooking({ ...choice, slot: "2026-10-12T10:00:00+11:00" })).toBe(false);
    const slots = Array.from({ length: 11 }, (_, index) => `2026-10-${String(12 + index).padStart(2, "0")}T09:00:00+11:00`);
    const data = parseBookingAvailability({ ...valid, slots });
    const state = loaded(data);
    expect(bookingDays(data)).toHaveLength(10);
    const hidden = must(slots[10], "hidden slot");
    expect(reduceBookingInventory(state, { type: "day", day: bookingDayKey(hidden) })).toBe(state);
    expect(canSubmitBooking({ ...state, day: bookingDayKey(hidden), slot: hidden })).toBe(false);
    const previouslyVisible = { ...state, day: bookingDayKey(hidden), slot: hidden };
    expect(refresh(previouslyVisible, data)).toMatchObject({ day: bookingDayKey(must(slots[0], "first slot")), slot: "" });
  });

  it("ignores obsolete success and failure after a newer refresh, without losing the newer selection", () => {
    let state = reduceBookingInventory(selected(), { type: "loading", request: 1 });
    state = reduceBookingInventory(state, { type: "loading", request: 2 });
    const latest = reduceBookingInventory(state, { type: "loaded", request: 2, data: valid });
    expect(reduceBookingInventory(latest, { type: "loaded", request: 1, data: { slots: [], now: false, live: false } })).toBe(latest);
    expect(reduceBookingInventory(latest, { type: "failed", request: 1 })).toBe(latest);
    expect(latest.slot).toBe(a);
    expect(canSubmitBooking(latest)).toBe(true);
  });

  it("clears a rejected slot even if the next inventory still lists it, leaving explicit reselection necessary", () => {
    const rejected = reduceBookingInventory(selected(), { type: "rejected", status: 409 });
    expect(rejected.slot).toBe("");
    const recovered = refresh(rejected, valid);
    expect(recovered).toMatchObject({ day: bookingDayKey(a), slot: "", notice: "choose-time" });
    expect(canSubmitBooking(recovered)).toBe(false);
    expect(canSubmitBooking(reduceBookingInventory(recovered, { type: "slot", slot: aLater }))).toBe(true);
  });

  it.each(["busy", "unavailable"])("recovers %s as scheduled and never silently selects a time", (reason) => {
    const now = reduceBookingInventory(selected(), { type: "mode", mode: "now" });
    const rejected = reduceBookingInventory(now, { type: "rejected", status: 503, reason });
    expect(rejected).toMatchObject({ mode: "scheduled", slot: "" });
    const recovered = refresh(rejected, { ...valid, now: false });
    expect(recovered).toMatchObject({ mode: "scheduled", slot: "", notice: "now-unavailable" });
    expect(canSubmitBooking(recovered)).toBe(false);
  });

  it("requires an availability retry after a generic HTTP 503, while preserving the last choice", () => {
    const rejected = reduceBookingInventory(selected(), { type: "rejected", status: 503 });
    expect(rejected).toMatchObject({ phase: "error", slot: a });
    expect(canSubmitBooking(rejected)).toBe(false);
    expect(canSubmitBooking(refresh(rejected, valid))).toBe(true);
  });

  it("makes the latest now flag authoritative and does not treat live:false as a scheduled gate", () => {
    const now = reduceBookingInventory(loaded(), { type: "mode", mode: "now" });
    const unavailable = refresh(now, { ...valid, now: false });
    expect(unavailable).toMatchObject({ mode: "scheduled", notice: "now-unavailable" });
    expect(reduceBookingInventory(unavailable, { type: "mode", mode: "now" })).toBe(unavailable);
    expect(canSubmitBooking({ ...unavailable, mode: "now" })).toBe(false);
    const requestOnly = loaded({ ...valid, now: false, live: false });
    expect(canSubmitBooking(reduceBookingInventory(requestOnly, { type: "slot", slot: a }))).toBe(true);
  });

  it("groups midnight and DST offsets using the browser calendar, preserving exact instants for submission", () => {
    const midnightBefore = "2026-10-11T12:59:00Z";
    const midnightAfter = "2026-10-11T13:00:00Z";
    const beforeDst = "2026-10-04T01:30:00+10:00";
    const afterDst = "2026-10-04T03:30:00+11:00";
    const data = parseBookingAvailability({ slots: [midnightBefore, midnightAfter, beforeDst, afterDst], now: false, live: true });
    expect(bookingDays(data)).toEqual([
      ["2026-9-11", [midnightBefore]], ["2026-9-12", [midnightAfter]], ["2026-9-4", [beforeDst, afterDst]],
    ]);
    let state = loaded(data);
    state = reduceBookingInventory(state, { type: "day", day: bookingDayKey(afterDst) });
    state = reduceBookingInventory(state, { type: "slot", slot: afterDst });
    expect(canSubmitBooking(state)).toBe(true);
    expect(state.slot).toBe(afterDst);
    expect(new Intl.DateTimeFormat("en-AU", { hour: "numeric", minute: "2-digit" }).format(new Date(state.slot))).toContain("3:30");
  });
});
