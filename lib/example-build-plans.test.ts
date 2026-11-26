import { describe, expect, it } from "vitest";
import { BANNED } from "@/convex/lib/draft";
import { EXAMPLE_BUILD_PLANS, exampleBuildPlan, type ExampleBuildPlan } from "./example-build-plans";
import { GITHUB_OWNER, isPublicRepo, repoForTool, repos } from "./repos";

const PRIVATE_REPO_NAMES = ["substrate"];

const IDS = [
  "kanbanos",
  "clippyos",
  "desk-lanes",
  "auctioning",
  "swarm",
  "substrate",
  "omega",
  "ultrathink",
  "ming",
  "purple-team",
] as const;

function visitorText(plan: ExampleBuildPlan): string[] {
  return [
    plan.name,
    plan.outcome,
    plan.audience,
    plan.definitionOfDone,
    ...plan.goals,
    ...plan.inScope,
    ...plan.outOfScope,
    ...plan.sequence.flatMap((step) => [step.title, step.detail]),
    ...plan.deliverables,
    ...plan.acceptance,
    ...plan.clientInputs,
    ...plan.risks.flatMap((item) => [item.risk, item.mitigation]),
    ...plan.assumptions,
    ...plan.openDecisions,
  ];
}

describe("example build plans", () => {
  it("lists the ten studio products in catalogue order", () => {
    expect(EXAMPLE_BUILD_PLANS.map((plan) => plan.id)).toEqual([...IDS]);
  });

  it("resolves catalogue ids and rejects unknown ids", () => {
    expect(exampleBuildPlan("omega-prime")?.id).toBe("omega");
    expect(exampleBuildPlan("omega")?.id).toBe("omega");
    expect(exampleBuildPlan("substrate")?.name).toBe("Substrate");
    expect(exampleBuildPlan("no-such-plan")).toBeNull();
  });

  it("keeps every visitor string free of banned commercial and effort wording", () => {
    for (const plan of EXAMPLE_BUILD_PLANS) {
      for (const line of visitorText(plan)) {
        expect(line, `${plan.id}: ${line}`).not.toMatch(BANNED);
      }
      expect(plan.sources.length).toBeGreaterThan(0);
      expect(plan.outcome.length).toBeGreaterThan(0);
      expect(plan.audience.length).toBeGreaterThan(0);
      expect(plan.goals.length).toBeGreaterThan(0);
      expect(plan.inScope.length).toBeGreaterThan(0);
      expect(plan.outOfScope.length).toBeGreaterThan(0);
      expect(plan.sequence.length).toBeGreaterThan(0);
      expect(plan.deliverables.length).toBeGreaterThan(0);
      expect(plan.acceptance.length).toBeGreaterThan(0);
      expect(plan.clientInputs.length).toBeGreaterThan(0);
      expect(plan.risks.length).toBeGreaterThan(0);
      expect(plan.assumptions.length).toBeGreaterThan(0);
      expect(plan.openDecisions.length).toBeGreaterThan(0);
      expect(plan.definitionOfDone.length).toBeGreaterThan(0);
    }
  });

  it("points live products at their public addresses and leaves Purple Team without one", () => {
    expect(exampleBuildPlan("kanbanos")?.definitionOfDone).toContain("https://kanbanos.app");
    expect(exampleBuildPlan("clippyos")?.definitionOfDone).toContain("https://os.swcstudio.space");
    expect(exampleBuildPlan("desk-lanes")?.definitionOfDone).toContain("https://www.desklanes.lol");
    expect(exampleBuildPlan("auctioning")?.definitionOfDone).toContain("https://auctioning.lol");
    expect(exampleBuildPlan("purple-team")?.definitionOfDone).toContain("no public product page");
    expect(exampleBuildPlan("purple-team")?.outOfScope.join(" ")).toContain("changes nothing on the target");
  });

  it("links only public repositories, and only under their current names", () => {
    const text = EXAMPLE_BUILD_PLANS.flatMap(visitorText).join("\n");
    // The registry deliberately holds no name for a private repository, so the guard spells out the ones that exist.
    const retired = [...PRIVATE_REPO_NAMES, ...repos.flatMap((repo) => (isPublicRepo(repo) ? repo.github.formerNames : []))];
    for (const name of retired) {
      expect(text, `must not link ${name}`).not.toContain(`github.com/${GITHUB_OWNER}/${name}`);
    }
  });

  it("states the Swarm roster size the registry holds", () => {
    const swarm = repoForTool("swarm");
    const text = EXAMPLE_BUILD_PLANS.flatMap(visitorText).join("\n");
    const stated = [...text.matchAll(/\b(\d+)(?:-agent| specialised agents)/g)].map((match) => Number(match[1]));
    expect(stated.length).toBeGreaterThan(0);
    expect(new Set(stated)).toEqual(new Set([swarm?.counts.agents]));
  });

  it("says a repository has no licence file only while the registry agrees", () => {
    const text = EXAMPLE_BUILD_PLANS.flatMap(visitorText).join("\n");
    if (text.includes("no licence file")) expect(repoForTool("swarm")?.license).toBeNull();
  });

  it("pins one owner per catalogue key", () => {
    const owners = new Map<string, string>();
    for (const plan of EXAMPLE_BUILD_PLANS) {
      for (const key of [plan.id, ...plan.catalogueIds]) {
        const owner = owners.get(key);
        expect(owner === undefined || owner === plan.id, `key ${key} claimed by ${owner} and ${plan.id}`).toBe(true);
        owners.set(key, plan.id);
        expect(exampleBuildPlan(key)?.id).toBe(plan.id);
      }
    }
    // Every id and catalogue id resolves, and each distinct key has one owner.
    const keys = EXAMPLE_BUILD_PLANS.flatMap((plan) => [plan.id, ...plan.catalogueIds]);
    expect(owners.size).toBe(new Set(keys).size);
  });
});
