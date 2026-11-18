import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { caseStudyRepos } from "./case-study-repos";
import { resolveRepoTokens } from "./repo-tokens";
import { GITHUB_OWNER, publicRepoById, repoById, repoCount, repos } from "./repos";

describe("resolveRepoTokens", () => {
  it("resolves public URLs, versions and counts from the registry", () => {
    const swarm = repoById("swarm");
    expect(resolveRepoTokens("Code: {{repo:realm.url}}.")).toBe(`Code: https://github.com/${GITHUB_OWNER}/${publicRepoById("realm").github.repo}.`);
    expect(resolveRepoTokens("{{repo:omega-prime.path}}")).toBe(`github.com/${GITHUB_OWNER}/Omega-Prime`);
    expect(resolveRepoTokens("{{repo:omp-os.url}}/blob/main/README.md")).toBe(`https://github.com/${GITHUB_OWNER}/OmpOS/blob/main/README.md`);
    expect(resolveRepoTokens("{{repo:swarm.count.agents}} agents, {{repo:swarm.version}}")).toBe(`${repoCount(swarm, "agents")} agents, ${swarm.version?.value}`);
    const realm = repoById("realm");
    expect(resolveRepoTokens("{{repo:realm.release}} {{repo:realm.spdx}} {{repo:realm.docs}}")).toBe(`${realm.release} ${realm.license?.spdx} ${realm.docsUrl}`);
    expect(resolveRepoTokens("no tokens here")).toBe("no tokens here");
  });

  it("throws, naming the token, on an unknown id, field or count", () => {
    expect(() => resolveRepoTokens("{{repo:nope.url}}")).toThrow(/\{\{repo:nope\.url\}\}.*unknown repository id "nope"/);
    expect(() => resolveRepoTokens("{{repo:realm.colour}}")).toThrow(/\{\{repo:realm\.colour\}\}.*unknown field "colour"/);
    expect(() => resolveRepoTokens("{{repo:realm}}")).toThrow(/\{\{repo:realm\}\}.*names no field/);
    expect(() => resolveRepoTokens("{{repo:realm.count.stars}}")).toThrow(/\{\{repo:realm\.count\.stars\}\}.*no "stars" count/);
    expect(() => resolveRepoTokens("{{repo:omega-prime.release}}")).toThrow(/\{\{repo:omega-prime\.release\}\}.*records no release/);
    expect(() => resolveRepoTokens("see {{repo:realm.url")).toThrow(/not closed/);
  });

  it("never resolves a URL or path for a private repository", () => {
    expect(repoById("substrate").visibility).toBe("private");
    expect(() => resolveRepoTokens("{{repo:substrate.url}}")).toThrow(/\{\{repo:substrate\.url\}\}.*private and has no public URL/);
    expect(() => resolveRepoTokens("{{repo:substrate.path}}")).toThrow(/\{\{repo:substrate\.path\}\}.*private/);
  });
});

// Every markdown file under a directory, including nested ones such as docs/ming/presentations.
function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(full);
    return entry.name.endsWith(".md") ? [full] : [];
  });
}

const FILES = ["content/case-studies", "content/blog", "docs/ming"].flatMap((dir) => markdownFiles(path.join(process.cwd(), dir)));

describe("case studies, blog posts and Ming documents read repository URLs from the registry", () => {
  const names = [...repos, ...caseStudyRepos].flatMap((repo) => (repo.visibility === "public" ? [repo.github.repo, ...repo.github.formerNames] : []));
  const escaped = names.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const raw = new RegExp(`github\\.com/${GITHUB_OWNER}/(?:${escaped})(?![\\w.-]*[\\w-])`, "i");

  it("finds the corpus", () => {
    expect(FILES.length).toBeGreaterThan(10);
  });

  it.each(FILES.map((file) => [path.relative(process.cwd(), file), file]))("%s writes no raw registry repository URL", (_name, file) => {
    const text = readFileSync(file, "utf8");
    const hits = text.split("\n").flatMap((line, n) => (raw.test(line) ? [`${n + 1}: ${line.slice(0, 160)}`] : []));
    expect(hits).toEqual([]);
  });

  it.each(FILES.map((file) => [path.relative(process.cwd(), file), file]))("%s resolves every token", (_name, file) => {
    expect(resolveRepoTokens(readFileSync(file, "utf8"))).not.toContain("{{repo:");
  });
});
