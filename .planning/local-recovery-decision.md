# Local Recovery Decision — Targeted Fixes vs Broad Refactor (n3)

- **Issue:** https://linear.app/swcstudio/issue/SPE-35594/n3-compare-local-recovery-and-quality-approaches
- **Stack:** Next.js 16.4.6 / React 19 / Convex / Supabase / Tavus (`package.json`: `next 16.4.6`, `react 19.2.8`, `convex ^1.46.0`, `@supabase/ssr ^0.12.7`, `zod ^4.6.6`; engines `node ^24.22.1`)
- **Baseline source:** `.planning/STATE.md` § "Local Baseline Inventory — Ultrathink n1 (2026-11-21)" (graph `ut-e827e3fee4-1ff0d672`, Linear `SPE-35592`). Settled clarifications: q1 configured source only, q2 website repo only, q3 mocked integrations, q4 spec criteria plus checks. This file does not edit `.planning/STATE.md` or `.planning/ROADMAP.md`.
- **Decision:** **Targeted code-side edge-case fixes with graceful loading / empty / error / partial-failure states — not a broad refactor.**

## 1. Why targeted fixes win on n1 evidence

The n1 local baseline shows the failures that blocked local recovery were
environment/resync failures, not architectural failures, and once resynced the
existing architecture passes end-to-end (STATE.md baseline, verbatim substance):

| n1 observation | Evidence | Implication |
|---|---|---|
| Host Node `24.18.0` failed the runtime gate (`scripts/build.test.ts`: `^24.22.1` / `>=7.30.1` vs host `24.18.0` / `7.28.0`, `ENOENT invocations`); 6/4870 tests failed | `node_modules` untouched; compliant Node `24.22.3` + undici `7.30.2` installed in `~/.local/node24`, no repo change → `--check-runtime` exit 0, `build.test.ts` 6/6 | Fix the toolchain pin/host, not the codebase. A refactor would have rewritten code that was already correct. |
| `node_modules/next` stale `16.4.3` vs locked `16.4.6` (pre-#262 install) → `SecurityFatalError` on first `npm run build` | `npm ci` synced to `16.4.6` → rebuild exit 0 (115.7s, routes listed) | Dependency resync, not code rewrite. |
| Full suite on `24.22.3`: **233 files, 4870/4870 passed (84.15s)**; `lint` exit 0; `typecheck:convex` exit 0 | STATE.md baseline commands | The existing typed/validated/tested patterns already meet the quality bar; a broad refactor would re-derive them at high regression risk for zero gate gain. |
| `next start` smoke on `:3210` from fresh `.next`: `/` 200, `/book` 200, `/news` 200, unknown route 404 controlled (no crash/blank) | STATE.md server smoke | Routing / rendering / assets already degrade gracefully; remaining work is edge-case hardening of specific journeys, not re-architecture. |

A broad refactor (repo-wide rewrites of routing, data, auth, or Convex/Tavus
integration layers) trades a proven 4870/4870 baseline for unproven new
conventions, invalidates the per-route tests that currently pin behaviour, and
cannot move any gate that is already green. It is rejected for this recovery.

## 2. Comparison against the evaluation criteria

| Criterion | Targeted fixes (chosen) | Broad refactor (rejected) |
|---|---|---|
| **Typed where supported** | Extends the dominant pattern: `convexCall<T>` / `makeFunctionReference<Kind, Record<string,unknown>, T>` in `lib/convex/server.ts`; `zod` strict schemas where the route already uses them (`app/api/auth/event/route.ts`: `z.object({...}).strict()`, `safeParse` → 400). Typecheck gate: `npm run typecheck:convex` + `tsc` via build. | Would invent a second typing convention beside the existing generic Convex wrapper and zod schemas, violating "reuse existing patterns; never add a second convention". |
| **Explicit errors** | Per-route explicit status codes already in tree, extended at the failing edge only: `403` cross-site before auth/body/storage, `401` unauthenticated, `422` validation, `429` rate-limit, `503` downstream unavailable, `500` on Convex failure (`app/api/account/repo-access/route.ts`, `app/api/meetings/route.ts`, `app/api/tavus/webhook/route.ts`). Client copy via `lib/content.ts` state strings, never raw exceptions. | Rewriting error taxonomy repo-wide risks collapsing distinct 401/403/422/429/503 semantics into a generic envelope and breaking the 4870 tests that pin them. |
| **Server-side input validation & authorization** | Reuses `readBody`/`BodyError`, `text()` bounds, `EMAIL`/`PHONE` regexes, `sameOriginRequest()`, `serverSupabase().auth.getUser()`, and Tavus `authorised(request, ...)` / `x-site-key` checks (`lib/tavus-tool-body.ts`, exercised by `app/api/tavus/tools/auth.test.ts`). New edge fixes add the same checks at the touched route only. | A new auth/validation layer would duplicate `lib/http.ts`, `lib/auth/core/*`, and `lib/tavus-tool-body.ts` rather than calling them. |
| **No silent failures** | `lib/convex/server.ts` is the model: fire-and-forget `runMutation`/`recordIntake` log `console.error("convex mutation failed", {hop, mutation, error: err.name})` and return `null` **by documented contract**, while strict `convexCall` throws `ConvexUnavailable`/`ConvexTimeout` (10s deadline, never retried, idempotency note). Meetings route maps those to 503. Targeted fixes keep this dual contract; no new bare `catch {}`. | A refactor that "simplifies" to uniform fire-and-forget would silently no-op meetings/booking flows that must fail loudly. |
| **Observable logs without secrets (TypedRetry / PII-safe)** | STATE.md records the adopted enterprise pattern: *error handling: typed/retry/PII-safe*. In tree: `lib/auth/core/log.ts` `redact()` (JWT/email/hex/phone/opaque → `[redacted]`), closed `LOG_KEYS`, 48-char note cap, one JSON line per event; `lib/auth/core/messages.ts` / `lib/auth/sms|wallet|oauth/messages.ts` carry explicit `retryable: boolean` per code; `lib/xai-auth.ts` redacts bearer/long tokens before `console.error`. Convex logs carry `hop` + error name only. New code follows the same shape. | A logging refactor would either re-leak PII through new log sites or churn every call site for no observability gain. |
| **Tests proportional to risk** | Hermetic harness already covers auth without providers: `e2e/support/fake-supabase.mjs` (Node built-ins only; GoTrue settings/OTP/verify/token/user, PostgREST `site_profiles`/`site_repo_requests`, `POST /__control/config` overrides `{status,body,headers,once,delayMs}`, `GET /__control/requests`) driven via Playwright `webServer` (`npm run e2e:fake`). Unit: per-route `route.test.ts` (401/403/413 ordering, quota-after-validation). Targeted fix = add the one failing-edge test beside the existing file. | Broad refactor must rewrite 233 test files to match new seams — disproportionate to the edge-case risk, and destroys the hermetic coverage that makes local recovery trustworthy. |
| **Accessibility (keyboard/focus/labels/contrast/reduced-motion)** | Targeted fixes preserve and extend existing semantics: `role="status"` + `aria-live="polite"` form status (`app/account/page.tsx`, `app/contact/page.tsx`, `app/newsletter/page.tsx`), `role="alert"` on error (`app/login/error.tsx`), `aria-labelledby` headings, `aria-current="page"`, `prefers-reduced-motion: reduce` blocks in `app/globals.css`, `app/cyber.css`, `app/content-card.css`, `app/listing.css`, and the `motionFlag` gate in `app/layout.tsx`. New empty/error states reuse these primitives. | Redesigning components repo-wide to chase a11y would regress the phase-52 contrast work (6,008 cards audited) and the motion system already in place. |
| **Refactor limits** | Only touched files; no repo-wide rewrites, no new abstractions, no second conventions. Dead code made obsolete by a targeted fix is removed in the same change. | Explicitly out of scope by the refactor-limit rule: only touched files, no repo-wide rewrites. |
| **Hosting-vs-code separation** | `HTTP/2 402` `x-vercel-error: DEPLOYMENT_DISABLED` on `/` and `/ming/kb` = billing/deployment disabled, **not code**. Local build + server smoke green on compliant Node = code recovered. STATE.md ruling stands unchanged. | A code refactor cannot fix a hosting/billing 402 and must never claim it did — see §4. |

## 3. Graceful states the targeted fixes must produce (per touched journey)

- **Loading:** skeleton/`role="status"` pending copy; never a blank viewport. Existing `data-form-status` regions are the pattern.
- **Empty:** explicit empty copy (e.g. account page "You're not subscribed." via the fake's `site_newsletter_lookup` → `{status:"none"}`), never an absent section.
- **Error:** typed error boundary per route that needs it — the in-tree model is `app/login/error.tsx` (own `<main>`, `aria-labelledby`, `role="alert"`, digest reference, retry button, no blank Next fallback) plus `app/not-found.tsx` for unknown routes. Partial failures (Convex down, Tavus 500, mail 500) return the route's explicit 503/500 with user-safe copy and a PII-safe `hop` log line; the strict `convexCall` path must not fall through to success copy.
- **Partial failure:** independent legs stay independent (webhook: attendee PDF fires even when owner mail fails, with the 500 preserved for owner retry — `app/api/tavus/webhook/route.ts` comment is the contract).

## 4. Hosting-vs-code separation (no hosting-restoration claim)

- Hosting failure: Vercel `402 DEPLOYMENT_DISABLED` (billing/deployment disabled) — owner/billing action, not a code fix. This decision and every phase under it claim **no hosting restoration**.
- Code recovery: local build/run/routing/data/auth/assets green on compliant Node (`24.22.3`, `npm ci` to `16.4.6`) — that is the only success claim a coding agent may make.

## 5. Decision rule (binding for every phase)

> **Choose targeted fixes for all code-side failures blocking local
> build/run/routing/data/auth/assets.** Allow a minimal refactor only where
> the dominant in-repo pattern cannot meet typing, validation, authorization,
> or tests — and document that exception per phase (which pattern failed,
> which criterion it cannot meet, the smallest seam that fixes it).
> Repo-wide rewrites are never authorised by this decision.

## 6. Coding-agent checks (run per phase; skip nothing, claim nothing extra)

- [ ] **Build:** `npm run build` (`node scripts/build.mjs`) on Node `24.22.3` (`~/.local/node24/bin/node`); exit 0, routes listed. Host Node `24.18.0` failing `^24.22.1` is an environment failure, not a code failure — resync the host, do not edit the gate.
- [ ] **Test:** `npm test` (`vitest run`); full suite 4870/4870 on compliant Node, plus the new failing-edge test(s) for the touched journey.
- [ ] **Lint:** `npm run lint` (`eslint`); exit 0.
- [ ] **Typecheck:** `npm run typecheck:convex` (`tsc -p convex/tsconfig.json`) exit 0; app types via build.
- [ ] **Smoke of critical journeys / edge cases:** `next start` (or `npm run dev`) — `/`, `/book`, `/news` 200; unknown route 404 controlled; the phase's touched journey in loading / empty / error / partial-failure states; auth journey against `npm run e2e:fake` hermetic fake (no provider writes).
- [ ] **Regression re-run per phase:** re-run the full `npm test` + build + lint + typecheck after each phase's changes, before the next phase; a red gate blocks the next phase, it does not get averaged away.
- [ ] **No hosting-restoration claim:** report local code recovery only; the Vercel `402 DEPLOYMENT_DISABLED` stays an owner/billing item and is never reported as fixed by code.

## 7. Repo evidence index

- `lib/convex/server.ts` — offline guard (`convexOffline()` via `NEXT_PUBLIC_CONVEX_OFFLINE`, blank-URL fallthrough, cached `null`), dual contract (`runMutation` null-on-failure with `hop` log vs strict `convexCall` throwing `ConvexUnavailable`/`ConvexTimeout`, 10s deadline), `convexReady()` secret gate, never-throwing `recordIntake`.
- `app/api/account/repo-access/route.ts` — validation + auth ordering exemplar (403 same-origin → 401 `getUser()` → `readBody`/`BodyError` → regex/bounds → rate-limit after validation → 422/429/500/503 explicit replies; owner-mail failure → 503, not false "sent").
- `app/api/meetings/route.ts` — server-side validation (honeypot, `EMAIL`/`PHONE`, slot openness, consent), `convexCall` with `BOOK_DEADLINE_MS`, 503 on `ConvexUnavailable`/slots failure with `hop` log.
- `app/api/auth/event/route.ts` — zod strict schema (`safeParse` → 400), bounded body → 413, rate-limit → 429, PII-safe `authLog` with server-derived `uaClass`.
- `app/api/tavus/webhook/route.ts` + `lib/tavus-tool-body.ts` (`authorised`) + `app/api/tavus/tools/auth.test.ts` — Tavus key auth (header vs `?key=` purpose separation), 401 empty-body contract, per-tool tests.
- `e2e/support/fake-supabase.mjs` — hermetic GoTrue + PostgREST fake, control overrides for status/body/headers/once/delay, request recording; no network/provider dependency.
- `.planning/STATE.md` baseline — Node `24.22.3` resync, `npm ci` to `16.4.6`, 4870/4870, smoke 200/404, hosting-vs-code ruling; enterprise pattern note (typed/retry/PII-safe, contracts/SRP, hermetic gates, ASVS L1 + consent).
- `lib/auth/core/log.ts`, `lib/auth/core/messages.ts` (`retryable`), `lib/xai-auth.ts` — PII-safe redaction and typed retryable error catalogues.
- `app/login/error.tsx`, `app/not-found.tsx`, `app/layout.tsx`, `app/globals.css` — error/404 boundaries and reduced-motion + ARIA primitives.
