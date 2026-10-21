import { spawnSync } from "node:child_process";

const run = (cmd, args) => {
  const result = spawnSync(cmd, args, {
    encoding: "utf8",
    shell: process.platform === "win32",
    stdio: ["inherit", "pipe", "pipe"],
    maxBuffer: 32 * 1024 * 1024,
  });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(result.error.message);
  return { code: result.status ?? 1, log: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
};

const key = process.env.CONVEX_DEPLOY_KEY ?? "";
if (!key) {
  console.warn("CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed.");
  process.exit(run("npx", ["next", "build"]).code);
}

const deploy = run("npx", ["convex", "deploy", "--cmd", "next build", "--cmd-url-env-var-name", "NEXT_PUBLIC_CONVEX_URL"]);
if (deploy.code === 0) process.exit(0);

// A preview claim fails in a few seconds, before `next build` starts, and that
// was aborting Vercel previews. Production keys still fail closed. If Next
// already ran and failed, keep that failure.
const nextStarted = /Running 'next build'|Creating an optimized production build/.test(deploy.log);
if (!key.startsWith("preview:") || nextStarted) process.exit(deploy.code);

console.warn("Convex preview deploy failed before the Next.js build. Building Next.js without deploying Convex functions.");
process.exit(run("npx", ["next", "build"]).code);
