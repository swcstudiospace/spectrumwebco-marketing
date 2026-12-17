// The one place the site records which Spectrum Web Co repositories exist, who can open them and what is
// true of them. Tool pages, the docs page, structured data and the feeds read GitHub links, licences,
// versions and counts from here, and case studies and Ming's documents read them through the tokens in
// lib/repo-tokens.ts, so a renamed repository cannot leave a stale link and a private one can
// never produce a link at all. Every value was checked against the GitHub API and the repository's own
// README on `verifiedAt`; re-check a fact against its sources before changing it.

import type { CaseStudyRepo } from "./case-study-repos";

export const GITHUB_OWNER = "swcstudiospace";

export type RepoId = "ultrathink" | "substrate" | "swarm" | "realm" | "omega-prime" | "ussr-toolkit" | "code-actions" | "gsd-pstack";
export type RepoVisibility = "public" | "private";
export type RepoStatus = "active" | "pre-release" | "in-build";

export type RepoLicense = { spdx: string; url: string };

// A private entry carries no `github` block, no Greptile name and no repository-naming source, so the registry
// ships nothing about a private repository beyond what the site already says publicly; this file reaches client
// bundles through lib/content.ts. Reading `github` therefore only compiles after narrowing to a public entry.
type RepoBase = {
  id: RepoId;
  // The /tools/<slug> page that presents the repository.
  toolSlug: string;
  name: string;
  // null when the repository ships no licence file.
  license: RepoLicense | null;
  // A package or manifest version is not a published release, so the source is recorded with it.
  version: { value: string; source: string } | null;
  // Latest published GitHub release tag when last verified; null when the repository has none. A repository that
  // releases on every push outgrows this within hours, so copy quotes `releaseLine` for it instead.
  release: string | null;
  // The release line copy may quote, e.g. "v0.5.x", for a repository that publishes a release on every green push to
  // main; null when releases are rare enough that `release` itself stays true.
  releaseLine: string | null;
  docsUrl: string | null;
  // Agent hosts the README says the repository works with.
  hosts: readonly string[];
  platforms: readonly string[];
  counts: Readonly<Record<string, number>>;
  status: RepoStatus;
  // A caveat visitors must see next to the status; null when there is none.
  statusNote: string | null;
  // ISO date the facts above were last checked.
  verifiedAt: string;
  sources: readonly string[];
};

export type PublicRepo = RepoBase & {
  visibility: "public";
  // `repo` is the canonical GitHub name today; `formerNames` still redirect on GitHub but are never linked.
  github: { repo: string; formerNames: readonly string[] };
  // The name Greptile indexes the repository under, which differs from GitHub's casing for Omega Prime.
  greptileName: string;
};

export type PrivateRepo = RepoBase & { visibility: "private" };

export type RepoFact = PublicRepo | PrivateRepo;

// A tool entry here or a case-study entry in lib/case-study-repos.ts; the readers below serve both.
export type RegistryRepo = RepoFact | CaseStudyRepo;

const AGPL = "https://www.gnu.org/licenses/agpl-3.0.html";

export const repos: readonly RepoFact[] = [
  {
    id: "ultrathink",
    toolSlug: "ultrathink",
    name: "Ultrathink",
    github: { repo: "ultrathink", formerNames: ["claude-ultrathink"] },
    visibility: "public",
    license: { spdx: "AGPL-3.0-or-later", url: AGPL },
    version: { value: "1.21.2", source: "package.json" },
    release: "v0.3.0",
    releaseLine: null,
    docsUrl: `https://github.com/${GITHUB_OWNER}/ultrathink/tree/main/docs`,
    greptileName: "ultrathink",
    hosts: ["Claude Code", "Grok Build", "Hermes Agent", "Muse Code", "Prime Agent", "Omp"],
    platforms: ["Linux", "macOS"],
    counts: {},
    status: "active",
    statusNote: null,
    verifiedAt: "2026-11-18",
    sources: ["GitHub API repos/swcstudiospace/ultrathink", "README.md#supported-hosts", "README.md#license", "package.json:version", "CHANGELOG.md"],
  },
  {
    id: "substrate",
    toolSlug: "substrate",
    name: "Substrate",
    visibility: "private",
    license: null,
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    hosts: [],
    platforms: [],
    counts: {},
    status: "in-build",
    statusNote: "The repository is private and early access is by request.",
    verifiedAt: "2026-10-26",
    sources: ["GitHub API repository visibility"],
  },
  {
    id: "swarm",
    toolSlug: "swarm",
    name: "Swarm",
    github: { repo: "swarm", formerNames: ["agent-swarm"] },
    visibility: "public",
    license: null,
    version: { value: "1.0.0", source: "agents.json" },
    release: null,
    releaseLine: null,
    docsUrl: `https://github.com/${GITHUB_OWNER}/swarm/tree/main/docs`,
    greptileName: "swarm",
    hosts: ["Omp", "Claude Code"],
    platforms: [],
    // Totals are read from main: agents.json (agents and the core A01-A15 split), docs/tools/catalog.md (registered and shared tools) and docs/skills/catalog.md (skills). They drift with every push.
    counts: { agents: 30, coreAgents: 15, registeredTools: 394, sharedTools: 25, skills: 376 },
    status: "active",
    statusNote: "The repository ships no licence file.",
    verifiedAt: "2026-10-31",
    sources: ["GitHub API repos/swcstudiospace/swarm (main)", "agents.json:version", "agents.json:agents (A01-A30)", "README.md (30-agent roster, core A01-A15)", "docs/tools/catalog.md", "docs/skills/catalog.md"],
  },
  {
    id: "realm",
    toolSlug: "realm",
    name: "Realm",
    github: { repo: "realm", formerNames: [] },
    visibility: "public",
    license: { spdx: "AGPL-3.0-only", url: AGPL },
    // Last verified values, kept for the record: Realm releases on every green push to main, so copy never prints them.
    version: { value: "0.6.8", source: "package.json" },
    release: "v0.6.8",
    // The minor of release/milestone.json, which the release job reads.
    releaseLine: "v0.18.x",
    docsUrl: "https://swcstudiospace.github.io/realm/",
    greptileName: "realm",
    hosts: ["Omp", "Claude Code", "Grok Build", "Hermes Agent", "Muse Code", "Prime Agent"],
    platforms: ["Linux"],
    counts: { tools: 6 },
    status: "pre-release",
    // README.md#status names the supported line; release/milestone.json is the source the release job reads.
    statusNote: "v0.18.x is the current release line. Hosts connect through verified capability sessions over the rcap2 gate (UCAN + SIWS attach): a host's mutations are gated on its live verified session, not a valid token alone, and sessions fail closed with their records retained. The default fail-closed mode refuses host edit and Realm write calls while the realm is not active, but it is a guard, not containment of Omp's own tools. Linux is the only verified platform.",
    verifiedAt: "2026-12-17",
    sources: ["GitHub API repos/swcstudiospace/realm", "README.md#status", "README.md#hosts", "release/milestone.json", "package.json", "src/contract/tools.schema.json", "LICENSE"],
  },
  {
    id: "omega-prime",
    toolSlug: "omega",
    name: "Omega Prime",
    github: { repo: "Omega-Prime", formerNames: ["omes-bot"] },
    visibility: "public",
    license: { spdx: "AGPL-3.0-only", url: AGPL },
    version: { value: "0.1.0", source: "pyproject.toml" },
    release: null,
    releaseLine: null,
    docsUrl: `https://github.com/${GITHUB_OWNER}/Omega-Prime/tree/main/docs`,
    greptileName: "omega-prime",
    hosts: [],
    platforms: [],
    counts: {},
    status: "pre-release",
    statusNote: "No tagged release has been published yet.",
    verifiedAt: "2026-10-26",
    sources: ["GitHub API repos/swcstudiospace/Omega-Prime", "README.md", "LICENSE", "pyproject.toml:version"],
  },
  {
    id: "ussr-toolkit",
    toolSlug: "ussr-toolkit",
    name: "USSR Toolkit",
    visibility: "private",
    license: null,
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    hosts: [],
    platforms: [],
    counts: {},
    status: "active",
    statusNote: "The toolkit is the stack itself — Ultrathink, Substrate, Swarm and Realm bound by Core — not a single repository, so there is no toolkit repo to open; each member's own page carries its code and links.",
    verifiedAt: "2026-12-17",
    sources: ["Org profile README (the toolkit's long-form home)", "The member tool pages on this site"],
  },
  {
    id: "gsd-pstack",
    toolSlug: "core",
    name: "Core",
    github: { repo: "gsd-pstack", formerNames: [] },
    visibility: "public",
    license: { spdx: "AGPL-3.0-only", url: AGPL },
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: null,
    greptileName: "gsd-pstack",
    hosts: [],
    platforms: [],

    counts: { tools: 79 },
    status: "active",
    statusNote: null,
    verifiedAt: "2026-12-17",
    sources: ["GitHub repository page for gsd-pstack (public; AGPL-3.0-only licence shown there)", "core_validate registry check (79 tools), run against the Core runner", "Core run records, milestones v9-v11"],
  },
  {
    id: "code-actions",
    toolSlug: "claude-code-actions",
    name: "Muse Code Actions",
    github: { repo: ".github", formerNames: [] },
    visibility: "public",
    license: { spdx: "AGPL-3.0-only", url: AGPL },
    version: null,
    release: null,
    releaseLine: null,
    docsUrl: `https://github.com/${GITHUB_OWNER}/.github/tree/main/docs`,
    greptileName: ".github",
    hosts: [],
    platforms: [],
    counts: { actions: 35 },
    status: "active",
    statusNote: null,
    verifiedAt: "2026-12-17",
    sources: ["GitHub API repos/swcstudiospace/.github", "README.md (the Code Actions platform document)", "docs/ (catalogue and architecture)", "LICENSE"],
  },
];

export function isPublicRepo(repo: RepoFact): repo is PublicRepo {
  return repo.visibility === "public";
}

// A private repository has no public URL, so nothing on the site can link to it by construction.
export function repoUrl(repo: RegistryRepo): string | null {
  return repo.visibility === "public" ? `https://github.com/${GITHUB_OWNER}/${repo.github.repo}` : null;
}

// The host-and-path form shown as link text, e.g. "github.com/swcstudiospace/swarm".
export function repoPath(repo: RegistryRepo): string | null {
  return repo.visibility === "public" ? `github.com/${GITHUB_OWNER}/${repo.github.repo}` : null;
}

export function repoForTool(toolSlug: string): RepoFact | undefined {
  return repos.find((repo) => repo.toolSlug === toolSlug);
}

export function repoById(id: RepoId): RepoFact {
  const repo = repos.find((candidate) => candidate.id === id);
  if (!repo) throw new Error(`Unknown repository id: ${id}`);
  return repo;
}

// For copy that names the GitHub repository; a private entry fails the build instead of rendering a name it does not have.
export function publicRepoById(id: RepoId): PublicRepo {
  const repo = repoById(id);
  if (!isPublicRepo(repo)) throw new Error(`${repo.name} is private and has no public repository`);
  return repo;
}

// The facts below are quoted in page copy, so a missing one must fail the build rather than render "undefined".
export function repoVersion(repo: RegistryRepo): string {
  if (!repo.version) throw new Error(`${repo.name} records no version`);
  return repo.version.value;
}

export function repoSpdx(repo: RegistryRepo): string {
  if (!repo.license) throw new Error(`${repo.name} records no licence`);
  return repo.license.spdx;
}

// The licence as copy states it: the SPDX id, or "no licence file" when the repository ships none.
export function repoLicence(repo: RegistryRepo): string {
  return repo.license ? repo.license.spdx : "no licence file";
}

// The licence as a clause after "public on GitHub": "under AGPL-3.0-only" or "with no licence file".
export function repoLicenceClause(repo: RegistryRepo): string {
  return `${repo.license ? "under" : "with"} ${repoLicence(repo)}`;
}

export function repoReleaseLine(repo: RegistryRepo): string {
  if (!repo.releaseLine) throw new Error(`${repo.name} records no release line`);
  return repo.releaseLine;
}

export function repoCount(repo: RegistryRepo, key: string): number {
  const count = repo.counts[key];
  if (count === undefined) throw new Error(`${repo.name} records no "${key}" count`);
  return count;
}

export type RepoAccess = "Open source" | "Public code" | "Early access";

// A public repository without a licence file is readable but not open source.
export function repoAccess(repo: RepoFact): RepoAccess {
  if (repo.visibility === "private") return "Early access";
  return repo.license ? "Open source" : "Public code";
}

export function repoCta(repo: RepoFact): string {
  return repo.visibility === "public" ? "View the repo on GitHub" : "Request early access";
}

const STATUS_LABEL: Record<RepoStatus, string> = { active: "Active development", "pre-release": "Pre-release", "in-build": "In build" };

// The badge text for a tool: how it can be reached, then how finished it is.
export function repoTag(repo: RepoFact): string {
  return `${repoAccess(repo)} · ${STATUS_LABEL[repo.status]}`;
}
