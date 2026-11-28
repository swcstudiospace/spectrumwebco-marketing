import { describe, expect, it, vi } from "vitest";

// A malformed flow step is a programmer error, not an expected-empty scene:
// buildPlanScene must surface it loudly instead of swallowing it as null (WR-04).
vi.mock("./ming-plan-flows", () => ({
  flowFor: vi.fn(() => [undefined]),
}));

import { buildPlanScene } from "./ming-build-plan-scene";

describe("buildPlanScene error handling", () => {
  it("rethrows unexpected errors instead of returning null", () => {
    expect(() => buildPlanScene("ming")).toThrow();
  });

  it("still returns null for an unknown plan", () => {
    expect(buildPlanScene("no-such-plan")).toBeNull();
  });
});
