import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { classify } from "./audit-gate.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.dirname(scriptDir);

const advisory = (id: string, severity: string) => ({ source: 1, name: "x", title: `t ${id}`, url: `https://github.com/advisories/${id}`, severity });

const report = {
  vulnerabilities: {
    zod: { via: [advisory("GHSA-aaaa-aaaa-aaaa", "high")] },
    "@reown/appkit": { via: ["zod", advisory("GHSA-aaaa-aaaa-aaaa", "high")] },
    ws: { via: [advisory("GHSA-bbbb-bbbb-bbbb", "high")] },
    semver: { via: [advisory("GHSA-cccc-cccc-cccc", "moderate")] },
  },
};

describe("audit gate classify", () => {
  it("blocks a high advisory with no exception and merges the packages that carry it", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["@reown/appkit", "zod"] }] });
    expect(out.blocking.map((a) => a.id)).toEqual(["GHSA-bbbb-bbbb-bbbb"]);
    expect(out.accepted).toHaveLength(1);
    expect(out.accepted[0].packages).toEqual(["@reown/appkit", "zod"]);
  });

  it("ignores moderate advisories and string via entries", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["@reown/appkit", "zod"] }, { id: "GHSA-bbbb-bbbb-bbbb", packages: ["ws"] }] });
    expect(out.blocking).toEqual([]);
  });

  it("reports an exception that matches no advisory as stale", () => {
    const out = classify({ vulnerabilities: {} }, { advisories: [{ id: "GHSA-dddd-dddd-dddd", packages: ["zod"] }] });
    expect(out.stale).toEqual(["GHSA-dddd-dddd-dddd"]);
  });

  it("keeps an advisory blocking when the exception scopes other packages", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["other"] }] });
    expect(out.blocking.map((a) => a.id)).toContain("GHSA-aaaa-aaaa-aaaa");
    expect(out.accepted).toEqual([]);
  });

  it("keeps an advisory blocking when the exception scopes an empty package list", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: [] }] });
    expect(out.blocking.map((a) => a.id)).toContain("GHSA-aaaa-aaaa-aaaa");
    expect(out.accepted).toEqual([]);
  });

  it("keeps an advisory blocking when the exception omits packages", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa" }] });
    expect(out.blocking.map((a) => a.id)).toContain("GHSA-aaaa-aaaa-aaaa");
    expect(out.accepted).toEqual([]);
  });

  it("treats null exceptions as no exceptions", () => {
    const out = classify(report, null);
    expect(out.blocking.map((a) => a.id)).toEqual(["GHSA-aaaa-aaaa-aaaa", "GHSA-bbbb-bbbb-bbbb"]);
  });

  it("tolerates non-array advisories, null entries and null vulnerability entries", () => {
    expect(classify(report, { advisories: "nope" }).blocking.map((a) => a.id)).toEqual(["GHSA-aaaa-aaaa-aaaa", "GHSA-bbbb-bbbb-bbbb"]);
    expect(classify(report, { advisories: [null, { id: "GHSA-bbbb-bbbb-bbbb", packages: ["ws"] }] }).accepted.map((a) => a.id)).toEqual(["GHSA-bbbb-bbbb-bbbb"]);
    expect(classify({ vulnerabilities: { weird: null } }, null).blocking).toEqual([]);
  });

  it("keeps the highest severity when several packages carry the same advisory id", () => {
    const mixed = {
      vulnerabilities: {
        a: { via: [advisory("GHSA-eeee-eeee-eeee", "moderate")] },
        b: { via: [advisory("GHSA-eeee-eeee-eeee", "critical")] },
      },
    };
    const out = classify(mixed, { advisories: [] });
    expect(out.blocking.map((a) => a.severity)).toEqual(["critical"]);
    expect(out.blocking[0].packages).toEqual(["a", "b"]);
  });

  it("does not collapse unidentified advisories without a url", () => {
    const unidentified = {
      vulnerabilities: {
        a: { via: [{ source: 1, name: "a", title: "moderate one", severity: "moderate" }] },
        b: { via: [{ source: 2, name: "b", title: "high one", severity: "high" }] },
      },
    };
    const out = classify(unidentified, { advisories: [] });
    expect(out.blocking.map((a) => a.title)).toEqual(["high one"]);
  });

  it("requires flagged package nodes to resolve to the pinned versions", () => {
    const node = "node_modules/@reown/appkit-wallet/node_modules/zod";
    const withNodes = {
      vulnerabilities: {
        zod: { severity: "high", nodes: [node], via: [{ ...advisory("GHSA-aaaa-aaaa-aaaa", "high"), name: "zod", dependency: "zod" }] },
      },
    };
    const exceptions = { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"], versions: { zod: ["3.25.76"] } }] };
    expect(classify(withNodes, exceptions, { [node]: { version: "3.25.76" } }).accepted).toHaveLength(1);
    const mismatch = classify(withNodes, exceptions, { [node]: { version: "3.26.0" } });
    expect(mismatch.accepted).toEqual([]);
    expect(mismatch.blocking.map((a) => a.id)).toEqual(["GHSA-aaaa-aaaa-aaaa"]);
    const missingNode = classify(withNodes, exceptions, {});
    expect(missingNode.accepted).toEqual([]);
    expect(missingNode.blocking.map((a) => a.id)).toEqual(["GHSA-aaaa-aaaa-aaaa"]);
    expect(missingNode.blocking[0].blockingReason).toContain("pinned allowlist");
  });

  it("checks pinned versions on the advisory's vulnerable package, not the dependent", () => {
    const node = "node_modules/zod";
    const via = { ...advisory("GHSA-aaaa-aaaa-aaaa", "high"), name: "zod", dependency: "zod" };
    const real = {
      vulnerabilities: {
        zod: { severity: "high", nodes: [node], via: [via] },
        "@reown/appkit": { severity: "high", via: ["zod"] },
      },
    };
    const exceptions = { advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"], versions: { zod: ["3.25.76"] } }] };
    expect(classify(real, exceptions, { [node]: { version: "3.25.76" } }).accepted).toHaveLength(1);
    const wrong = classify(real, exceptions, { [node]: { version: "3.26.0" } });
    expect(wrong.accepted).toEqual([]);
    expect(wrong.blocking.map((a) => a.id)).toEqual(["GHSA-aaaa-aaaa-aaaa"]);
  });

  it("lists an exception whose advisory is only moderate as inactive, not stale", () => {
    const out = classify(report, { advisories: [{ id: "GHSA-cccc-cccc-cccc", packages: ["semver"] }] });
    expect(out.stale).toEqual([]);
    expect(out.inactive).toEqual(["GHSA-cccc-cccc-cccc"]);
    expect(out.accepted).toEqual([]);
  });

  it("accepts the real npm audit shape for the zod chain", () => {
    const nodes = ["node_modules/@coinbase/cdp-sdk/node_modules/zod", "node_modules/@reown/appkit-wallet/node_modules/zod"];
    const real = {
      vulnerabilities: {
        zod: {
          severity: "high",
          nodes,
          via: [
            {
              source: 1243066,
              name: "zod",
              dependency: "zod",
              title: "Zod memory exhaustion",
              url: "https://github.com/advisories/GHSA-mrhx-c7xc-m3w5",
              severity: "high",
              range: "<4.6.6",
            },
          ],
        },
        "@coinbase/cdp-sdk": { severity: "high", via: ["zod"], effects: ["zod"] },
        "@reown/appkit-wallet": { severity: "high", via: ["zod"], effects: ["zod"] },
      },
    };
    const exceptions = {
      advisories: [
        {
          id: "GHSA-mrhx-c7xc-m3w5",
          packages: ["zod"],
          versions: { zod: ["3.22.4", "3.25.76"] },
        },
      ],
    };
    const lock = {
      "node_modules/@coinbase/cdp-sdk/node_modules/zod": { version: "3.25.76" },
      "node_modules/@reown/appkit-wallet/node_modules/zod": { version: "3.22.4" },
    };
    expect(classify(real, exceptions, lock).accepted).toHaveLength(1);
    expect(classify(real, exceptions, { ...lock, ...{ "node_modules/@coinbase/cdp-sdk/node_modules/zod": { version: "3.26.0" } } }).blocking).toHaveLength(1);
  });

  it("keys advisory URLs on the id regardless of trailing path and handles non-GHSA URLs", () => {
    const trailing = { vulnerabilities: { zod: { via: [{ ...advisory("GHSA-aaaa-aaaa-aaaa", "high"), url: "https://github.com/advisories/GHSA-aaaa-aaaa-aaaa/" }] } } };
    const plain = { vulnerabilities: { zod: { via: [advisory("GHSA-aaaa-aaaa-aaaa", "high")] } } };
    expect(classify(trailing, { advisories: [] }).blocking[0].id).toBe(classify(plain, { advisories: [] }).blocking[0].id);
    const other = { vulnerabilities: { zod: { via: [{ ...advisory("x", "high"), url: "https://example.com/vulns/index.html" }] } } };
    expect(classify(other, { advisories: [] }).blocking[0].id).toBe("unidentified:1:t x");
  });

  it("merges unidentified advisories by source id regardless of via order", () => {
    const unidentified = {
      vulnerabilities: {
        a: { via: [{ source: 7, title: "moderate one", severity: "moderate" }, { source: 8, title: "high one", severity: "high" }] },
        b: { via: [{ source: 8, title: "high one", severity: "high" }] },
      },
    };
    const out = classify(unidentified, { advisories: [] });
    expect(out.blocking).toHaveLength(1);
    expect(out.blocking[0].packages).toEqual(["a", "b"]);
  });
});

describe("audit gate CLI exit codes", () => {
  const dirs: string[] = [];

  afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
  });

  function harness(fixture: string, exceptions: string, options: { exitCode?: number; stderr?: string } = {}) {
    const dir = mkdtempSync(path.join(tmpdir(), "audit-gate-test-"));
    dirs.push(dir);
    const bin = path.join(dir, "bin");
    mkdirSync(bin);
    const stub = path.join(dir, "fake-npm.cjs");
    writeFileSync(
      stub,
      'const fs = require("node:fs");fs.appendFileSync(process.env.NPM_AUDIT_MARKER, "called\\n");process.stdout.write(fs.readFileSync(process.env.NPM_AUDIT_FIXTURE, "utf8"));if (process.env.NPM_AUDIT_STDERR) process.stderr.write(process.env.NPM_AUDIT_STDERR);process.exitCode = Number(process.env.NPM_AUDIT_EXIT ?? "0");\n',
    );
    const npm = path.join(bin, "npm");
    writeFileSync(npm, `#!${process.execPath}\nrequire(${JSON.stringify(stub)});\n`);
    chmodSync(npm, 0o755);
    if (process.platform === "win32") {
      writeFileSync(path.join(bin, "npm.cmd"), `@"${process.execPath}" "${stub}" %*\r\n`);
    }
    const fixturePath = path.join(dir, "audit.json");
    writeFileSync(fixturePath, fixture);
    const exceptionsPath = path.join(dir, "exceptions.json");
    writeFileSync(exceptionsPath, exceptions);
    const markerPath = path.join(dir, "npm-called.txt");
    return {
      exceptionsPath,
      run: (args: string[]) => {
        const res = spawnSync(process.execPath, [path.join(scriptDir, "audit-gate.mjs"), ...args], {
          cwd: repoRoot,
          encoding: "utf8",
          env: {
            ...process.env,
            PATH: `${bin}${path.delimiter}${process.env.PATH ?? ""}`,
            NPM_AUDIT_FIXTURE: fixturePath,
            NPM_AUDIT_EXIT: String(options.exitCode ?? 0),
            NPM_AUDIT_STDERR: options.stderr ?? "",
            NPM_AUDIT_MARKER: markerPath,
          },
        });
        if (!existsSync(markerPath) && res.status !== 2) throw new Error("fake npm was not invoked (PATH shim failed)");
        return res;
      },
    };
  }

  const highReport = JSON.stringify({
    vulnerabilities: { zod: { severity: "high", via: [advisory("GHSA-aaaa-aaaa-aaaa", "high")] } },
  });

  it("exits 1 when a high advisory has no exception", () => {
    const { run, exceptionsPath } = harness(highReport, JSON.stringify({ recheckBy: "2099-01-01", advisories: [] }));
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("1 high/critical advisory");
  });

  it("exits 0 when the exception covers the advisory", () => {
    const { run, exceptionsPath } = harness(
      highReport,
      JSON.stringify({ recheckBy: "2099-01-01", advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"] }] }),
    );
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("excepted  GHSA-aaaa-aaaa-aaaa");
  });

  it("handles npm audit exiting 1 with valid JSON and stderr", () => {
    const { run, exceptionsPath } = harness(
      highReport,
      JSON.stringify({ recheckBy: "2099-01-01", advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"] }] }),
      { exitCode: 1, stderr: "npm warn deprecated\n" },
    );
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(0);
    expect(res.stderr).not.toContain("invalid JSON");
  });

  it("warns about a stale exception and still exits 0", () => {
    const { run, exceptionsPath } = harness("{\"vulnerabilities\":{}}", JSON.stringify({ recheckBy: "2099-01-01", advisories: [{ id: "GHSA-dddd-dddd-dddd", packages: ["zod"] }] }));
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("matches no advisory");
  });

  it("exits 2 for a missing --exceptions path", () => {
    const { run } = harness(highReport, JSON.stringify({ advisories: [] }));
    const res = run(["--exceptions"]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("--exceptions requires a path");
  });

  it("exits 2 when the exceptions file is not a JSON object", () => {
    const { run, exceptionsPath } = harness(highReport, "null");
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("must be a JSON object");
  });

  it("exits 2 when an exception entry omits packages", () => {
    const { run, exceptionsPath } = harness(highReport, JSON.stringify({ advisories: [{ id: "GHSA-aaaa-aaaa-aaaa" }] }));
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("non-empty packages array");
  });

  it("exits 2 on duplicate advisory ids", () => {
    const dup = JSON.stringify({
      recheckBy: "2099-01-01",
      advisories: [
        { id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"] },
        { id: "GHSA-aaaa-aaaa-aaaa", packages: ["ws"] },
      ],
    });
    const { run, exceptionsPath } = harness(highReport, dup);
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("duplicate advisory id");
  });

  it("uses --root for the default lockfile and requires its path", () => {
    const node = "node_modules/zod";
    const reportWithNodes = JSON.stringify({
      vulnerabilities: {
        zod: {
          severity: "high",
          nodes: [node],
          via: [{ ...advisory("GHSA-aaaa-aaaa-aaaa", "high"), name: "zod", dependency: "zod" }],
        },
      },
    });
    const { run, exceptionsPath } = harness(
      reportWithNodes,
      JSON.stringify({
        recheckBy: "2099-01-01",
        advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"], versions: { zod: ["3.25.76"] } }],
      }),
    );
    expect(run(["--exceptions", exceptionsPath, "--root"]).status).toBe(2);
    const root = path.join(path.dirname(exceptionsPath), "root");
    mkdirSync(root, { recursive: true });
    // The --root lockfile pins 3.25.76 (accepted); the repo lockfile has node_modules/zod at 4.6.7,
    // so ignoring --root would exit 1 instead of 0.
    writeFileSync(path.join(root, "package-lock.json"), JSON.stringify({ packages: { [node]: { version: "3.25.76" } } }));
    expect(run(["--exceptions", exceptionsPath, "--root", root]).status).toBe(0);
  });

  it("uses --lockfile for pinned-version checks", () => {
    const node = "node_modules/zod";
    const reportWithNodes = JSON.stringify({
      vulnerabilities: { zod: { severity: "high", nodes: [node], via: [advisory("GHSA-aaaa-aaaa-aaaa", "high")] } },
    });
    const { run, exceptionsPath } = harness(
      reportWithNodes,
      JSON.stringify({ recheckBy: "2099-01-01", advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"], versions: { zod: ["3.25.76"] } }] }),
    );
    const lockPath = path.join(path.dirname(exceptionsPath), "lock.json");
    writeFileSync(lockPath, JSON.stringify({ packages: { [node]: { version: "3.25.76" } } }));
    expect(run(["--exceptions", exceptionsPath, "--lockfile", lockPath]).status).toBe(0);
    writeFileSync(lockPath, JSON.stringify({ packages: { [node]: { version: "3.26.0" } } }));
    expect(run(["--exceptions", exceptionsPath, "--lockfile", lockPath]).status).toBe(1);
  });

  it("exits 2 when npm audit prints no valid JSON", () => {
    const { run, exceptionsPath } = harness("not json", JSON.stringify({ recheckBy: "2099-01-01", advisories: [] }));
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("invalid JSON");
  });

  it("exits 2 when advisories is not an array", () => {
    const { run, exceptionsPath } = harness(highReport, JSON.stringify({ advisories: "nope" }));
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("advisories must be an array");
  });

  it("blocks an exception whose versions object is empty", () => {
    const { run, exceptionsPath } = harness(
      highReport,
      JSON.stringify({ recheckBy: "2099-01-01", advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"], versions: {} }] }),
    );
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("versions do not match the exception's pinned allowlist");
  });

  it("exits 2 when recheckBy is earlier than reviewedOn", () => {
    const { run, exceptionsPath } = harness(
      highReport,
      JSON.stringify({ reviewedOn: "2099-01-02", recheckBy: "2099-01-01", advisories: [] }),
    );
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("recheckBy must not be earlier than reviewedOn");
  });

  it("treats the recheckBy date itself as valid and the previous day as expired", () => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    const valid = harness("{\"vulnerabilities\":{}}", JSON.stringify({ recheckBy: today, advisories: [] }));
    expect(valid.run(["--exceptions", valid.exceptionsPath]).status).toBe(0);
    const expired = harness("{\"vulnerabilities\":{}}", JSON.stringify({ recheckBy: yesterday, advisories: [] }));
    expect(expired.run(["--exceptions", expired.exceptionsPath]).status).toBe(1);
  });

  it("exits 2 when recheckBy is an impossible date", () => {
    const { run, exceptionsPath } = harness(
      highReport,
      JSON.stringify({ recheckBy: "2027-13-45", advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"] }] }),
    );
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("recheckBy must be a YYYY-MM-DD date");
  });

  it("exits 2 when recheckBy is missing", () => {
    const { run, exceptionsPath } = harness(highReport, JSON.stringify({ advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"] }] }));
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("recheckBy must be a YYYY-MM-DD date");
  });

  it("exits 2 when the lockfile has no packages map", () => {
    const { run, exceptionsPath } = harness(
      highReport,
      JSON.stringify({ recheckBy: "2099-01-01", advisories: [{ id: "GHSA-aaaa-aaaa-aaaa", packages: ["zod"] }] }),
    );
    const lockPath = path.join(path.dirname(exceptionsPath), "lock-v1.json");
    writeFileSync(lockPath, JSON.stringify({ lockfileVersion: 1, dependencies: {} }));
    const res = run(["--exceptions", exceptionsPath, "--lockfile", lockPath]);
    expect(res.status).toBe(2);
    expect(res.stderr).toContain("no packages map");
  });

  it("exits 1 when the exception record is past its recheck date", () => {
    const { run, exceptionsPath } = harness(
      "{\"vulnerabilities\":{}}",
      JSON.stringify({ recheckBy: "2000-01-01", advisories: [] }),
    );
    const res = run(["--exceptions", exceptionsPath]);
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("audit exceptions expired on 2000-01-01");
  });
});
