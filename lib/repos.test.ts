import { describe, expect, it } from "vitest";
import { GITHUB_OWNER, isPublicRepo, publicRepoById, repoById, repoCount, repoForTool, repoPath, repos, repoSpdx, repoUrl, repoVersion } from "@/lib/repos";

describe("repo registry", () => {
  it("never produces a URL or path for a private repository", () => {
    const privateRepos = repos.filter((repo) => repo.visibility === "private");
    expect(privateRepos.length).toBeGreaterThan(0);
    for (const repo of privateRepos) {
      expect(repoUrl(repo)).toBeNull();
      expect(repoPath(repo)).toBeNull();
    }
  });

  it("carries no repository identifiers for a private repository", () => {
    for (const repo of repos.filter((candidate) => candidate.visibility === "private")) {
      expect(isPublicRepo(repo)).toBe(false);
      expect(repo, repo.id).not.toHaveProperty("github");
      expect(repo, repo.id).not.toHaveProperty("greptileName");
      expect(JSON.stringify(repo), repo.id).not.toContain(GITHUB_OWNER);
      expect(() => publicRepoById(repo.id), repo.id).toThrow(/private/);
    }
  });

  it("builds canonical https GitHub URLs under the organisation for public repositories", () => {
    for (const repo of repos.filter(isPublicRepo)) {
      const url = new URL(repoUrl(repo) ?? "");
      expect(url.protocol).toBe("https:");
      expect(url.host).toBe("github.com");
      expect(url.pathname).toBe(`/${GITHUB_OWNER}/${repo.github.repo}`);
      expect(repoPath(repo)).toBe(`github.com${url.pathname}`);
    }
  });

  it("keeps ids and tool slugs unique, public repository names unique, and former names off current names", () => {
    const lower = (values: readonly string[]) => values.map((value) => value.toLowerCase());
    const published = repos.filter(isPublicRepo);
    for (const values of [repos.map((r) => r.id), repos.map((r) => r.toolSlug), published.map((r) => r.github.repo)]) {
      expect(new Set(lower(values)).size).toBe(values.length);
    }
    const current = new Set(lower(published.map((r) => r.github.repo)));
    for (const former of published.flatMap((r) => r.github.formerNames)) expect(current.has(former.toLowerCase())).toBe(false);
  });

  it("dates every entry and cites its sources", () => {
    for (const repo of repos) {
      expect(repo.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(`${repo.verifiedAt}T00:00:00Z`))).toBe(false);
      expect(repo.sources.length).toBeGreaterThan(0);
    }
  });

  it("resolves a repository from its tool page slug", () => {
    for (const repo of repos) expect(repoForTool(repo.toolSlug)).toBe(repo);
    expect(repoForTool("not-a-tool")).toBeUndefined();
  });

  it("explains every private repository on its page, which renders the note in place of a link", () => {
    for (const repo of repos.filter((candidate) => candidate.visibility === "private")) expect(repo.statusNote, repo.id).toBeTruthy();
  });

  it("fails loudly when copy asks for a fact the registry does not record", () => {
    const bare = { ...repoById("realm"), license: null, version: null, counts: {} };
    expect(() => repoSpdx(bare)).toThrow(/no licence/);
    expect(() => repoVersion(bare)).toThrow(/no version/);
    expect(() => repoCount(bare, "agents")).toThrow(/no "agents" count/);
  });

  it("records more swarm agents than core agents, so the extension groups are never negative", () => {
    const swarm = repoById("swarm");
    expect(repoCount(swarm, "agents")).toBeGreaterThan(repoCount(swarm, "coreAgents"));
  });
});
