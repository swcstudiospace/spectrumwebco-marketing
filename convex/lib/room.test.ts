import { describe, expect, it } from "vitest";
import { heldOnMeet, ROOM_GRACE_MS, ROOM_LEAD_MS, ROOM_MIN_LEFT_MS, roomAccess, type RoomFacts } from "./room";

const START = 1_800_000_000_000;
const END = START + 30 * 60_000;

const facts = (over: Partial<RoomFacts> = {}): RoomFacts => ({
  status: "scheduled",
  startsAt: START,
  endsAt: END,
  hasRoom: false,
  onMeet: false,
  ...over,
});

describe("roomAccess", () => {
  it("opens ten minutes before the slot and closes two minutes before it ends", () => {
    expect(roomAccess(facts(), START - ROOM_LEAD_MS - 1)).toEqual({ state: "early", opensAt: START - ROOM_LEAD_MS });
    expect(roomAccess(facts(), START - ROOM_LEAD_MS)).toEqual({ state: "open" });
    expect(roomAccess(facts(), END - ROOM_MIN_LEFT_MS - 1)).toEqual({ state: "open" });
    expect(roomAccess(facts(), END - ROOM_MIN_LEFT_MS)).toEqual({ state: "over" });
  });

  it("treats a booking that never got a Meet link, or whose Meet join gave up, as open", () => {
    expect(roomAccess(facts({ status: "requested" }), START)).toEqual({ state: "open" });
    expect(roomAccess(facts({ status: "failed" }), START)).toEqual({ state: "open" });
  });

  it("never offers a second Ming while the Meet holds the call", () => {
    expect(roomAccess(facts({ onMeet: true }), START)).toEqual({ state: "on_meet" });
    expect(roomAccess(facts({ onMeet: true }), START - 24 * 3_600_000)).toEqual({ state: "on_meet" });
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

describe("heldOnMeet", () => {
  it("is true once a Meet conversation exists or the Meet summon is in flight", () => {
    expect(heldOnMeet({ status: "scheduled" })).toBe(false);
    expect(heldOnMeet({ status: "failed" })).toBe(false);
    expect(heldOnMeet({ status: "joining" })).toBe(true);
    expect(heldOnMeet({ status: "live", tavusConversationId: "c1" })).toBe(true);
  });

  it("is false for a call that lives in the browser room even though it shares tavusConversationId", () => {
    expect(heldOnMeet({ status: "live", tavusConversationId: "c1", roomUrl: "https://tavus.daily.co/c1" })).toBe(false);
  });
});
