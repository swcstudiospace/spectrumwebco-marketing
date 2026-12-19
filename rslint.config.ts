import { defineConfig, js, ts } from '@rslint/core';

export default defineConfig([
  js.configs.recommended,
  ts.configs.recommended,
  {
    // Zero remaining warnings at head: the 20 recommended-set warnings were fixed at their
    // call sites, so `npm run lint` exits 0. The waivers below are the only rule downgrades.
    // Playwright reads the fixtures a test uses from the destructuring pattern of its first
    // parameter, so `async ({}, info)` is required (a plain identifier throws).
    files: ['scripts/visual-audit/audit.spec.ts'],
    rules: {
      'no-empty-pattern': 'off',
    },
  },
  {
    // Intentional control-char regexes (docs/rslint-gaps.md 2026-11-26):
    // - lib/xai-auth.ts: strips [\x00-\x1F\x7F] from what will be spoken to
    //   the caller (TTS sanitization in sanitizeTTSInput).
    // - lib/auth/wallet/detect.test.ts: asserts wallet names carry no
    //   control chars after sanitization.
    files: ['lib/xai-auth.ts', 'lib/auth/wallet/detect.test.ts'],
    rules: {
      'no-control-regex': 'off',
    },
  },
]);
