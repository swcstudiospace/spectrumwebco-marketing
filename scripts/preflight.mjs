// Pre-provisioning gate: both offline dry runs with the prompt budget check,
// then lint, the Convex backend typecheck, tests and the keyless build. Stops at the first failure.
// Never calls a provider: every child gets the stripped env, the dry runs use
// --skip-documents without any Tavus key, and the build runs without the
// Convex deploy key so it cannot deploy. Never run from vitest: the gate
// runs npm test itself.
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Run the same dependency-free policy before loading tsx or preparing any child work.
const runtime = spawnSync(process.execPath, [fileURLToPath(new URL("./build.mjs", import.meta.url)), "--check-runtime"], { stdio: "inherit" });
if (runtime.error) console.error(`Runtime check failed: ${runtime.error.message}`);
if (runtime.error || runtime.status !== 0) process.exit(runtime.status ?? 1);

const { tsImport } = await import("tsx/esm/api");

const { PROMPT_TOKEN_LIMIT, VOICE_PROMPT_TOKEN_LIMIT, offlineEnv, dryRunArgs, promptTokens, voiceDryRunArgs } = await tsImport("../lib/preflight.ts", import.meta.url);

const env = offlineEnv(process.env);
// Write-only build toggle, never operator config: Next telemetry phones home
// unless disabled, so the gate opts its children out. Bracket form because the
// env-name guard documents dot-read names.
env["NEXT_TELEMETRY_DISABLED"] = "1";
// Children resolve node and npm from PATH, so the runtime that passed the check goes first.
const pathKey = Object.keys(env).find((key) => key.toUpperCase() === "PATH") ?? "PATH";
env[pathKey] = [path.dirname(process.execPath), env[pathKey]].filter(Boolean).join(path.delimiter);

const fail = (step, code) => {
  console.error(`FAIL ${step} (exit ${code})`);
  process.exit(1);
};

for (const outbound of [false, true]) {
  const step = `dry-run ${outbound ? "voice" : "meet"}`;
  const run = spawnSync("node", dryRunArgs(outbound), {
    env,
    encoding: "utf8",
    timeout: 120_000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (run.error) fail(`${step} (${run.error.message})`, 1);
  if (run.status !== 0) fail(step, run.status ?? 1);
  const tokens = promptTokens(run.stdout);
  if (tokens === null || tokens >= PROMPT_TOKEN_LIMIT) fail(`${step} budget (${tokens ?? "no budget line"})`, 1);
  console.log(`ok ${step}: about ${tokens} tokens`);
}

{
  const step = "dry-run phone";
  const run = spawnSync("node", voiceDryRunArgs(), { env, encoding: "utf8", timeout: 120_000, maxBuffer: 16 * 1024 * 1024 });
  if (run.error) fail(`${step} (${run.error.message})`, 1);
  if (run.status !== 0) fail(step, run.status ?? 1);
  const tokens = promptTokens(run.stdout);
  if (tokens === null || tokens >= VOICE_PROMPT_TOKEN_LIMIT) fail(`${step} budget (${tokens ?? "no budget line"})`, 1);
  console.log(`ok ${step}: about ${tokens} tokens`);
}

for (const [step, args] of [["lint", ["run", "lint"]], ["lint:eslint", ["run", "lint:eslint"]], ["typecheck", ["run", "typecheck"]], ["typecheck:convex", ["run", "typecheck:convex"]], ["test", ["test"]], ["build", ["run", "build"]]]) {
  const code = spawnSync("npm", args, { env, stdio: "inherit", shell: process.platform === "win32" }).status ?? 1;
  if (code !== 0) fail(step, code);
  console.log(`ok ${step}`);
}

let commit;
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { env, encoding: "utf8" }).trim();
} catch {
  fail("gated-commit", 1);
}
console.log(`gated commit ${commit}`);
let dirty = "";
try {
  dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { env, encoding: "utf8" }).trim();
} catch {
  fail("dirty-tree", 1);
}
if (dirty) console.log("note: tracked files are modified");
