import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GITHUB_OWNER, repos } from "@/lib/repos";

// Static guard on the page source: the docs page must take its repository links and labels from the registry, and must not name a private repository or hard-code a GitHub link.
const source = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");

// Private repositories the page previously named (live GitHub: private). The registry holds no name for them.
const formerPrivateNames = ["agent-skills", "grok-cloud-sessions", "ship-desk", "spectrumwebco-marketing", "ultrathink-ship-smoke"];

describe("/docs page", () => {
  it("names none of the private repositories it used to list", () => {
    for (const name of formerPrivateNames) expect(source, name).not.toContain(name);
  });

  it("imports the repository helpers from the registry and uses them for links and tool-base labels", () => {
    expect(source).toContain('from "@/lib/repos"');
    expect(source).toMatch(/repoUrl\(/);
    expect(source).toMatch(/repoById\(/);
    expect(source).toMatch(/isPublicRepo\(repo\)/);
    expect(source).toContain("`${GITHUB_OWNER}/${repo.greptileName}`");
  });

  it("contains no literal GitHub URL and no private repository path", () => {
    expect(source).not.toMatch(/github\.com/);
    for (const repo of repos.filter((candidate) => candidate.visibility === "private")) {
      expect(source, repo.id).not.toContain(`${GITHUB_OWNER}/${repo.id}`);
    }
  });
});
