import { defineConfig } from "@playwright/test";
import { e2eEnv, FAKE_PORT, WEB_PORT } from "./e2e/support/env.mjs";

const FAKE_URL = `http://127.0.0.1:${FAKE_PORT}`;
// The cold build dominates start-up; a loaded machine can need more than the default 10 minutes.
const SERVER_TIMEOUT = Number(process.env.E2E_SERVER_TIMEOUT_MS ?? 600_000);

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "test-results/e2e",
  use: {
    baseURL: `http://127.0.0.1:${WEB_PORT}`,
    // SwiftShader gives headless Chrome a software WebGL context, so the
    // three.js stage actually boots instead of dropping to the CSS fallback.
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] },
    viewport: { width: 1440, height: 900 },
  },
  // The app talks to a fake Supabase, never the project .env.local names. e2eEnv() is the whole environment for both
  // servers: it carries no operator shell variable, and NEXT_PUBLIC_* values (inlined at build time) point at the
  // fake and at this site's own origin. AUTH_SETTINGS_REVALIDATE_SECONDS=0 lets a test change the settings the server reads.
  // webServer.env replaces the inherited environment, so each command gets e2eEnv() and nothing else.
  webServer: [
    {
      command: "node e2e/support/fake-supabase.mjs",
      url: `${FAKE_URL}/health`,
      timeout: 30_000,
      reuseExistingServer: false,
      env: e2eEnv(),
    },
    {
      command: "npm run build:e2e && node node_modules/next/dist/bin/next start",
      url: `http://127.0.0.1:${WEB_PORT}/news`,
      timeout: SERVER_TIMEOUT,
      reuseExistingServer: false,
      env: e2eEnv(),
    },
  ],
});
