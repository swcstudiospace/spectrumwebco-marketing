import { spawnSync } from "node:child_process";

const shell = process.platform === "win32";

// Piped stdout/stderr accept writes into a buffer and finish them later.
// process.exit ends the process before that buffer is flushed, which drops
// the tail of a build log. The callback runs once this chunk, and anything
// already queued ahead of it, has been handed off.
const whenFlushed = (stream, chunk) =>
  new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      stream.removeListener("error", finish);
      resolve();
    };
    stream.on("error", finish);
    stream.write(chunk, finish);
  });

const writeFully = (stream, chunk) => (chunk ? whenFlushed(stream, chunk) : Promise.resolve());

const exit = async (code) => {
  await Promise.all([whenFlushed(process.stdout, ""), whenFlushed(process.stderr, "")]);
  process.exit(code);
};

const runCaptured = (cmd, args, env = process.env) => {
  const result = spawnSync(cmd, args, {
    encoding: "utf8",
    shell,
    env,
    stdio: ["inherit", "pipe", "pipe"],
    maxBuffer: 32 * 1024 * 1024,
  });
  const stdout = result.stdout ?? "";
  const stderr = `${result.stderr ?? ""}${result.error ? `${result.error.message}\n` : ""}`;
  return { code: result.status ?? 1, stdout, stderr };
};

const emit = async (captured) => {
  await Promise.all([writeFully(process.stdout, captured.stdout), writeFully(process.stderr, captured.stderr)]);
  return { code: captured.code, log: `${captured.stdout}\n${captured.stderr}` };
};

const runInherit = (cmd, args, env = process.env) =>
  spawnSync(cmd, args, { stdio: "inherit", shell, env }).status ?? 1;

// Next.js does not replace an env var that is already set, and both Convex
// readers treat a blank URL as unconfigured. Blank values stop a saved
// preview URL (for example an old meetings backend) from being baked into
// this offline build. The child is a fresh copy; the parent env is unchanged.
const offlinePreviewEnv = (base) => ({
  ...base,
  NEXT_PUBLIC_CONVEX_URL: "",
  CONVEX_URL: "",
});

const main = async () => {
  const key = process.env.CONVEX_DEPLOY_KEY ?? "";
  if (!key) {
    console.warn("CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed.");
    return await exit(runInherit("npx", ["next", "build"]));
  }

  const deploy = await emit(
    runCaptured("npx", ["convex", "deploy", "--cmd", "next build", "--cmd-url-env-var-name", "NEXT_PUBLIC_CONVEX_URL"]),
  );
  if (deploy.code === 0) return await exit(0);

  // A preview claim fails in a few seconds, before `next build` starts, and that
  // was aborting Vercel previews. Production keys still fail closed. If Next
  // already ran and failed, keep that failure.
  const nextStarted = /Running 'next build'|Creating an optimized production build/.test(deploy.log);
  if (!key.startsWith("preview:") || nextStarted) return await exit(deploy.code);

  console.warn(
    "Convex preview deploy failed before the Next.js build. Building Next.js without deploying Convex functions and without a saved Convex backend URL.",
  );
  return await exit(runInherit("npx", ["next", "build"], offlinePreviewEnv(process.env)));
};

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  await exit(1);
}
