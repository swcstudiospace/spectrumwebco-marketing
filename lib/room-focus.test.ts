import { describe, expect, it } from "vitest";
import { roomFocusTarget } from "./room-focus";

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
