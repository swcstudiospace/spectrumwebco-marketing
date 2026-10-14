import { describe, expect, it } from "vitest";
import { emailKeyMatches, ROOM_GRACE_MS, ROOM_LEAD_MS, ROOM_MIN_LEFT_MS, roomAccess, type RoomFacts } from "./room";

const START = 1_800_000_000_000;
const END = START + 30 * 60_000;

const facts = (over: Partial<RoomFacts> = {}): RoomFacts => ({
  status: "scheduled",
  startsAt: START,
  endsAt: END,
  hasRoom: false,
  ...over,
});

describe("roomAccess", () => {
  it("opens ten minutes before the slot and closes two minutes before it ends", () => {
    expect(roomAccess(facts(), START - ROOM_LEAD_MS - 1)).toEqual({ state: "early", opensAt: START - ROOM_LEAD_MS });
    expect(roomAccess(facts(), START - ROOM_LEAD_MS)).toEqual({ state: "open" });
    expect(roomAccess(facts(), END - ROOM_MIN_LEFT_MS - 1)).toEqual({ state: "open" });
    expect(roomAccess(facts(), END - ROOM_MIN_LEFT_MS)).toEqual({ state: "over" });
  });

  it("treats a booking that never reached the room, or whose summon gave up, as open", () => {
    expect(roomAccess(facts({ status: "requested" }), START)).toEqual({ state: "open" });
    expect(roomAccess(facts({ status: "failed" }), START)).toEqual({ state: "open" });
  });

  it("keeps an existing room rejoinable through the grace period, then closes it", () => {
    const room = facts({ hasRoom: true, status: "live" });
    expect(roomAccess(room, START)).toEqual({ state: "rejoin" });
    expect(roomAccess(room, END + ROOM_GRACE_MS - 1)).toEqual({ state: "rejoin" });
    expect(roomAccess(room, END + ROOM_GRACE_MS)).toEqual({ state: "over" });
  });

  it("is over once the call is completed", () => {
    expect(roomAccess(facts({ status: "completed" }), START)).toEqual({ state: "over" });
  });
});

describe("roomAccess join-state matrix", () => {
  it("holds early far out with opensAt at the lead window", () => {
    expect(roomAccess(facts(), START - 60 * 60_000)).toEqual({ state: "early", opensAt: START - ROOM_LEAD_MS });
  });

  it("opens inside the lead window", () => {
    expect(roomAccess(facts(), START - ROOM_LEAD_MS + 1)).toEqual({ state: "open" });
    expect(roomAccess(facts(), START)).toEqual({ state: "open" });
  });

  it("closes a completed call even inside the slot", () => {
    expect(roomAccess(facts({ status: "completed" }), END - 60_000)).toEqual({ state: "over" });
  });

  it("rejoins an existing room inside grace, then closes past it", () => {
    const room = facts({ hasRoom: true, status: "live" });
    expect(roomAccess(room, END + 60_000)).toEqual({ state: "rejoin" });
    expect(roomAccess(room, END + ROOM_GRACE_MS - 1)).toEqual({ state: "rejoin" });
    expect(roomAccess(room, END + ROOM_GRACE_MS + 1)).toEqual({ state: "over" });
  });

  it("closes a roomless slot inside the minimum-left window", () => {
    expect(roomAccess(facts(), END - ROOM_MIN_LEFT_MS + 1)).toEqual({ state: "over" });
  });
});

describe("emailKeyMatches", () => {
  const key = "a".repeat(32);

  it("matches an identical pair", () => {
    expect(emailKeyMatches(key, key)).toBe(true);
  });

  it("rejects a key that differs by one character", () => {
    expect(emailKeyMatches(key, `${"a".repeat(31)}b`)).toBe(false);
  });

  it("rejects an absent stored or presented key", () => {
    expect(emailKeyMatches(undefined, key)).toBe(false);
    expect(emailKeyMatches(key, undefined)).toBe(false);
    expect(emailKeyMatches(undefined, undefined)).toBe(false);
  });

  it("rejects malformed shapes on either side", () => {
    expect(emailKeyMatches("A".repeat(32), "A".repeat(32))).toBe(false);
    expect(emailKeyMatches("a".repeat(31), "a".repeat(31))).toBe(false);
    expect(emailKeyMatches("a".repeat(33), "a".repeat(33))).toBe(false);
    expect(emailKeyMatches(`k=${key}`, `k=${key}`)).toBe(false);
    expect(emailKeyMatches("", "")).toBe(false);
    expect(emailKeyMatches(key, "A".repeat(32))).toBe(false);
  });
});
