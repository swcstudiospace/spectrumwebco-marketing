import { fileURLToPath } from "node:url";
import { defineConfig } from "@rstest/core";
import type { RspackChain } from "@rsbuild/core";

// Wave 3 step 6 — Vitest (vitest.config.mts) -> Rstest mapping.
// https://rstest.rs/guide/basic/configure-rstest (accessed 2026-11-23)
// npm: @rstest/core 0.12.6 (bare `rstest` is 404 — see docs/rstack-migration-map.md §4).
// Verified against node_modules/@rstest/core/dist/index.d.ts at install.
//
// - SIX differences from the pre-migration config, each verified:
//   1. `vitest` module is aliased to tests/vitest-compat.ts (test helper):
//      tests import from "vitest" unchanged; the shim re-exports the Rstest
//      API with `vi` bound to `rs`. `@/*` needs no alias: Rstest
//      auto-discovers tsconfig paths (probed).
//   2. `hookTimeout: 15_000` added (mirrors vitest.config.mts).
//   3. `projects` mirror vitest.config.mts (`convex` + `node`, 15s budgets).
//   4. A third project `dom` (happy-dom) covers the 7 `*.dom.test.tsx` files
//      and `lib/auth/core/use-auth-flow.test.ts`: they carry
//      `// @vitest-environment happy-dom`, which Rstest does not parse (no
//      pragma support in 0.12.6), so the environment is set by project.
//      The `node` project excludes those files so none run twice.
//   5. tests/rstest-vi-loader.mjs (Rspack pre-loader) shims `vi` for
//      Rstest only, so `vi.mock()` hoisting, async factories with
//      `importOriginal()`, and hook returns of rs utilities behave
//      correctly without editing test files (see the helper header).
//      Vitest runs never see it; test files and vitest.config.mts are
//      untouched.
//   6. `tools.swc` sets React automatic runtime: Rstest/SWC defaults to
//      classic (`React is not defined` for JSX source files), while
//      Vitest honors `jsx: react-jsx` from tsconfig.
// - `edge-runtime` does not exist in Rstest 0.12.6 (EnvironmentName is
//   `node | jsdom | happy-dom`); the convex project runs in node env.
//   convex-test + import.meta.glob must be re-proven under node — see
//   docs/rstest-gaps.md.
const vitestCompat = fileURLToPath(new URL("./tests/vitest-compat.ts", import.meta.url));
const viLoader = fileURLToPath(new URL("./tests/rstest-vi-loader.mjs", import.meta.url));

const resolveAlias = { alias: { vitest: vitestCompat } };

// The loader must be registered per project: with `projects` set, a
// top-level-only `tools.bundlerChain` never reaches per-project
// compilations, so the loader would silently not run (probed 2026-11-26).
const projectTools = {
  bundlerChain: (chain: RspackChain) => {
    chain.module
      .rule("rstest-vi-compat")
      .test(/\.test\.(?:ts|tsx|mts|cts)$/)
      .enforce("pre")
      .use("rstest-vi-compat")
      .loader(viLoader);
  },
  swc: { jsc: { transform: { react: { runtime: "automatic" as const } } } },
};

export default defineConfig({
  testEnvironment: "node",
  testTimeout: 15_000,
  hookTimeout: 15_000,
  // Report-only: `npm run test:coverage` writes ./coverage (gitignored). No thresholds yet, so
  // nothing gates on it; set them once the first run shows the real baseline.
  coverage: {
    provider: "istanbul",
    reporters: ["text-summary", "lcov"],
    include: ["lib/**/*.{ts,tsx}", "app/**/*.{ts,tsx}", "components/**/*.tsx", "convex/**/*.ts"],
    exclude: ["**/node_modules/**", "**/*.d.ts", "**/*.test.{ts,tsx,mts}", "convex/_generated/**"],
  },
  resolve: resolveAlias,
  tools: projectTools,
  projects: [
    {
      name: "convex",
      testEnvironment: "node",
      resolve: resolveAlias,
      tools: projectTools,
      include: ["convex/**/*.test.ts"],
    },
    {
      name: "node",
      testEnvironment: "node",
      resolve: resolveAlias,
      tools: projectTools,
      include: ["lib/**/*.test.ts", "app/**/*.test.ts", "scripts/**/*.test.ts", "components/**/*.test.tsx"],
      exclude: ["components/**/*.dom.test.tsx", "lib/auth/core/use-auth-flow.test.ts"],
    },
    {
      name: "dom",
      testEnvironment: "happy-dom",
      resolve: resolveAlias,
      tools: projectTools,
      include: ["components/**/*.dom.test.tsx", "lib/auth/core/use-auth-flow.test.ts"],
    },
  ],
});
