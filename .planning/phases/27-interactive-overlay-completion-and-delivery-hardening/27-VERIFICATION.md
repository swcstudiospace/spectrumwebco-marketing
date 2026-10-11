---
phase: 27-interactive-overlay-completion-and-delivery-hardening
verified: 2026-10-11T23:00:00Z
status: human_needed
score: 6/6 must-haves verified at code level, 0 gaps
---

# Phase 27: Interactive Overlay Completion and Delivery Hardening — Verification Report

**Phase Goal:** The overlay is live-ready and the call's structure is visible: a visitor's confirmation
reaches the card and the Build Plan, AI scene selection runs in production but only for a real meeting,
the attendee's Build Plan email copies Ove, the room shows the call agenda, and Ming's prompt knows the
overlays and fits Tavus's token guidance.

**Verified:** 2026-10-11 (code read + targeted vitest + dry-run re-execution; no build per instructions)

**Status:** human_needed — every criterion is VERIFIED against the code below; the remaining items all
require a live room, a real email/SMS send, the real model call on Vercel, or a provisioned PAL, none of
which may be exercised from here. No gaps found.

**Method:** goal-backward. Each ROADMAP success criterion was traced end to end in the source
(route → mutation → card row → PDF; gate predicate → route gate → cache; mailer → transport;
agenda builder → component → room wiring; prompt section → dry-run tokens; guardrail/objective diff).
SUMMARY.md claims were treated as pointers only; every row below cites a file:line I read and, where
applicable, a test file I executed.

## Per-Criterion Table (ROADMAP criteria 1–6)

| # | Criterion | Status | Evidence |
|---|-----------|--------|----------|
| 1 | `swc_confirm_draft` tool end to end: route (`confirm-draft`, x-site-key auth, `readToolBody`, BANNED-guarded via existing `draft:confirmCard`, `say` line), registration in `scripts/tavus-pal.mjs`, coverage in `auth.test.ts`, route test, `tavus-drift.test.ts` tool names; live card shows “You confirmed” row; Build Plan PDF “What you confirmed” fills from it | ✓ VERIFIED | Tool entry `scripts/tavus-pal.mjs:750-758` (`path: "confirm-draft"`, `body` with `conversation_id`+`text`); Tools line `scripts/tavus-pal.mjs:253`; `app/api/tavus/tools/confirm-draft/route.ts:9-24` (`authorised`→401, `readToolBody`, `toolText`, `SAY.missing` on absent `conversationId`, `loadTool("mutation","draft:confirmCard",…)` passing raw text, unknown reason defaults to `missing`, `ok` answers `SAY.confirmed`); `SAY.confirmed` `convex/lib/draft.ts:51` (exact spec sentence); mutation `convex/draft.ts:184-193` (`guard(secret)`, `cleanBeat` BANNED enforcement, `missing`/`empty`/`blocked` reasons, patches `draft.confirmed`); drift names `lib/tavus-drift.test.ts:10`; auth matrix `app/api/tavus/tools/auth.test.ts:16,34`; card row `components/draft/LiveCompanionDraft.tsx:28,40` (`confirmed?: string` in `CardData`, `{ key: "confirmed", label: "You confirmed" }` in `ROWS`), whitespace trim gate `visibleCardRows` `:222-226`; `card={card}` → `MingRoom` `:383-385`, optional prop `components/draft/MingRoom.tsx:52`; PDF section `lib/build-plan-pdf.tsx:271` (“What you confirmed” over `scene.confirmations`), confirmations derived from `draft.confirmed` `lib/ming-build-plan-scene.ts:101-106` (`present()`-guarded, sentence-split). Tests run: `app/api/tavus/tools/confirm-draft/route.test.ts` (5), `app/api/tavus/tools/auth.test.ts` (72), `lib/tavus-drift.test.ts` (18), `convex/lib/draft` (10) — all pass. |
| 2 | GenUI gate: `refineCallScene` runs on key-or-Vercel; `genui` route calls the model only for a real card and at most once per token every few seconds; unknown/throttled → deterministic scene, no model call; tests cover each path | ✓ VERIFIED | Predicate `lib/call-scene-ai.ts:50-53` (non-blank key OR `VERCEL === "1"` exact; gating call `:62`); route `app/api/meetings/genui/route.ts`: constants `:14,17,22` (5 s interval, 30 s TTL, 200-entry bound), maps + in-flight set `:24-26`, eviction `:28-32`, `clearGenuiSceneCache` `:38-42`, card guard `:97` (`card !== null && typeof card === "object" && !Array.isArray(card)` — array can never pass), throttle `:99` (`inFlight \|\| now-last < 5000`), sync stamp write before await + `finally` release `:108-117`, route-level `try/catch` around `refineCallScene` `:111-114` (rejection → identical deterministic scene, never cached), safe-only cache replay `:126-127`, single `Response.json` return. Tests run: `lib/call-scene-ai.test.ts` (15), `app/api/meetings/genui/route.test.ts` (17) — all pass, covering null card, malformed array card, convex-down staged plan, past-interval model call, throttled-with-cache replay, throttled-without-cache deterministic, TTL recall-and-replace, unsafe-never-cached, model-rejection fallback. |
| 3 | Owner BCC on the attendee Build Plan email (automatic post-call + in-call `plan-pdf` kind): `sendEmail` accepts `bcc`, once-only/failure-isolation unchanged, tests assert bcc on those sends only | ✓ VERIFIED | `Mail.bcc?: string[]` `lib/email.ts:10`, destructure `:19`, conditional spread `:39` (`...(bcc?.length ? { bcc } : {})` — key omitted when empty); `mailBuildPlanPdf` `lib/mailers.tsx:168-179` (`ownerEmail().trim()`, `skipBcc` on blank owner or case-insensitive owner==recipient, `...(skipBcc ? {} : { bcc: [owner] })`); repo-wide `bcc` grep shows no other `sendEmail` caller passes `bcc` (only `mailers.tsx:178`; contact/meeting/repo/recap/deck/overview/card-link sends untouched); once-only + idempotency + failure-false paths byte-identical. Tests run: `lib/email.test.ts` (17), `lib/mail-build-plan-pdf.test.ts` (4: owner bcc, no-bcc on other kinds, case-insensitive self-skip, padded/blank-owner trim), `lib/resource-email.test.ts` (26: end-to-end `bcc` on `plan-pdf` only through the real in-call route) — all pass, fetch mocked, no live send. |
| 4 | Room shows compact call agenda from `checklistProgress` + `DISCOVERY_MINUTES`: N of 8 answered, next question, time left when `endsAt` known; polite live-region; readable 390px/1440px; hidden with no data | ✓ VERIFIED | Builder `lib/call-agenda.ts:13-39` (pure: counts/next via `checklistProgress`, ceiling `minutesLeft`, `over`/`wrap`/`discovery` phases, null only when draft undefined AND `endsAt` missing so 0-of-8 is data); hydration helper `agendaForRender` `:46-52` (nulls only `minutesLeft` pre-mount); component `components/draft/CallAgenda.tsx:32-33` (null without data), B1 fix `:37-42` (minutes line suppressed unless `minutesLeft > 0` and `phase !== "over"` — no “About -1 minutes left”), `role="progressbar"` + `aria-valuemin/max/now` `:46-51`, exactly one polite atomic live region `:68-71` carrying count+phase only (minutes `:…` and next-question rendered in separate non-live `<p>`s, so the clock never announces), normal-flow section with `data-layout` stacked/side + brand tokens; wiring `components/draft/MingRoom.tsx:52` (optional `card?: DiscoveryInput`), `mounted` via `useSyncExternalStore` `:272-275` (server snapshot false → SSR/first-client agree), per-render `agendaForRender(buildCallAgenda({draft: card, endsAt, now}), mounted)` `:279-282` on the existing 20 s `useNow` (no new interval), rendered first in the aside `:704-705` (side-by-side wide, stacked narrow). Tests run: `lib/call-agenda.test.ts` (8), `lib/call-agenda-view.test.ts` (8), `lib/card-rows.test.ts` (incl. whitespace-`confirmed` renders no row) — all pass. Viewport *visual* proof is Phase 28’s browser harness (criterion 4 code-static here; see human check H4). |
| 5 | Prompt gains overlays section + tool line; both dry runs exit 0 at ≤ 5,000 tokens (was ~5,170); removed lines listed; drift test passes; guardrails/objectives untouched; no provisioning | ✓ VERIFIED | `overlaysSection` const `scripts/tavus-pal.mjs:169-172` (whiteboard + floating deck + agenda; point-only-after-lookup, never claim early, never read a URL), interpolated meet-only `:272` (`${outbound ? "" : overlaysSection}`); Tools line for `swc_confirm_draft` `:253`; re-ran here: meet exit 0 / 4,992 tokens, outbound exit 0 / 4,982 tokens (matches orchestrator figures); `## Overlays` count 1 in meet dry-run output, 0 in outbound; `swc_confirm_draft` twice in each (tool entry + Tools line); removed/shortened lines enumerated in `27-01-SUMMARY.md` “Every removed or shortened prompt line” (21 items, hard rules/guardrails/objectives/tool contracts explicitly untouched); guardrail/objective preservation proven by `git diff 88d4cd4 HEAD -- scripts/tavus-pal.mjs` filtered on `guardrail_prompt\|guardrail_name\|objective_name\|objective_prompt\|output_variables\|next_required_objective` → zero changed lines (34 insertions / 23 deletions are all tool/Tools/overlays/trims). `lib/tavus-drift.test.ts` 18/18 pass (see crit. 1). No provisioning run (dry-runs only). |
| 6 | `npm test`, lint and build pass; any `convex/` change also passes the esbuild browser-platform bundle check | ✓ VERIFIED | Orchestrator integrated gates after the last Phase 27 commit (`e38ff97`): `npx tsc --noEmit --incremental false` exit 0; `npm run build` passes; `npm test` 65 files / 844 tests pass; `npm run lint` 0 errors (4 pre-existing warnings in untracked `convex/_generated/`); both dry runs exit 0 (4,992 / 4,982 tokens, independently re-confirmed above); esbuild browser-platform bundle check on `convex/lib/draft.ts` clean (only expected `./_generated/*` unresolved-import noise). Own re-verification this session (no build per instructions): 11 targeted Phase-27 files — 200/200 pass; `convex/lib/draft` — 10/10 pass. Only `convex/` file changed in the phase is `convex/lib/draft.ts` (one-line `SAY.confirmed` addition). |

## Human Verification Required (live/manual checks — nothing here may run from this environment)

### H1. Live confirm round-trip in a real room

**Test:** In a provisioned PAL call, let Ming read back the card, speak an agreement, and confirm the
`swc_confirm_draft` tool fires; then check the live card shows the “You confirmed” row and the next
Build Plan PDF’s “What you confirmed” section is non-empty.

**Expected:** `say` = “I've noted that you confirmed it. It's a draft, not agreed scope. Ove confirms it
in writing.”; card row appears; PDF section fills; BANNED text (price/date/effort/team size) is still
rejected with the `blocked` line.

**Why human:** Needs a provisioned PAL, a Tavus conversation and a Daily join — all forbidden to this
phase’s automation. Code path verified statically (criterion 1); only the live tool-call delivery is
unproven.

### H2. AI scene selection live on Vercel (OIDC, no gateway key)

**Test:** With production holding no `AI_GATEWAY_API_KEY`, load a real meeting token’s room on Vercel and
confirm the deck order refines (model ran via OIDC); then hit `/api/meetings/genui` with an unknown
32-hex token and with rapid repeat calls for the real token.

**Expected:** Real meeting → refined scene; unknown token → deterministic catalogue scene with no model
cost; throttled repeats → stable (non-flickering) scene.

**Why human:** Needs the production runtime (`VERCEL=1` + enabled OIDC) and the real gateway model call —
neither is exercisable from here. Every gate branch is unit-pinned (criterion 2); only live model
execution and spend-guard behavior are unproven.

### H3. Real Build Plan email carries the owner BCC

**Test:** After a real (consented, non-live-test) call completes, inspect the delivered attendee Build
Plan email headers/envelope for the Ove BCC; confirm deck/overview/card-link/recap sends carry none.

**Expected:** `bcc: [owner]` on the plan-PDF send only; owner==recipient sends carry no BCC.

**Why human:** Needs a live Resend send — forbidden to automation. Transport body is test-pinned
(criterion 3); only actual delivery is unproven.

### H4. Agenda in a live room (timing, phases, viewports)

**Test:** Join a real room on phone (390px) and desktop (1440px): watch N-of-8 advance as questions are
answered, the wrap-up label appear in the last eight minutes, “Call time over” with no minutes line past
`endsAt`, and no overlap with video/call bar/transcript.

**Expected:** Counts announce politely, the clock never announces, layout holds at both widths.

**Why human:** Needs a live Daily room and eyeballs on pixels. Semantics and copy are test-pinned
(criterion 4); systematic visual proof is Phase 28’s browser harness.

## Anti-Patterns Scanned

Targeted grep over all Phase-27-owned implementation files for `TBD|FIXME|XXX|TODO|HACK|PLACEHOLDER`,
`placeholder|coming soon|not yet implemented`, `return null` (outside intentional null-renders),
`console.log` handlers, and hardcoded empty-data literals flowing to render: no blockers. Noted and
accepted (not stubs): `CallAgenda` returns `null` without data by contract (hidden-when-no-data);
`visibleCardRows` renders no row for empty/whitespace values by contract; genui deterministic-scene
fallback is the specified safe default, not a stub. One pre-existing `--dry-run` wording check:
“Sounds good”/“no worries” example strings in the tone-trim region are prompt copy, not code.

## Requirements Coverage

Phase 27 requirements OVL-01 (confirm tool + card/PDF display), OVL-02 (gateway gating + genui
throttle), OVL-03 (owner BCC), OVL-04 (agenda), OVL-05 (prompt overlays + token budget) are each
covered by the criterion of the same scope above; all SATISFIED at code level with the live-delivery
tail reserved to H1–H4.

## Gaps Summary

None. All six criteria hold in the code with file:line evidence and passing targeted tests
(210/210 across the 12 Phase-27 test files executed here). The phase is complete pending the four
live/manual checks above, which by rule require a human with a provisioned room, real delivery, or
production access.

_Verified: 2026-10-11T23:00:00Z_
_Verifier: Verify27 (gsd-verifier)_
