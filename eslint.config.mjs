import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["components/news/**/*.tsx", "lib/og.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Built visual-QA bundle committed by phase 28; minified output, not source.
    ".planning/**/qa-harness/dist/**",
    // Generated Convex API bindings are not source.
    "convex/_generated/**",
    "dist/**",
    "doc_build/**",
    "src/entries/generated/**",
  ]),
]);

export default eslintConfig;
