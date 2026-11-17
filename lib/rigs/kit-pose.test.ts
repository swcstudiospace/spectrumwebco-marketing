import { describe, expect, it } from "vitest";
import { Group } from "three";
import { applyPose } from "@/lib/rigs/kit";

describe("applyPose", () => {
  // spine.ts sets a page's first pose through the anime three adapter, which hides an object it scales to 0.
  // Every later pose comes through applyPose, so a part folded away in the first state must reappear when posed open.
  it("shows a part again when a pose opens it after the adapter hid it", () => {
    const part = new Group();
    part.scale.setScalar(0);
    part.visible = false;
    applyPose(part, { scale: 1 });
    expect(part.visible).toBe(true);
    expect(part.scale.x).toBe(1);
  });

  it("hides a part posed shut and leaves visibility alone when a pose has no scale", () => {
    const part = new Group();
    applyPose(part, { scale: 0 });
    expect(part.visible).toBe(false);
    applyPose(part, { y: 1 });
    expect(part.visible).toBe(false);
  });
});
