# 24-01 Summary: Scene-driven Build Plan PDF with once-only attendee delivery

## What changed

**Task 1 — Convex buildPlanPdf sent marker** (`06ac80a`)
- `convex/schema.ts`: meetings table gains `buildPlanPdfClaimedAt`, `buildPlanPdfSentAt`, `buildPlanPdfError` (numbers/string, optional) plus `planSmsSentAt` (used by 24-02). Additive only; no field renamed or moved.
- `convex/meetings.ts`: `claimBuildPlanPdf` / `markBuildPlanPdfSent` / `releaseBuildPlanPdf` mirror the recap pattern exactly — same `guard(secret)` + `normalizeId` helpers, same `RECAP_LEASE_MS` (no new lease constant), claimedAt-compare release like `releaseVoiceRecap`. Claim returns `{claimed, duplicate}` with sticky duplicate reporting after send.
- `convex/meetings.test.ts`: claim-then-confirm cycle test (exclusive lease, stale-release no-op, release-reclaim, sticky duplicate across the lease).

**Task 2 — Scene-driven PDF renderer** (`22cbbae`)
- `lib/build-plan-pdf.tsx`: new `BuildPlanSceneInput` alongside the untouched `BuildPlanPdfInput` (still owned by Phase 22 in `convex/lib/draft.ts`); pure `buildScenePdfLines` collector feeding the existing `isBuildPlanPdfBlocked` guard, so any blocked scene line returns `{ok:false, reason:"blocked"}` with no bytes. `BuildPlanSceneDocument` renders the Svg `Rect`/`Line`/`Circle` architecture diagram (nodes as labelled boxes, edges as connector lines with labels), design patterns, alternatives with a `Confirmed:` marker, open questions, confirmations (section omitted when empty), the discovery-checklist outcome line, draft-card rows, and the fixed `BUILD_PLAN_PDF_DRAFT_LINE` footer on every page. Brand tokens (`colors.ink/inkSoft/muted/line/lilac50/paper/violet400/violet600/violet700/night`, `brand.name/location`) come from `emails/theme`, matching the MeetingResource email. The text-only document stays byte-identical in shape as the null-scene fallback.
- `lib/build-plan-pdf.test.ts`: scene render asserts (node label, Confirmed marker, pattern line, `of 8 answered` outcome, confirmation line, draft line), edgeless-nodes-only plus omitted confirmations section, and blocked refusal for a priced node label and an effort-phrased confirmation.

**Task 3 — mailBuildPlanPdf builds the scene internally** (`788b5fe`)
- `lib/mailers.tsx`: after the `lookupPlan` guard, builds `buildPlanScene(planId, draft ?? undefined)` and renders the scene path with `checklistProgress(draft)`; null scene falls back to the text layout. Signature, `idempotencyKey`, subject/body, `${planId}-build-plan.pdf` filename and false-on-blocked behavior unchanged — the send-resource plan-pdf kind picks up the diagram with no route change.

**Task 4 — Automatic once-only attendee send** (`7f006a2`, import fix `c36511a`)
- `lib/meetings.ts`: `sendAttendeePdf` follows the deliverRecap/settle structure (try/catch, boolean, `{hop:"build-plan-pdf", id}`-only errors). Skips silently unless email + catalogue `planId` + transcript-or-beat hold; claims before mailing, confirms on success, releases on failure. (24-02 extends the claim-duplicate path to still attempt the link text; behavior here unchanged for the email.)
- `app/api/tavus/webhook/route.ts`: attendee send after the recap block on the meet channel only; result discarded, owner 500s untouched.
- `app/api/meetings/notify/route.ts`: recap branch awaits `sendRecap`, then `sendAttendeePdf`, returning `{ok}` from the owner send only — sweep retries after `recapSentAt` still attempt the attendee.
- `lib/meetings-attendee.test.ts` (new): skip conditions, single send with exact mail args, duplicate-claim silence, release-on-failure/throw, missing-token cardUrl omission, blocked-content release.

## Test evidence

- Targeted: `convex/meetings.test.ts` (52), `lib/build-plan-pdf.test.ts` (8), `send-resource/route.test.ts` (28 at the time), `lib/meetings-attendee.test.ts` (9) — all green at commit time.
- Final full run (after 24-02): **58 files, 746 tests, all green** (`npm test`).
- `npm run lint`: 0 errors; 4 warnings, all pre-existing unused eslint-disable directives in untracked `convex/_generated/`.
- Not run per assignment rules: `npm run build` (orchestrator runs it once afterwards).
- Greps: `BUILD_PLAN_PDF_DRAFT_LINE` fixed in `lib/build-plan-pdf.tsx`; `claimBuildPlanPdf/markBuildPlanPdfSent/releaseBuildPlanPdf` in `convex/meetings.ts`; `sendAttendeePdf` call sites in webhook + notify routes.

## Deviations

- **Dropped recap import (real defect, fixed inline, `c36511a`):** the Task 4 import edit replaced the `lib/recap` import line, leaving `voiceRecapEmail` undefined — 4 webhook voice tests failed. Reported by peer Exec23 during 24-02; restored the line, both suites green (16 passed). Tracked here because the defect landed in a 24-01 commit.
- **Renderer presentation discretion:** node detail (`role`/`detail`) renders as a bordered text row under each Svg box rather than Svg-only text (Svg text does not wrap and is fragile under the `pdfText` stream inspection); edge labels render as small text under each connector. All scene strings remain guarded and asserted.
- No other deviations. No live email/SMS/Tavus call; untouched per rules: `.mcp.json`, `SUPABASE-*.md`, `convex/_generated/`, `supabase/migrations/`, `.planning/STATE.md`, `ROADMAP.md`, `state.json`. No `npm run build` run.

## Known stubs / threat flags

- None. No stubs, placeholders or TODOs; no new network endpoints or auth paths — the Convex additions reuse the existing secret guard, and the new email path reuses the existing mailer/idempotency machinery.
