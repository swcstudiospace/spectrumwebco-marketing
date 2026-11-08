// Builds the app for the e2e suite under e2eEnv(), so no operator shell variable is inlined into the build.
// `npm run build:e2e` runs this file; playwright.config.ts runs it before `next start`.
import { spawnSync } from "node:child_process";
import { e2eEnv } from "./env.mjs";

const result = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], { stdio: "inherit", env: e2eEnv() });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
