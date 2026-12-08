// Page freshness, detection tier: compare the tool pages' pinned baseline
// (docs/page-freshness-baseline.json) against the current state of the upstream
// project repos and print a Markdown drift report. Detection only: this script
// never edits a page, opens a PR or merges anything. The workflow that runs it
// (.github/workflows/page-freshness.yml) opens or updates one tracking issue
// with the report when drift or an unreachable repo is found.
//
// Exit code is 0 whether or not drift is found: drift is data, not failure.
// A repo that cannot be read is reported as unreachable in the report, never
// silently skipped, and never fails the run. Exit 1 is reserved for a baseline
// that cannot be read or parsed at all, which is a configuration error.
//
// Usage:
//   node scripts/page-freshness.mjs [--baseline <path>] [--out <path>]
//   PAGE_FRESHNESS_BASELINE=<path> PAGE_FRESHNESS_OUT=<path> node scripts/page-freshness.mjs
//
// Upstream state comes from the gh CLI (repos, latest release, default-branch
// HEAD, latest merged PR), so `gh` must be authenticated wherever this runs.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const usage = [
  "Usage: node scripts/page-freshness.mjs [--baseline <path>] [--out <path>]",
  "",
  "Compares docs/page-freshness-baseline.json with the live state of the upstream",
  "project repos (via the gh CLI) and prints a Markdown drift report to stdout.",
  "With --out, the same report is written to that file (the workflow uses it as",
  "the tracking issue body). PAGE_FRESHNESS_BASELINE and PAGE_FRESHNESS_OUT are",
  "the env equivalents. Exit 0 whether or not drift is found.",
].join("\n");

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log(usage);
  process.exit(0);
}
const argValue = (flag) => {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
};
const baselinePath =
  argValue("--baseline") ?? process.env["PAGE_FRESHNESS_BASELINE"] ?? path.join(repoRoot, "docs", "page-freshness-baseline.json");
const outPath = argValue("--out") ?? process.env["PAGE_FRESHNESS_OUT"];

let baseline;
try {
  baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
} catch (error) {
  console.error(`page-freshness: cannot read baseline ${baselinePath}: ${error.message}`);
  process.exit(1);
}

// gh's stderr is captured, not inherited: a 404 from releases/latest is a
// normal "no releases yet" answer, and its noise must not leak into the run
// log. Failures throw with gh's first stderr line as the message.
const ghJson = (apiPath) => {
  const result = spawnSync("gh", ["api", apiPath], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const line = (result.stderr || "").split("\n").find((entry) => entry.trim().length > 0) ?? `gh exited ${result.status}`;
    throw new Error(line.trim());
  }
  return JSON.parse(result.stdout);
};

// One upstream repo's current state. Any failure is captured on the result,
// never thrown: the report must speak for every repo, reachable or not.
const fetchRepo = (repo) => {
  const result = { repo, ok: false, releaseTag: null, headSha: null, latestPr: null, warnings: [] };
  let meta;
  try {
    meta = ghJson(`repos/${repo}`);
  } catch (error) {
    result.error = `repo lookup failed: ${error.message.split("\n")[0]}`;
    return result;
  }
  result.canonical = meta.full_name;
  const branch = meta.default_branch ?? "main";
  try {
    result.headSha = ghJson(`repos/${repo}/commits/${branch}`).sha;
  } catch (error) {
    result.error = `HEAD lookup on ${branch} failed: ${error.message.split("\n")[0]}`;
    return result;
  }
  try {
    result.releaseTag = ghJson(`repos/${repo}/releases/latest`).tag_name ?? null;
  } catch {
    // A 404 here is the normal "no releases yet" state, not an error.
    result.releaseTag = null;
  }
  try {
    const pulls = ghJson(`repos/${repo}/pulls?state=closed&sort=updated&direction=desc&per_page=20`);
    const merged = pulls.find((pull) => pull.merged_at);
    if (merged) result.latestPr = { number: merged.number, title: merged.title, mergedAt: merged.merged_at };
  } catch (error) {
    result.warnings.push(`merged-PR lookup failed: ${error.message.split("\n")[0]}`);
  }
  result.ok = true;
  return result;
};

const repoCache = new Map();
const repoState = (repo) => {
  if (!repoCache.has(repo)) repoCache.set(repo, fetchRepo(repo));
  return repoCache.get(repo);
};

// Compare one pinned source against its live state. A null pinned value means
// "not tracked": the live value is reported for information, never as drift.
const compareSource = (source, current) => {
  const diffs = [];
  if (!current.ok) return diffs;
  if (source.headSha) {
    if (!current.headSha || !current.headSha.toLowerCase().startsWith(source.headSha.toLowerCase())) {
      diffs.push(`HEAD moved: pinned \`${source.headSha}\`, now \`${current.headSha ? current.headSha.slice(0, 8) : "unknown"}\``);
    }
  }
  if (source.releaseTag) {
    if (current.releaseTag !== source.releaseTag) {
      const line = source.releaseLine ? ` (pinned release line ${source.releaseLine})` : "";
      diffs.push(`latest release changed: pinned \`${source.releaseTag}\`, now \`${current.releaseTag ?? "none"}\`${line}`);
    }
  }
  if (source.lastMergedPr) {
    if (current.latestPr && current.latestPr.number > source.lastMergedPr) {
      diffs.push(`new merged PRs: pinned latest #${source.lastMergedPr}, now #${current.latestPr.number} "${current.latestPr.title}"`);
    } else if (!current.latestPr) {
      diffs.push(`merged-PR state unknown (pinned latest #${source.lastMergedPr})`);
    }
  }
  return diffs;
};

const shortSha = (sha) => (sha ? sha.slice(0, 8) : "unknown");
const lines = [];
let driftPages = 0;
let unreachableRepos = 0;
const pageSummaries = [];

const pageReports = (baseline.pages ?? []).map((page) => {
  const pageLines = [];
  let pageDrift = false;
  let pageUnreachable = false;
  for (const source of page.sources ?? []) {
    const current = repoState(source.repo);
    if (!current.ok) {
      pageUnreachable = true;
      pageLines.push(`- ❌ **${source.repo}** — unreachable: ${current.error}`);
      continue;
    }
    const diffs = compareSource(source, current);
    const prText = current.latestPr ? `#${current.latestPr.number} "${current.latestPr.title}"` : "none found";
    const facts = `HEAD \`${shortSha(current.headSha)}\`, latest release \`${current.releaseTag ?? "none"}\`, latest merged PR ${prText}`;
    if (diffs.length > 0) {
      pageDrift = true;
      pageLines.push(`- ⚠️ **${source.repo}** — drifted (${facts})`);
      for (const diff of diffs) pageLines.push(`  - ${diff}`);
    } else {
      pageLines.push(`- ✅ **${source.repo}** — in sync (${facts})`);
    }
    for (const warning of current.warnings) pageLines.push(`  - note: ${warning}`);
    if (source.notes) pageLines.push(`  - baseline note: ${source.notes}`);
  }
  const pending = page.status === "pending-integration";
  if (pageDrift && !pending) driftPages += 1;
  // Unreachable repos are counted once per repo, not once per page that cites them.
  pageSummaries.push({ slug: page.slug, pending, drift: pageDrift, unreachable: pageUnreachable });
  return { page, pending, pageLines };
});

unreachableRepos = [...repoCache.values()].filter((entry) => !entry.ok).length;
const anyDrift = driftPages > 0;

lines.push("# Tool pages freshness report");
lines.push("");
lines.push(`Generated ${new Date().toISOString()} by \`scripts/page-freshness.mjs\` (detection tier: this report never edits the site).`);
lines.push(
  `Baseline: \`docs/page-freshness-baseline.json\` dated ${baseline.baselineDate ?? "unknown"} — the upstream state the current tool pages were written from.`,
);
lines.push("");
lines.push(`<!-- page-freshness: drift=${anyDrift} unreachable=${unreachableRepos} -->`);
lines.push("");
lines.push("## Summary");
lines.push("");
lines.push(`- Pages checked: ${pageSummaries.length} (${pageSummaries.filter((s) => !s.pending).length} live, ${pageSummaries.filter((s) => s.pending).length} pending integration)`);
lines.push(`- Live pages drifted: ${driftPages}${driftPages > 0 ? ` (${pageSummaries.filter((s) => s.drift && !s.pending).map((s) => s.slug).join(", ")})` : ""}`);
lines.push(`- Upstream repos unreachable: ${unreachableRepos}`);
lines.push("");
if (!anyDrift && unreachableRepos === 0) {
  lines.push("No drift: every live tool page still matches its pinned upstream state.");
  lines.push("");
}
for (const { page, pending, pageLines } of pageReports) {
  lines.push(`## ${page.slug} — ${page.path ?? `/tools/${page.slug}`}${pending ? " (pending integration)" : ""}`);
  lines.push("");
  lines.push(...pageLines);
  lines.push("");
}
lines.push("---");
lines.push("");
lines.push(
  "How to act on this report: update the affected page copy, then re-baseline by editing `docs/page-freshness-baseline.json` in the same PR (see `docs/page-freshness.md`).",
);

const report = `${lines.join("\n")}\n`;
process.stdout.write(report);
if (outPath) writeFileSync(outPath, report);
process.exit(0);
