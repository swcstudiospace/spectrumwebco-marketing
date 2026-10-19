import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  outputDir: "test-results/e2e",
  use: {
    baseURL: "http://127.0.0.1:3468",
    // SwiftShader gives headless Chrome a software WebGL context, so the
    // three.js stage actually boots instead of dropping to the CSS fallback.
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] },
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: "npm run build:e2e && PORT=3468 NEWS_CONTENT_DIR=e2e/fixtures/news node node_modules/next/dist/bin/next start",
    url: "http://127.0.0.1:3468/news",
    timeout: 600_000,
    reuseExistingServer: false,
  },
});
