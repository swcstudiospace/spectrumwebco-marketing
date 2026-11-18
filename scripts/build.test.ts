import { type ChildProcess, spawn } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dirs: string[] = [];
// Each gate loop is a subshell of the wrapper bash. Killing only the wrapper orphans those loops, so the whole group is killed.
const children: ChildProcess[] = [];

afterEach(() => {
  for (const child of children.splice(0)) {
    if (child.pid === undefined) continue;
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      // The group already exited, which is the normal path.
    }
  }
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
  case "\${STUB_CONVEX_LOG:-}" in
    next-started)
      printf '%s\\n' "Running 'next build'"
      printf '%s\\n' "Creating an optimized production build"
      ;;
    running-only) printf '%s\\n' "Running 'next build'" ;;
    optimizing-only) printf '%s\\n' "Creating an optimized production build" ;;
  esac
  node "$STUB_DIR/emit-log.mjs"
  exit 1
fi
{
  printf 'NEXT_PUBLIC_CONVEX_URL=%s\\n' "\${NEXT_PUBLIC_CONVEX_URL-__unset__}"
  printf 'CONVEX_URL=%s\\n' "\${CONVEX_URL-__unset__}"
  printf 'NEXT_PUBLIC_CONVEX_OFFLINE=%s\\n' "\${NEXT_PUBLIC_CONVEX_OFFLINE-__unset__}"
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
  delete env.NEXT_PUBLIC_CONVEX_OFFLINE;
  env.PATH = `${bin}${path.delimiter}${process.env.PATH ?? ""}`;
  env.BUILD_PROBE = probe;
  env.STUB_DIR = bin;
  env.NEXT_PUBLIC_CONVEX_URL = "https://saved-preview.convex.cloud";
  env.CONVEX_URL = "https://saved-server.convex.cloud";
  for (const [name, value] of Object.entries(extra)) {
    if (value === undefined) delete env[name];
    else env[name] = value;
  }

  // With pause, the build's stdout and stderr go to real OS pipes whose
  // readers wait for a release file. The kernel buffer fills, so the script
  // feels genuine backpressure however it writes (one block or streamed
  // chunks). Pausing a Node stream in this process is not enough: a child
  // that writes in chunks can still drain into it. The script's own exit
  // status goes to a probe file, since bash exits before the readers finish.
  // Bounded at 60 s so a run that never releases cannot leave the loops spinning.
  const gate = `i=0; while [ ! -e "$BUILD_PROBE/release" ] && [ "$i" -lt 3000 ]; do sleep 0.02; i=$((i+1)); done`;
  const script = pause
    ? `node scripts/build.mjs > >(${gate}; cat) 2> >(${gate}; cat >&2); echo $? > "$BUILD_PROBE/exit"`
    : `node scripts/build.mjs; echo $? > "$BUILD_PROBE/exit"`;
  // detached gives the wrapper its own process group, so afterEach can stop its gate loops along with it.
  const child = spawn("bash", ["-c", script], {
    cwd: root,
    env,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  children.push(child);
  const out: Buffer[] = [];
  const err: Buffer[] = [];
  child.stdout?.on("data", (chunk: Buffer) => out.push(chunk));
  child.stderr?.on("data", (chunk: Buffer) => err.push(chunk));

  const exitPath = path.join(probe, "exit");
  const closedPromise = new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("build script hung")), 15000);
    child.on("close", () => {
      clearTimeout(timer);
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
    blockedWhilePaused = !existsSync(exitPath);
    writeFileSync(path.join(probe, "release"), "");
  }
  await closedPromise;
  await waitFor(exitPath);
  const code = Number(readFileSync(exitPath, "utf8").trim());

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
      expect(result.nextEnv).toBe("NEXT_PUBLIC_CONVEX_URL=\nCONVEX_URL=\nNEXT_PUBLIC_CONVEX_OFFLINE=1\n");
      expect(result.stderr).toContain("without a saved Convex backend URL");
    },
    30000,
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
    30000,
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
    30000,
  );

  for (const phrase of ["running-only", "optimizing-only"]) {
    it.skipIf(process.platform === "win32")(
      `keeps a next build failure signalled by ${phrase} alone`,
      async () => {
        const result = await runBuild(
          { CONVEX_DEPLOY_KEY: "preview:project|test-key", STUB_CONVEX_LOG: phrase },
          false,
        );
        expect(result.code).toBe(1);
        expect(result.invocations.trim()).toBe(
          "convex deploy --cmd next build --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL",
        );
        expect(result.nextEnv).toBeNull();
        expect(result.stderr).not.toContain("without a saved Convex backend URL");
      },
      30000,
    );
  }

  it.skipIf(process.platform === "win32")(
    "keeps a saved Convex URL when no deploy key is set",
    async () => {
      const result = await runBuild({ CONVEX_DEPLOY_KEY: undefined }, false);
      expect(result.code).toBe(0);
      expect(result.invocations.trim()).toBe("next build");
      expect(result.nextEnv).toBe(
        "NEXT_PUBLIC_CONVEX_URL=https://saved-preview.convex.cloud\nCONVEX_URL=https://saved-server.convex.cloud\nNEXT_PUBLIC_CONVEX_OFFLINE=__unset__\n",
      );
      expect(result.stderr).toContain("CONVEX_DEPLOY_KEY not set");
    },
    30000,
  );
});
