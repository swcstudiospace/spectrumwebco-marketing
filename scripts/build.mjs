import { spawnSync } from "node:child_process";

const run = (cmd, args) => spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" }).status ?? 1;

const deploy = Boolean(process.env.CONVEX_DEPLOY_KEY);
if (!deploy) console.warn("CONVEX_DEPLOY_KEY not set: building Next.js only, Convex functions are not deployed.");

process.exit(deploy ? run("npx", ["convex", "deploy", "--cmd", "next build", "--cmd-url-env-var-name", "NEXT_PUBLIC_CONVEX_URL"]) : run("npx", ["next", "build"]));
