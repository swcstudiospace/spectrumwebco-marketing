import { describe, expect, it, vi } from "vitest";

// WR-02: importing the module must never throw on registry drift. The
// static import below is itself the assertion: with every repository lookup
// empty, the module still loads. The drift failure then surfaces loudly
// only when the plans are actually read.
vi.mock("./repos", () => ({
  isPublicRepo: vi.fn(() => true),
  repoForTool: vi.fn(() => null),
  repoLicenceClause: vi.fn(() => ""),
  repoUrl: vi.fn(() => null),
}));

import { EXAMPLE_BUILD_PLANS, exampleBuildPlan } from "./example-build-plans";

describe("example-build-plans import", () => {
  it("is total on registry drift and fails loudly on first use", () => {
    expect(typeof exampleBuildPlan).toBe("function");
    expect(typeof EXAMPLE_BUILD_PLANS).toBe("object");
    expect(() => exampleBuildPlan("swarm")).toThrow();
    expect(() => EXAMPLE_BUILD_PLANS.length).toThrow();
  });
});
