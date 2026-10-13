// Pre-provisioning gate: both offline dry runs with the prompt budget check,
// then lint, tests and the keyless build. Stops at the first failure.
// Never calls a provider: every child gets the stripped env, the dry runs use
// --skip-documents without any Tavus key, and the build runs without the
// Convex deploy key so it cannot deploy. Never run from vitest: the gate
// runs npm test itself.
import { execFileSync, spawnSync } from "node:child_process";
import { tsImport } from "tsx/esm/api";

const { PROMPT_TOKEN_LIMIT, offlineEnv, dryRunArgs, promptTokens } = await tsImport("../lib/preflight.ts", import.meta.url);

const env = offlineEnv(process.env);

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

for (const [step, args] of [["lint", ["run", "lint"]], ["test", ["test"]], ["build", ["run", "build"]]]) {
  const code = spawnSync("npm", args, { env, stdio: "inherit", shell: process.platform === "win32" }).status ?? 1;
  if (code !== 0) fail(step, code);
  console.log(`ok ${step}`);
}

const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { env, encoding: "utf8" }).trim();
console.log(`gated commit ${commit}`);
if (execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { env, encoding: "utf8" }).trim()) {
  console.log("note: tracked files are modified");
}
