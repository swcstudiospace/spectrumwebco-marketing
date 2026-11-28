import { defineConfig, js, ts } from '@rslint/core';

export default defineConfig([
  js.configs.recommended,
  ts.configs.recommended,
  {
    rules: {
      // ESLint-next parity (2026-11-23): eslint-config-next permits these patterns; Rslint recommended errs.
      // Warn (no silent drop) until codebase is fixed or waived per docs/rslint-gaps.md.
      'no-useless-assignment': 'warn',
      'no-useless-escape': 'warn',
      'no-empty-pattern': 'warn',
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
