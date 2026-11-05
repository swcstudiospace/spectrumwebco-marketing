import { describe, expect, it } from "vitest";
import { consoleStates } from "@/lib/rigs/states/console";
import { must } from "@/lib/must";

// Business Suite Engineering chapters play s0..s3 and bind page labels
// studio/repos/guides/session (Requirements/Workflows/Records/Approvals).
const BS_SCENES = [
  { scene: "s0", label: "studio" },
  { scene: "s1", label: "repos" },
  { scene: "s2", label: "guides" },
  { scene: "s3", label: "session" },
] as const;

describe("Business Suite console labels", () => {
  it.each(BS_SCENES)("$scene shows the $label page label", ({ scene, label }) => {
    expect(must(consoleStates[scene], "console state").labels ?? []).toContain(label);
  });

  it("keeps the member-console hero on the console anchor", () => {
    expect(must(consoleStates.hero, "hero console state").labels ?? []).toContain("console");
  });
});
