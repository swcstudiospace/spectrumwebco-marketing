import { spawn, spawnSync } from "node:child_process";

const shell = process.platform === "win32";

// Check the running executable, not userland Undici or advisory engines metadata.
// Node 24.22.1 is the official security baseline available in the Omega cache.
const parseVersion = (version) => {
  if (typeof version !== "string" || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) return null;
  const parts = version.split(".").map(Number);
  return parts.every(Number.isSafeInteger) ? parts : null;
};

const atLeast = (version, minimum) => {
  if (!version) return false;
  for (let i = 0; i < minimum.length; i++) {
    if (version[i] !== minimum[i]) return version[i] > minimum[i];
  }
  return true;
};

const checkRuntime = () => {
  const node = parseVersion(process.versions.node);
  const undici = parseVersion(process.versions.undici);
  const observed = `Node ${process.versions.node ?? "unknown"}, bundled Undici ${process.versions.undici ?? "unknown"}`;
  if (node?.[0] !== 24 || !atLeast(node, [24, 22, 1]) || !atLeast(undici, [7, 30, 1])) {
    console.error(`Runtime rejected: ${observed}; require Node ^24.22.1 and bundled Undici >=7.30.1 (stable versions).`);
    return false;
  }
  console.log(`Runtime accepted: ${observed}`);
  return true;
};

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

// Phrases that show `next build` has started inside `convex deploy --cmd`.
const NEXT_STARTED = [/Running 'next build'/, /Creating an optimized production build/];
// Enough trailing text to catch a phrase split across two chunks.
const CARRY = 128;

// Streams the child's output as it arrives (live build logs, nothing lost on
// cancel) and keeps only what the fallback decision needs: whether Next
// started. Each write is chained so the final flush in exit() covers it.
const runStreamed = (cmd, args, env = process.env) =>
  new Promise((resolve) => {
    let nextStarted = false;
    let carry = "";
    const pending = [];
    const watch = (text) => {
      if (nextStarted) return;
      const window = carry + text;
      if (NEXT_STARTED.some((phrase) => phrase.test(window))) nextStarted = true;
      carry = window.slice(-CARRY);
    };
    const child = spawn(cmd, args, { shell, env, stdio: ["inherit", "pipe", "pipe"] });
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      watch(chunk);
      pending.push(writeFully(process.stdout, chunk));
    });
    child.stderr.on("data", (chunk) => {
      watch(chunk);
      pending.push(writeFully(process.stderr, chunk));
    });
    let spawnError = null;
    child.on("error", (error) => {
      spawnError = error;
    });
    child.on("close", async (status) => {
      if (spawnError) pending.push(writeFully(process.stderr, `${spawnError.message}\n`));
      await Promise.all(pending);
      resolve({ code: spawnError ? 1 : (status ?? 1), nextStarted });
    });
  });

const runInherit = (cmd, args, env = process.env) =>
  spawnSync(cmd, args, { stdio: "inherit", shell, env }).status ?? 1;

// Next.js does not replace an env var that is already set, and both Convex
// readers treat a blank URL as unconfigured. Blank values stop a saved
// preview URL (for example an old meetings backend) from being baked into
// this offline build. Blanking CONVEX_URL only reaches the build, though: a
// deployed function still reads Vercel's runtime CONVEX_URL. So the build
// also sets NEXT_PUBLIC_CONVEX_OFFLINE, which Next inlines into the server
// bundle, and lib/convex/server.ts refuses every Convex call when it is "1".
// The child is a fresh copy; the parent env is unchanged.
const offlinePreviewEnv = (base) => ({
  ...base,
  NEXT_PUBLIC_CONVEX_URL: "",
  CONVEX_URL: "",
  NEXT_PUBLIC_CONVEX_OFFLINE: "1",
});

const main = async () => {
  if (!checkRuntime()) return await exit(1);
  // Dependency-free CI check: exit before reading deployment configuration or spawning work.
  if (process.argv.includes("--check-runtime")) return await exit(0);

  const key = process.env.CONVEX_DEPLOY_KEY ?? "";
  if (!key) {
    console.warn("CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed.");
    return await exit(runInherit("npx", ["next", "build"]));
  }

  const deploy = await runStreamed("npx", [
    "convex",
    "deploy",
    "--cmd",
    "next build",
    "--cmd-url-env-var-name",
    "NEXT_PUBLIC_CONVEX_URL",
  ]);
  if (deploy.code === 0) return await exit(0);

  // A preview claim fails in a few seconds, before `next build` starts, and that
  // was aborting Vercel previews. Production keys still fail closed. If Next
  // already ran and failed, keep that failure.
  if (!key.startsWith("preview:") || deploy.nextStarted) return await exit(deploy.code);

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
