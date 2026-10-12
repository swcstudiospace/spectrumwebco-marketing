import { describe, expect, it } from "vitest";
import { nextRoomFocus, roomFocusTarget } from "./room-focus";

describe("roomFocusTarget", () => {
  it("keeps focus on the room controls across the lifecycle", () => {
    expect(roomFocusTarget("joined")).toBe("leave");
    expect(roomFocusTarget("opening")).toBe("cancel");
    expect(roomFocusTarget("joining")).toBe("cancel");
    expect(roomFocusTarget("idle")).toBe("action");
    expect(roomFocusTarget("error")).toBe("action");
  });

  it("holds focus during teardown", () => {
    expect(roomFocusTarget("closing")).toBe("none");
  });
});

describe("nextRoomFocus", () => {
  // Threads pending/clearPending through the helper exactly as the effect
  // does, proving the flag lifecycle across rapid transitions.
  function run(phases: Array<"opening" | "joining" | "joined" | "closing" | "idle" | "error">, inRoom = true) {
    let pending = true;
    return phases.map((phase) => {
      const decision = nextRoomFocus({ pending, target: roomFocusTarget(phase), focused: null, inRoom });
      if (decision.clearPending) pending = false;
      return decision.focus;
    });
  }

  it("opening to joining to joined focuses Cancel, then Leave once", () => {
    expect(run(["opening", "joining", "joined"])).toEqual(["cancel", "cancel", "leave"]);
  });

  it("joining to error lands on the retry control", () => {
    expect(run(["opening", "joining", "error"])).toEqual(["cancel", "cancel", "action"]);
  });

  it("closing to idle holds through teardown then focuses Join", () => {
    expect(run(["closing", "idle"])).toEqual(["none", "action"]);
  });

  it("never steals focus from outside the room and clears pending", () => {
    const el = {} as Element;
    expect(nextRoomFocus({ pending: true, target: "action", focused: el, inRoom: false })).toEqual({
      focus: "none",
      clearPending: true,
    });
    expect(nextRoomFocus({ pending: true, target: "leave", focused: el, inRoom: true }).focus).toBe("leave");
  });

  it("does nothing without a pending request", () => {
    expect(nextRoomFocus({ pending: false, target: "action", focused: null, inRoom: true })).toEqual({
      focus: "none",
      clearPending: false,
    });
  });
});
