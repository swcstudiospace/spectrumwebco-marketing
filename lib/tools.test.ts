import { describe, expect, it } from "vitest";
import { tools, type Tool } from "@/lib/content";
import { GITHUB_OWNER, repoAccess, repoById, repoCount, repoCta, repoSpdx, repoTag, repoVersion, repos } from "@/lib/repos";

// Every tool page renders hero, about, one scene per section, who, faq, get and next; each rig defines exactly this many section scenes.
const SECTIONS_PER_TOOL = 4;

const copyOf = (tool: Tool) => JSON.stringify(tool);
const toolFor = (id: Tool["repoId"]): Tool => {
  const tool = tools.items.find((candidate) => candidate.repoId === id);
  if (!tool) throw new Error(`No tool for ${id}`);
  return tool;
};

describe("tool pages and the repository registry", () => {
  it("gives every tool a registry entry that points back at its page, and every entry a tool page", () => {
    for (const tool of tools.items) expect(repoById(tool.repoId).toolSlug).toBe(tool.slug);
    expect(tools.items.map((tool) => tool.repoId).sort()).toEqual(repos.map((repo) => repo.id).sort());
    expect(new Set(tools.items.map((tool) => tool.slug)).size).toBe(tools.items.length);
  });

  it("lists the tools in the published order", () => {
    expect(tools.items.map((tool) => tool.slug)).toEqual(["agent-swarm", "agent-substrate", "realm", "omega", "ultrathink"]);
  });

  it("gives every tool exactly the sections its rig expects", () => {
    for (const tool of tools.items) expect(tool.sections, tool.slug).toHaveLength(SECTIONS_PER_TOOL);
  });

  it("names the USSR stack members as existing tools, Realm among them", () => {
    const slugs = new Set(tools.items.map((tool) => tool.slug));
    expect(tools.stack.members).toContain("realm");
    for (const member of tools.stack.members) expect(slugs.has(member), member).toBe(true);
  });

  it("keeps answer-engine FAQs distinct and bounded", () => {
    for (const tool of tools.items) {
      expect(tool.faq.length, tool.slug).toBeGreaterThanOrEqual(5);
      expect(tool.faq.length, tool.slug).toBeLessThanOrEqual(8);
      expect(new Set(tool.faq.map((item) => item.q)).size, tool.slug).toBe(tool.faq.length);
    }
  });

  it("keeps search titles and descriptions short enough not to be truncated", () => {
    for (const seo of [tools.seo, ...tools.items.map((tool) => tool.seo)]) {
      expect(seo.title.length, seo.title).toBeLessThanOrEqual(62);
      expect(seo.description.length, seo.description).toBeLessThanOrEqual(160);
    }
  });
});

describe("tool copy", () => {
  it("never names a GitHub URL, so links can only come from the registry", () => {
    for (const tool of tools.items) expect(copyOf(tool), tool.slug).not.toMatch(/github\.com/i);
  });

  it("never mentions a private repository by its GitHub path", () => {
    // The registry holds no name for a private repository, so the guard spells out the ones that exist.
    for (const name of ["substrate", "agent-substrate"]) {
      for (const tool of tools.items) expect(copyOf(tool), `${tool.slug} / ${name}`).not.toContain(`${GITHUB_OWNER}/${name}`);
    }
  });

  it("says a public repository has no licence exactly when the registry records none", () => {
    for (const tool of tools.items) {
      const repo = repoById(tool.repoId);
      if (repo.visibility !== "public") continue;
      expect(/does not ship a licence/.test(tool.definition), tool.slug).toBe(repo.license === null);
    }
  });

  it("quotes version, licence and agent count from the registry", () => {
    expect(toolFor("swarm").definition).toContain(`A01 to A${repoCount(repoById("swarm"), "agents")}`);
    for (const id of ["ultrathink", "omega-prime", "realm"] as const) expect(toolFor(id).about, id).toContain(repoSpdx(repoById(id)));
    expect(toolFor("omega-prime").definition).toContain(repoVersion(repoById("omega-prime")));
  });

  it("states Realm's pre-release caveats on its own page", () => {
    const copy = copyOf(toolFor("realm"));
    expect(copy).toContain("AGENTOS_NOT_CONFIGURED");
    expect(copy).toMatch(/advisory mode does not contain/);
    expect(copy).toMatch(/Linux is the only verified platform/);
  });
});

describe("repository access presentation", () => {
  const realm = repoById("realm");

  it("labels access from visibility and licence", () => {
    expect(repoAccess({ ...realm, visibility: "private" })).toBe("Early access");
    expect(repoAccess({ ...realm, license: null })).toBe("Public code");
    expect(repoAccess(realm)).toBe("Open source");
  });

  it("offers the repository only for public code, and early access otherwise", () => {
    expect(repoCta(realm)).toBe("View the repo on GitHub");
    expect(repoCta({ ...realm, visibility: "private" })).toBe("Request early access");
  });

  it("badges a tool with how it is reached and how finished it is", () => {
    expect(repoTag(realm)).toBe("Open source · Pre-release");
    expect(repoTag(repoById("substrate"))).toBe("Early access · In build");
  });
});
