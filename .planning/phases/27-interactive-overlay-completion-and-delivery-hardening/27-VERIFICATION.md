---
phase: 27-interactive-overlay-completion-and-delivery-hardening
verified: 2026-10-12T00:00:00Z
status: human_needed
score: 6/6 must-haves verified at code level, 0 gaps
covered_files: [".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-01-PLAN.md", ".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-01-SUMMARY.md", ".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-02-PLAN.md", ".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-02-SUMMARY.md", ".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-03-PLAN.md", ".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-03-SUMMARY.md", ".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-04-PLAN.md", ".planning/phases/27-interactive-overlay-completion-and-delivery-hardening/27-04-SUMMARY.md", "app/api/meetings/genui/route.test.ts", "app/api/meetings/genui/route.ts", "app/api/tavus/tools/auth.test.ts", "app/api/tavus/tools/confirm-draft/route.test.ts", "app/api/tavus/tools/confirm-draft/route.ts", "components/draft/CallAgenda.tsx", "components/draft/LiveCompanionDraft.tsx", "components/draft/MingRoom.tsx", "convex/lib/draft.ts", "lib/call-agenda-view.test.ts", "lib/call-agenda.test.ts", "lib/call-agenda.ts", "lib/call-scene-ai.test.ts", "lib/call-scene-ai.ts", "lib/card-rows.test.ts", "lib/email.test.ts", "lib/email.ts", "lib/mail-build-plan-pdf.test.ts", "lib/mailers.tsx", "lib/meetings-attendee.test.ts", "lib/resource-email.test.ts", "lib/tavus-drift.test.ts", "scripts/tavus-pal.mjs"]
covered_digest: "v3:sha256:02427a2dd4e15d06119e7232b7097df76110b488fa1940a402ec9015081b4dbd"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 6/6
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "Live confirm round-trip in a provisioned PAL call: let Ming read back the card, speak an agreement, confirm swc_confirm_draft fires; check the live card shows the 'You confirmed' row and the next Build Plan PDF 'What you confirmed' section is non-empty."
    expected: "say = 'I've noted that you confirmed it. It's a draft, not agreed scope. Ove confirms it in writing.'; card row appears; PDF section fills; BANNED text still rejected with the blocked line."
    why_human: "Needs a provisioned PAL, a Tavus conversation and a Daily join — forbidden to automation. Code path verified statically; only live tool-call delivery is unproven."
  - test: "AI scene selection live on Vercel (OIDC, no gateway key): load a real meeting token's room on Vercel and confirm the deck order refines; hit /api/meetings/genui with an unknown 32-hex token and with rapid repeat calls for the real token."
    expected: "Real meeting refines via the model; unknown token returns the deterministic catalogue scene with no model cost; throttled repeats return a stable scene."
    why_human: "Needs the production runtime (VERCEL=1 plus enabled OIDC) and the real gateway model call. Every gate branch is unit-pinned; only live model execution is unproven."
  - test: "After a real consented call completes, inspect the delivered attendee Build Plan email headers/envelope for the Ove BCC; confirm deck/overview/card-link/recap sends carry none."
    expected: "bcc [owner] on the plan-PDF send only; owner==recipient sends carry no BCC."
    why_human: "Needs a live Resend send — forbidden to automation. Transport body is test-pinned; only actual delivery is unproven."
  - test: "Join a real room on phone (390px) and desktop (1440px): watch N-of-8 advance, the wrap-up label in the last eight minutes, 'Call time over' with no minutes line past endsAt, no overlap with video/call bar/transcript."
    expected: "Counts announce politely, the clock never announces, layout holds at both widths."
    why_human: "Needs a live Daily room and eyeballs on pixels. Semantics and copy are test-pinned."
audit_acknowledged:
  milestone: v2.1
  at: 2026-10-12
  status: human_needed
---

# Phase 27: Interactive Overlay Completion and Delivery Hardening Verification Report

**Phase Goal:** The overlay is live-ready and the call's structure is visible: a visitor's confirmation
reaches the card and the Build Plan, AI scene selection runs in production but only for a real meeting,
the attendee's Build Plan email copies Ove, the room shows the call agenda, and Ming's prompt knows the
overlays and fits Tavus's token guidance.

**Verified:** 2026-10-12 (re-verification against HEAD 6ac56ff: code read + targeted single-file vitest
runs + both dry-runs re-executed; no build or full suite per instructions)

**Status:** human_needed — every criterion is VERIFIED against the code below; the remaining items all
require a live room, a real email send, the real model call on Vercel, or a provisioned PAL, none of
which may be exercised from here. No gaps found. No regressions from later phases (22-28) or Greptile
rounds: every Phase-27-owned symbol is present at HEAD with identical contract semantics.

**Method:** goal-backward. Each ROADMAP success criterion was traced end to end in the source at HEAD.
SUMMARY.md claims were treated as pointers only; every row cites a file:line read in this session and,
where applicable, a test file executed in this session.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | swc_confirm_draft tool end to end: route (confirm-draft, x-site-key auth, readToolBody, BANNED-guarded via draft:confirmCard, say line), registration in scripts/tavus-pal.mjs, coverage in auth.test.ts, route test, tavus-drift.test.ts tool names; live card shows "You confirmed" row; Build Plan PDF "What you confirmed" fills from it | ✓ VERIFIED | Tool entry scripts/tavus-pal.mjs:750-758 (path "confirm-draft", body conversation_id+text); Tools line :253; route app/api/tavus/tools/confirm-draft/route.ts:9-24 (authorised→401, readToolBody, toolText, SAY.missing on absent conversationId, loadTool mutation draft:confirmCard with raw text, unknown reason defaults to missing, SAY.confirmed on success); SAY.confirmed convex/lib/draft.ts:51 (exact contract string); BANNED single enforcement point via mutation cleanBeat :102-106; card row LiveCompanionDraft.tsx:40 + visibleCardRows trim guard :220-224; PDF "What you confirmed" lib/build-plan-pdf.tsx:277-280, scene confirmations lib/ming-build-plan-scene.ts:109-116. Tests: route.test.ts + auth.test.ts + drift: 95/95 pass (this session). |
| 2 | GenUI gate: refineCallScene runs on key-or-Vercel; genui route calls the model only for a real card and at most once per token every few seconds; unknown/throttled returns deterministic scene, no model call; tests cover each path | ✓ VERIFIED | Predicate lib/call-scene-ai.ts:50-53 (non-blank key OR VERCEL==="1" exact); route app/api/meetings/genui/route.ts: constants 5s interval / 30s TTL / 200-entry bound, in-flight set, insertion-order eviction, clearGenuiSceneCache, card guard (card !== null && typeof object && !Array.isArray), throttle (inFlight \|\| now-last < 5000), sync stamp write before await + finally release, cache-only-model-safe-scenes, throttled-replay-or-deterministic branches. Tests: call-scene-ai.test.ts + genui route.test.ts: 60/60 pass with the 4-test batch (this session). |
| 3 | Owner BCC on the attendee Build Plan email (automatic post-call + in-call plan-pdf kind): sendEmail accepts bcc, once-only/failure-isolation unchanged, tests assert bcc on those sends only | ✓ VERIFIED | Mail.bcc?: string[] lib/email.ts:10, destructure, conditional spread (key omitted when empty); mailBuildPlanPdf lib/mailers.tsx:168-179 (ownerEmail().trim(), skipBcc on blank owner or case-insensitive owner==recipient, ...(skipBcc ? {} : { bcc: [owner] })); repo-wide bcc grep shows no other sendEmail caller passes bcc; once-only + idempotency paths byte-identical. Tests: mail-build-plan-pdf + meetings-attendee + resource-email: pass (this session, 56/56 in 4-file batch). |
| 4 | Room shows compact call agenda from checklistProgress + DISCOVERY_MINUTES: N of 8 answered, next question, time left when endsAt known; polite live-region; readable 390px/1440px; hidden with no data | ✓ VERIFIED | Builder lib/call-agenda.ts:13-39 (pure: counts/next via checklistProgress, ceiling minutesLeft, over/wrap/discovery phases, null only when draft undefined AND endsAt missing); agendaForRender :46-52 (nulls only minutesLeft pre-mount); CallAgenda.tsx: null without data, minutes line suppressed unless minutesLeft > 0 and phase !== "over", role="progressbar" + aria-valuemin/max/now, minutes outside the live region; MingRoom wiring :337-340 (buildCallAgenda from card + info.endsAt + now), compact pinned render :861, full aside render :943. Tests: call-agenda + call-agenda-view: 25/25 pass (this session). Card-row tests: card-rows 56-batch inclusion pass. |
| 5 | Prompt gains overlays section + tool line; both dry runs exit 0 at ≤ 5,000 tokens; removed lines listed; drift test passes; guardrails/objectives untouched; no provisioning | ✓ VERIFIED | overlaysSection scripts/tavus-pal.mjs:169-172 (whiteboard + floating deck + agenda; point-only-after-lookup, never claim early, never read a URL), interpolated meet-only :272 (${outbound ? "" : overlaysSection}); Tools line :253; tool-kind enum now includes sms-plan :811 (later-phase additive change, intent-preserving); re-ran here: meet exit 0 / 4,994 tokens, outbound exit 0 / 4,984 tokens (matches orchestrator figures; ±2 vs the 4,992/4,982 at phase close from the sms-plan enum addition); ## Overlays count 1 in meet, 0 in outbound; swc_confirm_draft twice in meet output (tool entry + Tools line). Drift test passes (95-batch). |
| 6 | npm test, lint and build pass; any convex/ change also passes the esbuild browser-platform bundle check | ✓ VERIFIED | Orchestrator integrated gates at 6ac56ff (no re-run per instructions): tsc exit 0, build passes, 68 files / 907 tests pass, lint 0 errors, dry runs within budget, esbuild browser-bundle check of convex files clean. Own spot-checks this session: 246/246 pass across 14 single-file vitest runs (95 + 60 + 10 + 25 + 56). Only convex/ file changed by this phase (convex/lib/draft.ts SAY line) is additive and bundle-safe. |

**Score:** 6/6 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| app/api/tavus/tools/confirm-draft/route.ts | Confirm-draft tool route wired to draft:confirmCard | ✓ VERIFIED | Exists, substantive, wired (tool path + loadTool mutation) |
| app/api/tavus/tools/confirm-draft/route.test.ts | Route tests for auth/missing/empty/blocked/success | ✓ VERIFIED | Passes in 95-batch |
| scripts/tavus-pal.mjs | swc_confirm_draft registration, Tools line, Overlays section, trimmed prompt | ✓ VERIFIED | :169-172, :253, :272, :750-758 all present at HEAD |
| convex/lib/draft.ts | SAY.confirmed say line | ✓ VERIFIED | :51 exact contract string |
| lib/call-scene-ai.ts | Exported gateway-available predicate | ✓ VERIFIED | isGatewayAvailable :50-53 |
| app/api/meetings/genui/route.ts | Card-gated, throttled model call with bounded safe-scene cache | ✓ VERIFIED | Gate, throttle, in-flight flag, 200-entry eviction, array guard all present |
| lib/email.ts | sendEmail with optional bcc | ✓ VERIFIED | :10, :39 conditional spread |
| lib/mailers.tsx | mailBuildPlanPdf passing bcc [owner] unless owner==recipient | ✓ VERIFIED | :168-179 trimmed comparison |
| lib/call-agenda.ts | Pure buildCallAgenda | ✓ VERIFIED | :13-39 + agendaForRender :46-52 |
| components/draft/CallAgenda.tsx | Presentational agenda card | ✓ VERIFIED | Null-when-no-data, minutes guard, live region, progressbar |
| components/draft/MingRoom.tsx | Agenda wiring (card prop, endsAt, renders) | ✓ VERIFIED | :337-340, :861, :943 |
| components/draft/LiveCompanionDraft.tsx | "You confirmed" row | ✓ VERIFIED | :40 ROWS entry + :220-224 trim guard |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| confirm-draft route | convex/draft.ts confirmCard | loadTool mutation with { secret, conversationId, text }; reason → SAY lines | WIRED | Raw text passes through; BANNED enforced once in cleanBeat |
| scripts/tavus-pal.mjs | lib/tavus-drift.test.ts | meetingTools gains swc_confirm_draft; --check derives; TOOL_NAMES mirrors | WIRED | Drift test passes at HEAD |
| genui route | refineCallScene | hasCard && !throttled gate; stamp-before-await + finally | WIRED | No leak path: unknown/throttled never reach the model |
| mailBuildPlanPdf | sendEmail bcc | bcc: [owner] unless skipBcc | WIRED | Only plan-PDF caller passes bcc |
| buildCallAgenda | CallAgenda via MingRoom | agendaForRender(buildCallAgenda({draft: card, endsAt, now})) | WIRED | Both render sites present |
| visibleCardRows / buildPlanScene | card + PDF | confirmed beat flows to "You confirmed" row and "What you confirmed" | WIRED | Card-rows + scene tests pass |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| confirm-draft route | text | readToolBody → toolText(args.text) → confirmCard → stored draft.confirmed | Yes | ✓ FLOWING |
| genui route | card | convexCall draft:publicCard | Yes | ✓ FLOWING |
| mailBuildPlanPdf | owner bcc | ownerEmail().trim() with skipBcc guard | Yes | ✓ FLOWING |
| CallAgenda | agenda | buildCallAgenda(checklistProgress(draft), endsAt, now) | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Meet prompt within budget | node scripts/tavus-pal.mjs --dry-run \| tail | exit 0, 4,994 tokens ≤ 5,000 | ✓ PASS |
| Outbound prompt within budget | node scripts/tavus-pal.mjs --dry-run --outbound \| tail | exit 0, 4,984 tokens ≤ 5,000 | ✓ PASS |
| Overlays meet-only | grep -c "## Overlays" on both dry-run outputs | 1 meet / 0 outbound | ✓ PASS |
| Tool registered twice (entry + Tools line) | grep -c swc_confirm_draft on meet output | 2 | ✓ PASS |
| Confirm/auth/drift tests | vitest run confirm-draft route.test + auth.test + drift | 95/95 pass | ✓ PASS |
| Scene-ai + genui + email + agenda tests | vitest run 4 files | 60/60 pass | ✓ PASS |
| Draft + agenda-view tests | vitest run draft + 2 agenda files | 10/10 + 25/25 pass | ✓ PASS |
| Mailer + card-row + attendee tests | vitest run 4 files | 56/56 pass | ✓ PASS |

### Probe Execution

No phase-declared or conventional probes apply to this phase. SKIPPED.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| OVL-01 | 27-01, 27-04 | Confirm tool + card/PDF display | SATISFIED | Criterion 1 |
| OVL-02 | 27-02 | Gateway gating + genui throttle | SATISFIED | Criterion 2 |
| OVL-03 | 27-03 | Owner BCC | SATISFIED | Criterion 3 |
| OVL-04 | 27-04 | Call agenda | SATISFIED | Criterion 4 |
| OVL-05 | 27-01 | Prompt overlays + token budget | SATISFIED | Criterion 5 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| scripts/tavus-pal.mjs | 877-922 | console.log | ℹ️ Info | Intentional --dry-run diagnostic output, not a stub handler |
| (phase files) | — | TODO/FIXME/XXX/TBD/HACK/PLACEHOLDER | None | No debt markers found |

Console.log hits are confined to the --dry-run/--check CLI reporting path of the prompt authoring
script (profile/prompt/objectives/guardrails/tools dump). Noted and accepted. CallAgenda returns null
without data by contract (hidden-when-no-data); genui deterministic-scene fallback is the specified
safe default, not a stub.

### Superseded Wording (intent judged, not gaps)

- Token counts quoted in 27-01-SUMMARY (4,992 meet / 4,982 outbound) read 4,994 / 4,984 at HEAD: the

+2-token drift comes from the later additive `sms-plan` tool-kind enum value
(scripts/tavus-pal.mjs:811). Both figures remain ≤ 5,000 and match the orchestrator's independent
measurement. Intent holds; no override needed, no gap.
- No other Phase-27 criterion text quotes counts or paths that later phases changed.

### Human Verification Required

Four live/manual checks (see frontmatter human_verification): H1 live confirm round-trip (provisioned
PAL + Daily join), H2 AI scene live on Vercel OIDC, H3 real Build Plan email BCC delivery, H4 agenda in
a live room at both viewports. Nothing here may run from this environment.

### Gaps Summary

None. All six criteria hold in the code at HEAD 6ac56ff with file:line evidence and 246/246 passing
targeted tests across 14 single-file vitest runs. No regressions from later phases or Greptile rounds.
The phase is complete pending the four live/manual checks above.

_Verified: 2026-10-12T00:00:00Z_
_Verifier: Ver27 (gsd-verifier)_
