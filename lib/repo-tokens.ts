import { caseStudyRepos } from "./case-study-repos";
import { repoCount, repoLicence, repoPath, repoReleaseLine, repoSpdx, repoUrl, repoVersion, repos, type RegistryRepo } from "./repos";

// Case studies and Ming's knowledge documents quote repository facts through tokens such as {{repo:realm.url}},
// {{repo:realm.line}} or {{repo:swarm.count.agents}}, resolved here when the file is loaded, so the registry stays
// the only place a URL, version, licence or count is written. Fields: url, path, docs, version, release, line, spdx,
// licence, count.<key>, and for a fork upstream.name, upstream.authors, upstream.url and upstream.spdx. `line` is the
// release line ("v0.5.x") of a repository that releases on every push, whose patch release is stale within hours;
// `licence` is the SPDX id, or "no licence file" when the repository ships none.
const TOKEN = /\{\{repo:([^{}]*)\}\}/g;

const registry: readonly RegistryRepo[] = [...repos, ...caseStudyRepos];

const and = (items: readonly string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

function upstreamField(repo: RegistryRepo, name: string): string | null {
  const upstream = "upstream" in repo ? repo.upstream : undefined;
  if (!upstream) return null;
  if (name === "name") return upstream.name;
  if (name === "authors") return and(upstream.authors);
  if (name === "url") return upstream.url;
  if (name === "spdx") return upstream.license.spdx;
  throw new Error(`unknown field "upstream.${name}"`);
}

function field(repo: RegistryRepo, name: string): string | null {
  if (name === "url") return repoUrl(repo);
  if (name === "path") return repoPath(repo);
  if (name === "docs") return repo.docsUrl;
  if (name === "version") return repoVersion(repo);
  if (name === "release") return repo.release;
  if (name === "line") return repoReleaseLine(repo);
  if (name === "spdx") return repoSpdx(repo);
  if (name === "licence") return repoLicence(repo);
  if (name.startsWith("count.")) return String(repoCount(repo, name.slice("count.".length)));
  if (name.startsWith("upstream.")) return upstreamField(repo, name.slice("upstream.".length));
  throw new Error(`unknown field "${name}"`);
}

function resolve(token: string, body: string): string {
  const dot = body.indexOf(".");
  const id = dot === -1 ? body : body.slice(0, dot);
  const repo = registry.find((candidate) => candidate.id === id);
  try {
    if (!repo) throw new Error(`unknown repository id "${id}"`);
    if (dot === -1) throw new Error("names no field");
    const value = field(repo, body.slice(dot + 1));
    // A private repository has no URL or path; for docs and release this means the registry records none.
    if (value === null) throw new Error(repo.visibility === "private" ? `${repo.name} is private and has no public URL` : `${repo.name} records no ${body.slice(dot + 1)}`);
    return value;
  } catch (error) {
    throw new Error(`Repository token ${token}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

// Throws, naming the token, on an unknown id or field, a missing fact, or any URL of a private repository.
export function resolveRepoTokens(text: string): string {
  const resolved = text.replace(TOKEN, (token, body: string) => resolve(token, body));
  const stray = resolved.indexOf("{{repo:");
  if (stray !== -1) throw new Error(`Repository token is not closed: ${resolved.slice(stray, stray + 40)}`);
  return resolved;
}
