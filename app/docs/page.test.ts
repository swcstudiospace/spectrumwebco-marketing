import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GITHUB_OWNER, repos } from "@/lib/repos";

// Static guard on the page source: the docs page must not name a private repository, and must not hard-code a GitHub link.
const source = readFileSync(new URL("./page.tsx", import.meta.url), "utf8");

// Private repositories the page previously named (live GitHub: private). The registry holds no name for them.
const formerPrivateNames = ["agent-skills", "grok-cloud-sessions", "ship-desk", "spectrumwebco-marketing", "ultrathink-ship-smoke"];

describe("/docs page", () => {
  it("names none of the private repositories it used to list", () => {
    for (const name of formerPrivateNames) expect(source, name).not.toContain(name);
  });

  it("builds every repository link from the registry, with no literal GitHub URL", () => {
    expect(source).not.toMatch(/github\.com/);
    for (const repo of repos.filter((candidate) => candidate.visibility === "private")) {
      expect(source, repo.id).not.toContain(`${GITHUB_OWNER}/${repo.id}`);
    }
  });
});
