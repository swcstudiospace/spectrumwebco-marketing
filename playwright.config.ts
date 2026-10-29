import { defineConfig } from "@playwright/test";

const WEB_PORT = Number(process.env.E2E_PORT ?? 3468);
// FAKE_SUPABASE_PORT is accepted as an alias of E2E_FAKE_SUPABASE_PORT.
const FAKE_PORT = Number(process.env.E2E_FAKE_SUPABASE_PORT ?? process.env.FAKE_SUPABASE_PORT ?? 3481);
const FAKE_URL = `http://127.0.0.1:${FAKE_PORT}`;
// The cold build dominates start-up; a loaded machine can need more than the default 10 minutes.
const SERVER_TIMEOUT = Number(process.env.E2E_SERVER_TIMEOUT_MS ?? 600_000);
// Not a credential: the fake never checks it, the app only needs a non-empty value.
const DUMMY_KEY = "sb_publishable_e2e_dummy_key";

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
  // The app talks to a fake Supabase, never the project .env.local names: shell variables beat .env.local, and
  // NEXT_PUBLIC_* are inlined at build time, so build:e2e (which inherits FAKE_PORT below) and the start command
  // both carry the fake URL. AUTH_SETTINGS_REVALIDATE_SECONDS=0 lets a test change the settings the server reads.
  webServer: [
    {
      command: "node e2e/support/fake-supabase.mjs",
      url: `${FAKE_URL}/health`,
      timeout: 30_000,
      reuseExistingServer: false,
      // webServer.env replaces the inherited environment, so spread it first.
      env: { ...process.env, E2E_FAKE_SUPABASE_PORT: String(FAKE_PORT) },
    },
    {
      command: `E2E_FAKE_SUPABASE_PORT=${FAKE_PORT} npm run build:e2e && PORT=${WEB_PORT} AUTH_SETTINGS_REVALIDATE_SECONDS=0 NEXT_PUBLIC_SUPABASE_URL=${FAKE_URL} NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${DUMMY_KEY} NEWS_CONTENT_DIR=e2e/fixtures/news node node_modules/next/dist/bin/next start`,
      url: `http://127.0.0.1:${WEB_PORT}/news`,
      timeout: SERVER_TIMEOUT,
      reuseExistingServer: false,
    },
  ],
});
