# Phase 27 Plan 03: Owner BCC on the Build Plan PDF Email — Summary

**One-liner:** `sendEmail` gains optional `bcc` (posted to Resend only when non-empty) and `mailBuildPlanPdf` blind-copies the owner except on owner-equals-recipient; all other mailers untouched.

## What changed

- `lib/email.ts` — `Mail` type gains `bcc?: string[]`; `sendEmail` destructures it and spreads `...(bcc?.length ? { bcc } : {})` into the Resend JSON body, mirroring the existing attachments conditional spread. Every other field, header, and the try/catch-false behaviour is byte-identical; `ownerEmail`, `emailReady`, and the `reply_to` default untouched.
- `lib/mailers.tsx` — `mailBuildPlanPdf` only: computes `const owner = ownerEmail()` and passes `bcc: [owner]`, skipping the property entirely when `!owner` or `owner.toLowerCase() === visitor.email.toLowerCase()`. No other mailer references bcc (`grep -rn "bcc" lib/mailers.tsx` shows the single line inside `mailBuildPlanPdf`).
- `lib/email.test.ts` — transport-level cases on the existing mocked-fetch pattern: bcc `["owner@example.test"]` appears verbatim with idempotency key and `reply_to` unaffected; omitted and `[]` bcc both produce a body with no `bcc` key (`"bcc" in body` false); existing idempotency test additionally asserts no `bcc` leakage.
- `lib/mail-build-plan-pdf.test.ts` (new) — direct mailer-level bcc matrix with stubbed fetch (RESEND_API_KEY, EMAIL_FROM, CONTACT_TO_EMAIL stubbed; never a live send), plan id `video-intake`, fixed idempotency keys: plan-pdf body has `bcc: ["owner@example.test"]`; deck, overview, card-link and recap bodies have no `bcc` key; owner-equals-recipient in different case (`ada@example.test` vs `ADA@EXAMPLE.TEST`) sends no bcc; attachment filename and `%PDF-` bytes plus idempotency keys asserted unchanged.
- `lib/resource-email.test.ts` — end-to-end through the real in-call route: per-plan `renders and transports…` test asserts the plan-pdf body carries `bcc: ["owner@example.test"]`; replay test asserts `bcc: ["owner@example.test"]` for `plan-pdf` and `not.toHaveProperty("bcc")` for deck/overview/card kinds. All existing idempotency, ledger, PDF-bytes and privacy assertions intact; fetch mocked, no live send.

## Files

- Modified: `lib/email.ts`, `lib/email.test.ts`, `lib/mailers.tsx`, `lib/resource-email.test.ts`
- Created: `lib/mail-build-plan-pdf.test.ts`

## Test evidence

- `npm test -- 'lib/email.test.ts'` — 17 passed
- `npm test -- 'lib/mail-build-plan-pdf.test.ts'` — 4 passed
- `npm test -- 'lib/resource-email.test.ts'` — 26 passed
- `npm test` — 63 files, 817 tests, all passed
- `npm run lint` — exit 0 (4 pre-existing warnings in `convex/_generated/*`, untouched untracked files, not mine)
- `npx tsc --noEmit --incremental false` — exit 0
- `npm run build` not run (orchestrator runs it once at the end); no files under `convex/` changed, so no esbuild bundle check applied
- Grep verification: `bcc` appears in `lib/email.ts` (3 lines: type, destructure, conditional spread) and exactly once as a `sendEmail` argument in `lib/mailers.tsx` (inside `mailBuildPlanPdf`); `ownerEmail()` is the only bcc source

## Deviations

- **Empty-owner edge:** `ownerEmail()` is `CONTACT_TO_EMAIL || site.email`, so an empty `CONTACT_TO_EMAIL` falls back to `ove@spectrumweb.co` (never `""` in practice). The `!owner` guard in `mailBuildPlanPdf` stays as defence-in-depth against a truly empty owner (never emits `bcc: [""]`); the fourth matrix test asserts the realistic behaviour — empty `CONTACT_TO_EMAIL` bcc's the site fallback address instead of asserting absence. Recorded here, not a plan violation: the fixed contract (skip only on owner-equals-recipient) holds.
- **Transient lint error (not mine):** one `npm run lint` run mid-verification reported `379:7 react/jsx-no-duplicate-props` in a file none of my plan files contains at that length (concurrent sibling executor edit); re-ran once per the plan rules and lint returned exit 0. Left alone.

## Commits

- `f2a7a94` feat(27-03): sendEmail accepts optional bcc … Refs SPE-10237
- `a9ce2a5` feat(27-03): mailBuildPlanPdf blind-copies owner … Refs SPE-10237
- `ce7e5ae` test(27-03): direct mailer bcc matrix … Refs SPE-10237
- `486a8b9` test(27-03): end-to-end bcc assertions … Refs SPE-10237

## Review fixes (27-REVIEW-CD.md finding M1)

- `mailBuildPlanPdf` now trims both sides before the equality check: `ownerEmail().trim()` vs `visitor.email.trim()`, case-insensitive; a whitespace-only owner trims to empty and skips bcc (never emits `bcc: ["   "]`).
- New matrix test: padded owner (`"  ADA@EXAMPLE.TEST  "`) against the plain recipient sends no bcc; whitespace-only `CONTACT_TO_EMAIL` sends no bcc.
- Verification after fix: targeted 3 files 48 passed; `npm test` 64 files / 835 tests passed; `npm run lint` exit 0; `npx tsc --noEmit --incremental false` exit 0. One transient `npm test` run mid-fix showed 10 failures in a sibling-owned file and one `tsc` run showed errors in `app/api/meetings/genui/route.ts` (27-02); both cleared on re-run with no action from this plan.
