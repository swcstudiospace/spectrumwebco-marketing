# Lint gates: rslint and ESLint

CI runs two linters, because neither covers the other.

| Gate | Command | Covers |
|---|---|---|
| rslint | `npm run lint` | `js.configs.recommended` and `ts.configs.recommended` (typescript-go). Every rule is an error; there are no warn-level rules. |
| ESLint | `npm run lint:eslint` | `eslint-config-next` core-web-vitals and typescript: the `@next/next/*` rules, `react-hooks/*` and the `jsx-a11y` rules. |

rslint has no Next.js plugin and no react-hooks or jsx-a11y equivalents (checked against `@rslint/core` 0.10.1), so ESLint stays a gate for those. Do not remove the ESLint step from `.github/workflows/ci.yml` or `scripts/preflight.mjs` until rslint ships them.

`npm run typecheck` (route types plus `tsc --noEmit`) and `npm run typecheck:convex` are separate gates.

## rslint waivers

Waivers are per file, in `rslint.config.ts`, with the reason next to the rule:

- `lib/xai-auth.ts`, `lib/auth/wallet/detect.test.ts`: `no-control-regex` is off. The control-character regexes are intentional (TTS input sanitisation and its test).
- `scripts/visual-audit/audit.spec.ts`: `no-empty-pattern` is off. Playwright reads the fixtures a test uses from the destructuring pattern of its first parameter, so `async ({}, info)` is required.

## ESLint

- `@next/next/no-img-element` is off for `components/news/**/*.tsx` and `lib/og.tsx` (`eslint.config.mjs`): those render remote editorial images and OG cards.
- Known warnings that do not fail the gate: `lib/rigs/states/core.ts` (`_i` is kept so the part-pose functions share one signature).

## Not yet gated

- Convex test files (`convex/**/*.test.ts`) are excluded from `typecheck:convex`. Including them reports type errors in `convex/outbound.test.ts` (`Id<"meetings">` against `unknown` from `convex-test` helpers) that need their own fix before the exclusion can go.
