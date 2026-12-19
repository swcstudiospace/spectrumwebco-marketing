// Dependency audit gate: fails when `npm audit --omit=dev` reports a high or critical
// advisory that is not listed in docs/security/audit-exceptions.json. The record that
// explains each exception, and the recheck routine, is docs/security/dependency-exceptions.md.
//
// In CI the Security workflow runs the base-branch copy of this script and its exceptions file, so
// a pull request cannot waive an advisory by editing the gate or the exception list. The lockfile
// and npm audit output still come from the PR checkout (the dependency state under review).
//
// Usage: node scripts/audit-gate.mjs [--exceptions <path>] [--lockfile <path>]
// Exit 0: no unexcepted high/critical advisory. Exit 1: at least one. Exit 2: audit could not run.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const BLOCKING = new Set(["high", "critical"]);

/** Exit 2 with a message: the gate could not run or could not read its inputs. */
const fail = (message) => {
  console.error(`audit-gate: ${message}`);
  process.exit(2);
};

const SEVERITY_RANK = { info: 0, low: 1, moderate: 2, high: 3, critical: 4 };

function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Advisory id from an advisory URL such as https://github.com/advisories/GHSA-xxxx-xxxx-xxxx.
 * Only github.com/advisories/<id> URLs yield a GHSA id; other URLs fall back to
 * unidentified:<source>:<title> (or the package name) and cannot be matched by URL.
 * The same unidentified advisory repeated under several dependents merges on source+title.
 */
function advisoryId(via, packageName) {
  const source = via?.source ?? via?.name;
  const url = typeof via?.url === "string" ? via.url.trim() : "";
  if (url) {
    const clean = url.split(/[?#]/)[0].replace(/\/+$/, "");
    const advisories = clean.split("/advisories/")[1];
    const ghsa = advisories?.split("/")[0];
    if (ghsa) return ghsa;
  }
  const title = typeof via?.title === "string" && via.title.trim() !== "" ? via.title.trim() : "";
  if (source !== undefined && source !== null && String(source).trim() !== "") {
    return `unidentified:${String(source)}${title ? `:${title}` : ""}`;
  }
  if (url) {
    const last = url.split(/[?#]/)[0].replace(/\/+$/, "").split("/").filter(Boolean).pop();
    if (last) return last;
  }
  return `unidentified:${packageName}`;
}

/**
 * An exception may pin the vulnerable installed versions for a package: every node the audit
 * report flags for the advisory's vulnerable package must resolve (in the lockfile) to an allowed
 * version, so a later resolution carrying the same advisory stays blocking until re-reviewed.
 * The vulnerable package comes from the advisory's own via.name/via.dependency, never the outer
 * dependent key that merely carries the advisory.
 */
function nodesForAdvisory(report, id, packageName) {
  const direct = report?.vulnerabilities?.[packageName];
  if (Array.isArray(direct?.nodes) && direct.nodes.length > 0) return direct.nodes;
  const collected = new Set();
  for (const [outer, vuln] of Object.entries(report?.vulnerabilities ?? {})) {
    if (!vuln || typeof vuln !== "object" || !Array.isArray(vuln.via)) continue;
    for (const via of vuln.via) {
      if (typeof via !== "object" || via === null) continue;
      if (advisoryId(via, outer) !== id) continue;
      for (const key of [via.dependency, via.name]) {
        if (typeof key === "string" && key.trim() !== "") {
          const depNodes = report?.vulnerabilities?.[key]?.nodes;
          if (Array.isArray(depNodes)) for (const node of depNodes) collected.add(node);
        }
      }
    }
  }
  return [...collected];
}

function versionsCovered(entry, advisory, report, lockPackages) {
  const versions = entry?.versions;
  if (versions === undefined) return true;
  if (!versions || typeof versions !== "object") return false;
  const pinnedNames = Object.keys(versions);
  if (pinnedNames.length === 0) return false; // {} is an explicit empty pin: fail closed
  if (!/^GHSA-/.test(advisory.id)) return false; // version pins need a stable GHSA id
  for (const name of advisory.packages) {
    if (!Object.prototype.hasOwnProperty.call(versions, name)) return false;
  }
  for (const vulnName of advisory.vulnerable) {
    if (!Object.prototype.hasOwnProperty.call(versions, vulnName)) return false;
  }
  for (const name of pinnedNames) {
    const pinned = versions[name];
    const allowed = new Set(Array.isArray(pinned) ? pinned : [pinned]);
    const nodes = nodesForAdvisory(report, advisory.id, name);
    if (nodes.length === 0) return false;
    if (!nodes.every((node) => allowed.has(lockPackages?.[node]?.version))) return false;
  }
  return true;
}

/**
 * Splits the advisories of an `npm audit --json` report into blocking ones that are not
 * excepted, blocking ones that are, and exceptions that no longer match any advisory.
 * Only `via` entries that are objects are advisories; strings are transitive package names.
 * An exception may list the packages and pinned versions it covers; anything else stays blocking.
 */
export function classify(report, exceptions, lockPackages = {}) {
  const advisories = Array.isArray(exceptions?.advisories) ? exceptions.advisories : [];
  const excepted = new Map(
    advisories
      .filter((entry) => entry && typeof entry === "object" && typeof entry.id === "string")
      .map((entry) => [entry.id, entry]),
  );
  const seen = new Map();
  for (const [name, vuln] of Object.entries(report?.vulnerabilities ?? {})) {
    if (!vuln || typeof vuln !== "object" || !Array.isArray(vuln.via)) continue;
    for (const via of vuln.via) {
      if (typeof via !== "object" || via === null) continue;
      const id = advisoryId(via, name);
      const vulnerable =
        typeof via.dependency === "string" && via.dependency.trim() !== ""
          ? via.dependency
          : typeof via.name === "string" && via.name.trim() !== ""
            ? via.name
            : name;
      const existing = seen.get(id);
      if (existing) {
        existing.packages.add(name);
        existing.vulnerable.add(vulnerable);
        if ((SEVERITY_RANK[via.severity] ?? 0) > (SEVERITY_RANK[existing.severity] ?? 0)) {
          existing.severity = via.severity;
          existing.title = via.title;
        }
      } else {
        seen.set(id, { id, severity: via.severity, title: via.title, packages: new Set([name]), vulnerable: new Set([vulnerable]) });
      }
    }
  }
  const blocking = [];
  const accepted = [];
  for (const advisory of seen.values()) {
    if (!BLOCKING.has(advisory.severity)) continue;
    const packages = [...advisory.packages].sort();
    const entry = excepted.get(advisory.id);
    const allowed = Array.isArray(entry?.packages) && entry.packages.length > 0 ? new Set(entry.packages) : undefined;
    const packageOk = entry !== undefined && allowed !== undefined && packages.every((name) => allowed.has(name));
    const versionOk = packageOk && versionsCovered(entry, advisory, report, lockPackages);
    const result = { id: advisory.id, severity: advisory.severity, title: advisory.title, packages };
    if (packageOk && !versionOk) result.blockingReason = "versions do not match the exception's pinned allowlist";
    (packageOk && versionOk ? accepted : blocking).push(result);
  }
  const blockingIds = new Set([...seen.values()].filter((a) => BLOCKING.has(a.severity)).map((a) => a.id));
  const stale = [...excepted.keys()].filter((id) => !seen.has(id));
  const inactive = [...excepted.keys()].filter((id) => seen.has(id) && !blockingIds.has(id));
  return { blocking, accepted, stale, inactive };
}

function main() {
  const flag = process.argv.indexOf("--exceptions");
  const lockFlag = process.argv.indexOf("--lockfile");
  let exceptionsPath = path.join(repoRoot, "docs/security/audit-exceptions.json");
  let lockfilePath = path.join(repoRoot, "package-lock.json");
  if (flag > -1) {
    const value = process.argv[flag + 1];
    if (!value) fail("--exceptions requires a path");
    exceptionsPath = value;
  }
  if (lockFlag > -1) {
    const value = process.argv[lockFlag + 1];
    if (!value) fail("--lockfile requires a path");
    lockfilePath = value;
  }
  let exceptions;
  try {
    exceptions = JSON.parse(readFileSync(exceptionsPath, "utf8"));
  } catch (error) {
    fail(`could not read exceptions ${exceptionsPath}: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!exceptions || typeof exceptions !== "object" || Array.isArray(exceptions)) {
    fail(`exceptions file ${exceptionsPath} must be a JSON object`);
  }
  if (exceptions.advisories !== undefined && !Array.isArray(exceptions.advisories)) {
    fail(`exceptions file ${exceptionsPath}: advisories must be an array`);
  }
  if (Array.isArray(exceptions.advisories)) {
    const seenIds = new Set();
    for (const entry of exceptions.advisories) {
      if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || !Array.isArray(entry.packages) || entry.packages.length === 0) {
        fail(`exceptions file ${exceptionsPath}: each advisory needs an id and a non-empty packages array`);
      }

      if (seenIds.has(entry.id)) fail(`exceptions file ${exceptionsPath}: duplicate advisory id ${entry.id}`);
      seenIds.add(entry.id);
    }
  }
  if (exceptions.reviewedOn !== undefined && !isIsoDate(exceptions.reviewedOn)) {
    fail(`exceptions file ${exceptionsPath}: reviewedOn must be a YYYY-MM-DD date`);
  }
  if (!isIsoDate(exceptions.recheckBy)) {
    fail(`exceptions file ${exceptionsPath}: recheckBy must be a YYYY-MM-DD date`);
  }
  if (exceptions.reviewedOn !== undefined && exceptions.recheckBy < exceptions.reviewedOn) {
    fail(`exceptions file ${exceptionsPath}: recheckBy must not be earlier than reviewedOn`);
  }
  let lockPackages = {};
  try {
    const lock = JSON.parse(readFileSync(lockfilePath, "utf8"));
    if (!lock || typeof lock !== "object" || !lock.packages || typeof lock.packages !== "object" || Array.isArray(lock.packages)) {
      fail(`lockfile ${lockfilePath} has no packages map (lockfileVersion 2 or 3 required)`);
    }
    lockPackages = lock.packages;
  } catch (error) {
    fail(`could not read lockfile ${lockfilePath}: ${error instanceof Error ? error.message : String(error)}`);
  }
  // `npm` comes from the runner PATH (a PR cannot set PATH from repository files); --ignore-scripts
  // keeps any lifecycle hook out of the audit run.
  const run = spawnSync("npm", ["audit", "--omit=dev", "--json", "--ignore-scripts"], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    shell: process.platform === "win32",
  });
  if (run.error) fail(`npm audit could not run: ${run.error.message}`);
  if (run.status === null) fail(`npm audit did not run (status null): ${(run.stderr || "").slice(0, 500)}`);
  if (typeof run.stdout !== "string" || run.stdout.trim() === "") {
    fail(`npm audit produced no JSON report (exit ${run.status}): ${(run.stderr || "").slice(0, 500)}`);
  }
  let auditReport;
  try {
    auditReport = JSON.parse(run.stdout);
  } catch {
    fail(`npm audit produced invalid JSON (exit ${run.status}): ${(run.stderr || run.stdout).slice(0, 500)}`);
  }
  if (!auditReport || typeof auditReport !== "object") fail(`npm audit produced an empty JSON report (exit ${run.status})`);
  if (auditReport.error) fail(`npm audit failed: ${auditReport.error.summary ?? auditReport.error.code}`);
  const { blocking, accepted, stale, inactive } = classify(auditReport, exceptions, lockPackages);
  for (const a of accepted) console.log(`excepted  ${a.id}  ${a.severity}  ${a.packages.join(", ")}`);
  for (const id of stale) console.log(`::warning::audit exception ${id} matches no advisory any more: remove it from docs/security/audit-exceptions.json`);
  for (const id of inactive) console.log(`::notice::audit exception ${id} matches a non-blocking advisory; no exception is needed while it stays below high/critical`);
  // Both dates are UTC YYYY-MM-DD (toISOString is UTC; recheckBy is documented as a UTC date).
  const expired = new Date().toISOString().slice(0, 10) > exceptions.recheckBy;
  if (expired) console.error(`audit-gate: audit exceptions expired on ${exceptions.recheckBy}: recheck is required (see ${exceptions.record ?? "docs/security/dependency-exceptions.md"})`);
  for (const a of blocking) {
    const why = a.blockingReason ? ` (${a.blockingReason})` : "";
    console.error(`BLOCKING  ${a.id}  ${a.severity}  ${a.packages.join(", ")}  ${a.title}${why}`);
  }
  if (stale.length > 0) {
    console.error(`audit-gate: ${stale.length} stale exception(s) match no advisory: remove them from docs/security/audit-exceptions.json`);
  }
  if (blocking.length > 0 || expired || stale.length > 0) {
    if (blocking.length > 0) {
      console.error(`audit-gate: ${blocking.length} high/critical advisory(ies) without an exception. Fix them, or record a reason in docs/security/audit-exceptions.json and ${exceptions.record}.`);
    }
    process.exit(1);
  }
  console.log(`audit-gate: ok (${accepted.length} excepted high/critical advisory(ies))`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
