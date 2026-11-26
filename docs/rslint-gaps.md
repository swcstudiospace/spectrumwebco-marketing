# Rslint Gaps — ESLint → Rslint

Date: 2026-11-23. Spec n3 step 5. Baseline: eslint next/core-web-vitals + typescript, 0 issues.

| ESLint intent | Rslint equivalent | Gap? |
|---|---|---|
| TS strict, react-hooks, import order (via typescript) | Rslint TS rules (typescript-go) | Map; verify `rslint --help` + config schema at install. |
| core-web-vitals (perf, a11y) | Rslint subset | Partial — verify each vitals rule exists. |
| Next-specific: `@next/next/no-img-element` (overridden off for news/og) | None | **Gap**: no Next plugin in Rslint. Keep ESLint for next/* files or waive with reason (use next/image already). |
| Next routing rules (e.g. no-sync-scripts) | None | **Gap**: itemise, cover via Playwright + review. |

Probe 2026-11-23 (`@rslint/core 0.10.1`, config via `npx rslint --init`): subset `rstest.config.ts + rspress.config.ts + rslint.config.ts` → pass (364ms, 66 rules); `lib/blog.test.ts` → pass (290ms). Full `npx rslint .` → **1374 errors in 766 files (1.04s, 83 rules)** vs ESLint **0 errors** — recommended enables `no-useless-assignment`/`no-useless-escape`/`no-empty-pattern` etc. that eslint-config-next permits. **No silent drop**: `npm run lint` stays `eslint`; Rslint is advisory until curated config reaches 0 or every waiver is itemised (current waiver count would be 1374 — not waivable as a block). Next rule (`@next/next/*`, vitals) has no Rslint equivalent — covered by ESLint + Playwright.

Curation 2026-11-23 (`rslint.config.ts` top-3 → `warn`, no silent drop): full `npx rslint .` → **8 errors + 19 warnings in 781 files (0.78–1.41s, 83 rules)**. Remaining errors: `preserve-caught-error` ×4 (API error rethrows: `app/api/meetings/genui/route.ts:116`, `app/api/tavus/tools/send-resource/route.ts`, `app/api/voice/xai/route.ts:93`, `app/meetings/[token]/page.tsx:33`) + `no-control-regex` ×4 (`convex/lib/tavus.ts` \x00-\x1f sanitization, intentional). Itemised waivers (not fixed here — change error shapes/sanitization):
- `preserve-caught-error`: add `{cause}` to rethrown errors in API routes (follow-up, needs error-shape review).
- `no-control-regex`: intentional control-char strip in Convex lib; waive per-file if sanitization verified.
- 19 warnings: watchlist (same 3 rules as warn). Gate stays `npm run lint` (ESLint); Rslint advisory until 0 errors or all 8 waived here.

Curation 2026-11-26: full `npx rslint .` → **0 errors + 19 warnings (watchlist unchanged)**. `preserve-caught-error` fixed by adding `{ cause }` to rethrown errors (`convex/lib/tavus.ts` ×3, `convex/voice.ts` ×2, `lib/repo-tokens.ts` ×1 — message/shape unchanged, only the original error is now preserved as `.cause`; callers match on `message`, so behavior is kept). Note: the four `preserve-caught-error` sites named on 2026-11-23 (`app/api/meetings/genui/route.ts:116`, `app/api/tavus/tools/send-resource/route.ts`, `app/api/voice/xai/route.ts:93`, `app/meetings/[token]/page.tsx:33`) now carry only the `no-useless-assignment` watchlist warning (`let x = null; try {…}`); no `preserve-caught-error` remained there. `no-control-regex` ×4 waived per-file in `rslint.config.ts` (`lib/xai-auth.ts` ×3 TTS sanitization, `lib/auth/wallet/detect.test.ts` ×1 sanitization assertion — both intentional; no `no-control-regex` exists in `convex/lib/tavus.ts`). Gate stays `npm run lint` (ESLint); Rslint still advisory until the lint script is swapped.
