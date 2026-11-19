import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { caseStudyRepos } from "./case-study-repos";
import { resolveRepoTokens } from "./repo-tokens";
import { GITHUB_OWNER, publicRepoById, repoById, repoCount, repoLicence, repoLicenceClause, repos } from "./repos";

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

  it("resolves a release line, and refuses one the registry does not record", () => {
    const realm = repoById("realm");
    expect(realm.releaseLine).toMatch(/^v0\.\d+\.x$/);
    expect(resolveRepoTokens("the {{repo:realm.line}} release line")).toBe(`the ${realm.releaseLine} release line`);
    expect(() => resolveRepoTokens("{{repo:swarm.line}}")).toThrow(/\{\{repo:swarm\.line\}\}.*records no release line/);
  });

  it("credits a fork's upstream from the registry, and refuses an upstream the registry does not record", () => {
    const fork = caseStudyRepos.find((repo) => repo.id === "hypergrok-autonomous-desk");
    expect(resolveRepoTokens("{{repo:hypergrok-autonomous-desk.upstream.name}} by {{repo:hypergrok-autonomous-desk.upstream.authors}} ({{repo:hypergrok-autonomous-desk.upstream.spdx}})")).toBe(
      `${fork?.upstream?.name} by Andrew Wilkinson and Galleon Labs (${fork?.upstream?.license.spdx})`,
    );
    expect(() => resolveRepoTokens("{{repo:omp-os.upstream.name}}")).toThrow(/\{\{repo:omp-os\.upstream\.name\}\}.*records no upstream\.name/);
    expect(() => resolveRepoTokens("{{repo:hypergrok-autonomous-desk.upstream.owner}}")).toThrow(/unknown field "upstream\.owner"/);
  });

  it("renders a licence as its SPDX id, or as no licence file when the registry records none", () => {
    const realm = repoById("realm");
    const unlicensed = { ...realm, license: null };
    expect(resolveRepoTokens("{{repo:realm.licence}}")).toBe(realm.license?.spdx);
    expect(repoById("swarm").license).toBeNull();
    expect(resolveRepoTokens("public, with {{repo:swarm.licence}}")).toBe("public, with no licence file");
    expect(repoLicence(unlicensed)).toBe("no licence file");
    expect(repoLicenceClause(realm)).toBe(`under ${realm.license?.spdx}`);
    expect(repoLicenceClause(unlicensed)).toBe("with no licence file");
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

describe("case studies, blog posts and Ming documents quote fast-moving facts only through tokens", () => {
  // A repository that releases on every push: its patch number is stale within hours, so copy quotes {{repo:<id>.line}}.
  const lined = repos.filter((repo) => repo.releaseLine);
  const PATCH = /\bv?0\.\d+\.\d+\b/g;
  const NEAR = 60;

  // A hand-typed patch version within NEAR characters of the repository's name; unrelated versions elsewhere pass.
  function patchNear(line: string, name: string): string[] {
    return [...line.matchAll(PATCH)].flatMap((match) => {
      const at = match.index ?? 0;
      const window = line.slice(Math.max(0, at - NEAR), at + match[0].length + NEAR);
      return window.includes(name) ? [match[0]] : [];
    });
  }

  it("knows which repositories release on every push", () => {
    expect(lined.map((repo) => repo.id)).toContain("realm");
    expect(patchNear("Realm 0.5.9 ships", "Realm")).toEqual(["0.5.9"]);
    expect(patchNear("Realm runs on Podman, which pins OpenShell at a far, far, far, far away version 0.1.5", "Realm")).toEqual([]);
  });

  it.each(FILES.map((file) => [path.relative(process.cwd(), file), file]))("%s prints no patch release of a repository that releases on every push", (_name, file) => {
    const hits = readFileSync(file, "utf8")
      .split("\n")
      .flatMap((line, n) =>
        lined.flatMap((repo) => [
          ...patchNear(line, repo.name).map((version) => `${n + 1}: ${repo.name} ${version}`),
          ...[...line.matchAll(new RegExp(`\\{\\{repo:${repo.id}\\.(?:version|release)\\}\\}`, "g"))].map((token) => `${n + 1}: ${token[0]}`),
        ]),
      );
    expect(hits).toEqual([]);
  });

  // "No licence file" is what {{repo:<id>.licence}} renders, so the words never appear in the source unresolved.
  it.each(FILES.map((file) => [path.relative(process.cwd(), file), file]))("%s states a missing licence only through the licence token", (_name, file) => {
    const hits = readFileSync(file, "utf8")
      .split("\n")
      .flatMap((line, n) => (/\bno licen[cs]e\b(?! fees?\b)|\b(?:does not|doesn't) ship a licen[cs]e/i.test(line) ? [`${n + 1}: ${line.slice(0, 160)}`] : []));
    expect(hits).toEqual([]);
  });
});
