// The one source of the e2e ports and of the environment the e2e app, its build and the fake Supabase run under.
// playwright.config.ts, e2e/support/login.ts, e2e/support/fake-supabase.mjs and e2e/support/build.mjs import it.
//
// Operator shell variables (CONVEX_URL, Tavus and xAI keys, site secrets and the like) never reach the e2e build or
// servers: e2eEnv keeps only the allow-listed process variables and sets every value the suite needs.

export const WEB_PORT = Number(process.env.E2E_PORT ?? 3468);
// FAKE_SUPABASE_PORT is accepted as an alias of E2E_FAKE_SUPABASE_PORT.
export const FAKE_PORT = Number(process.env.E2E_FAKE_SUPABASE_PORT ?? process.env.FAKE_SUPABASE_PORT ?? 3481);

// Not a credential: the fake never checks it, the app only needs a non-empty value.
const DUMMY_KEY = "sb_publishable_e2e_dummy_key";

const INHERITED = ["PATH", "HOME", "USER", "LANG", "LC_ALL", "TZ", "TMPDIR", "TERM", "CI", "NEXT_BUILD_CPUS"];

export function e2eEnv(base = process.env) {
  const env = {};
  for (const name of INHERITED) {
    if (base[name] !== undefined) env[name] = base[name];
  }
  return {
    ...env,
    PORT: String(WEB_PORT),
    E2E_FAKE_SUPABASE_PORT: String(FAKE_PORT),
    NEXT_TELEMETRY_DISABLED: "1",
    // lib/http.ts origin() uses this as the canonical origin in production, so redirects stay on the test server.
    NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${WEB_PORT}`,
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${FAKE_PORT}`,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: DUMMY_KEY,
    NEXT_PUBLIC_REOWN_PROJECT_ID: "0123456789abcdef0123456789abcdef",
    // Blank, not unset: an empty value stops .env.local from supplying the live Convex deployment, and the
    // offline flag refuses every Convex call, as the offline build does (scripts/build.mjs).
    NEXT_PUBLIC_CONVEX_URL: "",
    CONVEX_URL: "",
    NEXT_PUBLIC_CONVEX_OFFLINE: "1",
    AUTH_SETTINGS_REVALIDATE_SECONDS: "0",
    NEWS_CONTENT_DIR: "e2e/fixtures/news",
  };
}
