import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dirs: string[] = [];

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function writeStub(dir: string) {
  writeFileSync(
    path.join(dir, "emit-log.mjs"),
    [
      'process.stdout.write("B".repeat(256 * 1024) + "FINAL_STDOUT_MARKER\\n");',
      'process.stderr.write("A".repeat(256 * 1024) + "FINAL_ERROR_MARKER\\n");',
      "",
    ].join("\n"),
  );
  const npx = path.join(dir, "npx");
  writeFileSync(
    npx,
    `#!/bin/sh
set -eu
printf '%s\\n' "$*" >> "$BUILD_PROBE/invocations"
if [ "\${1:-}" = "convex" ]; then
  : > "$BUILD_PROBE/convex-started"
  if [ "\${STUB_CONVEX_LOG:-}" = "next-started" ]; then
    printf '%s\\n' "Running 'next build'"
    printf '%s\\n' "Creating an optimized production build"
  fi
  node "$STUB_DIR/emit-log.mjs"
  exit 1
fi
{
  printf 'NEXT_PUBLIC_CONVEX_URL=%s\\n' "\${NEXT_PUBLIC_CONVEX_URL-__unset__}"
  printf 'CONVEX_URL=%s\\n' "\${CONVEX_URL-__unset__}"
} > "$BUILD_PROBE/next-env"
exit 0
`,
  );
  chmodSync(npx, 0o755);
}

async function waitFor(file: string) {
  const start = Date.now();
  while (!existsSync(file)) {
    if (Date.now() - start > 5000) throw new Error(`timed out waiting for ${file}`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

type BuildResult = {
  code: number | null;
  stdout: string;
  stderr: string;
  blockedWhilePaused: boolean;
  invocations: string;
  nextEnv: string | null;
};

async function runBuild(extra: Record<string, string | undefined>, pause: boolean): Promise<BuildResult> {
  const probe = mkdtempSync(path.join(tmpdir(), "build-probe-"));
  const bin = mkdtempSync(path.join(tmpdir(), "build-bin-"));
  dirs.push(probe, bin);
  writeStub(bin);

  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.CONVEX_DEPLOY_KEY;
  delete env.STUB_CONVEX_LOG;
  env.PATH = `${bin}${path.delimiter}${process.env.PATH ?? ""}`;
  env.BUILD_PROBE = probe;
  env.STUB_DIR = bin;
  env.NEXT_PUBLIC_CONVEX_URL = "https://saved-preview.convex.cloud";
  env.CONVEX_URL = "https://saved-server.convex.cloud";
  for (const [name, value] of Object.entries(extra)) {
    if (value === undefined) delete env[name];
    else env[name] = value;
  }

  const child = spawn(process.execPath, ["scripts/build.mjs"], {
    cwd: root,
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const out: Buffer[] = [];
  const err: Buffer[] = [];
  child.stdout?.on("data", (chunk: Buffer) => out.push(chunk));
  child.stderr?.on("data", (chunk: Buffer) => err.push(chunk));
  // Pause after the listener. A listener added after pause() can resume the
  // pipe, and then a process.exit in the child can drop the log tail before
  // this test observes it.
  if (pause) {
    child.stdout?.pause();
    child.stderr?.pause();
  }

  let code: number | null = null;
  let closed = false;
  const closedPromise = new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("build script hung")), 15000);
    child.on("close", (status) => {
      clearTimeout(timer);
      closed = true;
      code = status;
      resolve();
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });

  let blockedWhilePaused = false;
  if (pause) {
    await waitFor(path.join(probe, "convex-started"));
    await new Promise((resolve) => setTimeout(resolve, 300));
    blockedWhilePaused = !closed;
    child.stdout?.resume();
    child.stderr?.resume();
  }
  await closedPromise;

  const nextEnvPath = path.join(probe, "next-env");
  return {
    code,
    stdout: Buffer.concat(out).toString("utf8"),
    stderr: Buffer.concat(err).toString("utf8"),
    blockedWhilePaused,
    invocations: readFileSync(path.join(probe, "invocations"), "utf8"),
    nextEnv: existsSync(nextEnvPath) ? readFileSync(nextEnvPath, "utf8") : null,
  };
}

function expectFullLog(result: BuildResult) {
  expect(result.blockedWhilePaused).toBe(true);
  expect(result.stdout.length).toBeGreaterThanOrEqual(256 * 1024);
  expect(result.stdout).toContain("FINAL_STDOUT_MARKER");
  expect(result.stderr.length).toBeGreaterThanOrEqual(256 * 1024);
  expect(result.stderr).toContain("FINAL_ERROR_MARKER");
}

describe("scripts/build.mjs", () => {
  it.skipIf(process.platform === "win32")(
    "clears saved Convex URLs when a preview claim fails before next build",
    async () => {
      const result = await runBuild({ CONVEX_DEPLOY_KEY: "preview:project|test-key" }, true);
      expect(result.code).toBe(0);
      expectFullLog(result);
      expect(result.invocations.trim().split("\n")).toEqual([
        "convex deploy --cmd next build --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL",
        "next build",
      ]);
      expect(result.nextEnv).toBe("NEXT_PUBLIC_CONVEX_URL=\nCONVEX_URL=\n");
      expect(result.stderr).toContain("without a saved Convex backend URL");
    },
    15000,
  );

  it.skipIf(process.platform === "win32")(
    "fails closed for a production deploy key",
    async () => {
      const result = await runBuild({ CONVEX_DEPLOY_KEY: "prod:loyal-scorpion-703|test-key" }, true);
      expect(result.code).toBe(1);
      expectFullLog(result);
      expect(result.invocations.trim()).toBe(
        "convex deploy --cmd next build --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL",
      );
      expect(result.nextEnv).toBeNull();
      expect(result.stderr).not.toContain("without a saved Convex backend URL");
    },
    15000,
  );

  it.skipIf(process.platform === "win32")(
    "keeps a next build failure that already started",
    async () => {
      const result = await runBuild(
        { CONVEX_DEPLOY_KEY: "preview:project|test-key", STUB_CONVEX_LOG: "next-started" },
        true,
      );
      expect(result.code).toBe(1);
      expectFullLog(result);
      expect(result.invocations.trim()).toBe(
        "convex deploy --cmd next build --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL",
      );
      expect(result.nextEnv).toBeNull();
    },
    15000,
  );

  it.skipIf(process.platform === "win32")(
    "keeps a saved Convex URL when no deploy key is set",
    async () => {
      const result = await runBuild({ CONVEX_DEPLOY_KEY: undefined }, false);
      expect(result.code).toBe(0);
      expect(result.invocations.trim()).toBe("next build");
      expect(result.nextEnv).toBe(
        "NEXT_PUBLIC_CONVEX_URL=https://saved-preview.convex.cloud\nCONVEX_URL=https://saved-server.convex.cloud\n",
      );
      expect(result.stderr).toContain("CONVEX_DEPLOY_KEY not set");
    },
    15000,
  );
});
