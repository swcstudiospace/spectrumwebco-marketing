// Dependency audit gate: fails when `npm audit --omit=dev` reports a high or critical
// advisory that is not listed in docs/security/audit-exceptions.json. The record that
// explains each exception, and the recheck routine, is docs/security/dependency-exceptions.md.
//
// In CI the Security workflow runs the base-branch copy of this script and its exceptions file, so
// a pull request cannot waive an advisory it introduces.
//
// Usage: node scripts/audit-gate.mjs [--exceptions <path>]
// Exit 0: no unexcepted high/critical advisory. Exit 1: at least one. Exit 2: audit could not run.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BLOCKING = new Set(["high", "critical"]);

/** Advisory id from an advisory URL such as https://github.com/advisories/GHSA-xxxx-xxxx-xxxx. */
const advisoryId = (url) => String(url ?? "").split("/").pop() || "unknown";

/**
 * Splits the advisories of an `npm audit --json` report into blocking ones that are not
 * excepted, blocking ones that are, and exceptions that no longer match any advisory.
 * Only `via` entries that are objects are advisories; strings are transitive package names.
 */
export function classify(report, exceptions) {
  const excepted = new Map((exceptions?.advisories ?? []).map((entry) => [entry.id, entry]));
  const seen = new Map();
  for (const [name, vuln] of Object.entries(report?.vulnerabilities ?? {})) {
    for (const via of vuln.via ?? []) {
      if (typeof via !== "object" || via === null) continue;
      const id = advisoryId(via.url);
      const existing = seen.get(id);
      if (existing) existing.packages.add(name);
      else seen.set(id, { id, severity: via.severity, title: via.title, packages: new Set([name]) });
    }
  }
  const blocking = [];
  const accepted = [];
  for (const advisory of seen.values()) {
    if (!BLOCKING.has(advisory.severity)) continue;
    (excepted.has(advisory.id) ? accepted : blocking).push({ ...advisory, packages: [...advisory.packages].sort() });
  }
  const stale = [...excepted.keys()].filter((id) => !seen.has(id));
  return { blocking, accepted, stale };
}

function main() {
  const flag = process.argv.indexOf("--exceptions");
  const exceptionsPath = flag > -1 ? process.argv[flag + 1] : path.join(repoRoot, "docs/security/audit-exceptions.json");
  const exceptions = JSON.parse(readFileSync(exceptionsPath, "utf8"));
  const run = spawnSync("npm", ["audit", "--omit=dev", "--json"], { cwd: repoRoot, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (run.error) {
    console.error(`audit-gate: npm audit could not run: ${run.error.message}`);
    process.exit(2);
  }
  if (typeof run.stdout !== "string" || run.stdout.trim() === "") {
    console.error(`audit-gate: npm audit produced no JSON report (exit ${run.status}): ${(run.stderr || "").slice(0, 500)}`);
    process.exit(2);
  }
  let report;
  try {
    report = JSON.parse(run.stdout);
  } catch {
    console.error(`audit-gate: npm audit produced no JSON report (exit ${run.status}): ${(run.stderr || run.stdout).slice(0, 500)}`);
    process.exit(2);
  }
  if (!report || typeof report !== "object") {
    console.error(`audit-gate: npm audit produced an empty JSON report (exit ${run.status})`);
    process.exit(2);
  }
  if (report.error) {
    console.error(`audit-gate: npm audit failed: ${report.error.summary ?? report.error.code}`);
    process.exit(2);
  }
  const { blocking, accepted, stale } = classify(report, exceptions);
  for (const a of accepted) console.log(`excepted  ${a.id}  ${a.severity}  ${a.packages.join(", ")}`);
  for (const id of stale) console.log(`::warning::audit exception ${id} matches no advisory any more: remove it from docs/security/audit-exceptions.json`);
  if (exceptions.recheckBy && new Date(exceptions.recheckBy) < new Date()) {
    console.log(`::warning::audit exceptions were due for recheck on ${exceptions.recheckBy}: follow the recheck routine in ${exceptions.record}`);
  }
  for (const a of blocking) console.error(`BLOCKING  ${a.id}  ${a.severity}  ${a.packages.join(", ")}  ${a.title}`);
  if (blocking.length > 0) {
    console.error(`audit-gate: ${blocking.length} high/critical advisory(ies) without an exception. Fix them, or record a reason in docs/security/audit-exceptions.json and ${exceptions.record}.`);
    process.exit(1);
  }
  console.log(`audit-gate: ok (${accepted.length} excepted high/critical advisory(ies))`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
