---
phase: "33"
slug: "v2-0-debt-closure"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-12"
---

# Phase 33 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3 |
| **Config file** | `vitest.config.mts`: projects `convex` (edge-runtime, convex-test inlined, `convex/**/*.test.ts`) and `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`); no DOM or component project, so `components/` is not collected |
| **Quick run command** | `npx vitest run <file…>` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~10 seconds (last full run: 78 files, 1,153/1,153 passed in 9.69 s, `/tmp/phase33-w3b/test.log`) |

Other gates: `npx tsc --noEmit -p .` (excludes convex), the Convex type-check (includes convex test files), lint, the plan 02 Task 3 grep chain, and the `QA_CUES=1` / sweep / resize / keyboard QA harness. Conventions: behavioural tests only; script-scan guards only in `lib/tavus-pal-script.test.ts`; fake timers in convex tests; no live provider calls (fetch is stubbed, `TAVUS_*` keys stripped for script dry-runs).

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run <file…>`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

Requirement-level rows, mapped to the plan and task that delivered each requirement.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 33-01-01 | 01 | 1 | DEBT-01 | T-33-01-01 / T-33-01-02 | One paid conversation per meeting: the single `roomClaimedAt` lease, visitor wins, and a stale claim never clears a newer lease. Tests: the five race tests plus "opens one paid conversation when the booking summon, a sweep summon and the visitor join overlap" | unit (convex) | `npx vitest run convex/meetings.test.ts` | yes | green |
| 33-01-02 | 01 | 1 | DEBT-04 | T-33-01-05 | Owner issue carries only `result.error`; no issue and no `roomUrl` in either mail on success ("carries no owner issue when the booking result has no error") | unit (node) | `npx vitest run app/api/meetings/route.test.ts lib/meeting-confirmed-email.test.ts` | yes | green |
| 33-01-02 | 01 | 1 | DEBT-05 | — | Only notify kinds the route serves are dispatched; the removed `confirmed` kind is refused; the `failed` kind mails only the stored error | unit (convex, node) | `npx vitest run convex/meetings.test.ts app/api/meetings/notify/route.test.ts` | yes | green |
| 33-01-03 | 01 | 1 | DEBT-06 | T-33-01-03 | Voice recap sends once after transcript and analysis in either order; sweep fallback is bounded by attempts; failed claims are released | unit (convex, node) | `npx vitest run convex/meetings.test.ts app/api/meetings/notify/route.test.ts app/api/tavus/webhook/route.test.ts lib/recap.test.ts` | yes | green |
| 33-02-01 | 02 | 1 | DEBT-02 | T-33-02-01 / T-33-02-04 | Genui scenes are keyed by token, plan and chapter: in-flight, switch-back and card-stored plan changes never replay another plan's scene; `acceptGenuiScene` rejects cross-plan replies | unit (node) | `npx vitest run app/api/meetings/genui/route.test.ts lib/call-scene.test.ts` | yes | green |
| 33-02-02 | 02 | 1 | DEBT-12 | T-33-02-02 / T-33-02-03 | No cue path resolves a page outside the chapter's PDF; page counts match each deck's `/Count` | unit (node) | `npx vitest run lib/camera-deck.test.ts lib/ming-decks.test.ts` | yes | green |
| 33-02-02 | 02 | 1 | DEBT-10 | — | N/A: the video-intake Constraints and First slice lines are pinned to the catalogue, and the room-only venue is named with no calendar claim | unit (node) | `npx vitest run lib/ming-plans-docs.test.ts` | yes | green |
| 33-02-03 | 02 | 1 | DEBT-14 | — | N/A: the dead `OrbitPanels` wrapper is removed; `PanelShell`, `BrandPanel` and `PlanPanel` keep callers | static | plan 02 Task 3 verify chain (grep plus tsc, `/tmp/phase33-w2b/v02-t3.log`) | yes | green |
| 33-02-03 | 02 | 1 | DEBT-15 | — | N/A: no `ChapterStage` mention remains in the live qa-harness, components, lib, app or docs | static | plan 02 Task 3 verify chain | yes | green |
| 33-02-03 | 02 | 1 | DEBT-16 | — | N/A: frame open at 1440 and 390, frame stop, page clamp and camera-error alert driven through production handlers; full-page camera-error capture, every cue cell fails on page errors, the stop cell books its own (commit 9f6e2a2). Proof 5/5 (`/tmp/phase33-cues2/cues.log`) | harness | `QA_CUES=1 node qa-harness/run.mjs` | yes | green |
| 33-02-03 | 02 | 1 | DEBT-17 | — | N/A: every newsletter preview item is real site content (bots-vs-agents post, KanbanOS product page, the dApp post; commit 9f6e2a2) | static | plan 02 Task 3 verify chain (`grep -q bots-vs-agents`, no `production AI` in `scripts/render-emails.tsx`) | yes | green |
| 33-03-01 | 03 | 1 | DEBT-09 | T-33-03-01 | The operator README is never listed or served in any casing; the shipped corpus equals the README index (32 documents) | unit (node) | `npx vitest run lib/ming-kb.test.ts app/ming/kb/route.test.ts` | yes | green |
| 33-03-02 | 03 | 1 | DEBT-03 | — | N/A: the meet dry-run prompt carries the in-video sentence after `## Overlays`; outbound has no Overlays section; both stay within the 5,000-token budget | unit (node) | `npx vitest run lib/tavus-pal-script.test.ts` | yes | green |
| 33-03-02 | 03 | 1 | DEBT-11 | T-33-03-02 | Both dry-run profiles build no conferencing layer even with the old switches set; any live conferencing identity is drift | unit (node) | `npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts` | yes | green |
| 33-03-03 | 03 | 1 | DEBT-13 | T-33-03-03 | Tool rows compare url, method, auth name and location, parameters and required names with strict counts; the documents row de-duplicates names (`lib/tavus-drift.ts` ~238-242, 280), so a duplicated ready name is not drift but a missing or extra name is ("ignores duplicated ready names but flags a missing or extra name", commit 9f6e2a2) | unit (node) | `npx vitest run lib/tavus-drift.test.ts` | yes | green |
| 33-04-01 | 04 | 2 | DEBT-08 | T-33-04-01 | Every draft mutation that stores visitor or model text cleans or restricts it itself: `notePreference` refuses a channel outside the shared `PREFERENCE_CHANNELS` (`convex/lib/draft.ts:12-16`, `convex/draft.ts:185`) with `{ ok:false, reason:"channel" }` ("refuses an unknown preference channel and stores nothing", commit 9f6e2a2); split text refused in any part; no checklist mutation or stored field | unit (convex) | `npx vitest run convex/draft.test.ts` | yes | green |
| 33-04-02 | 04 | 2 | DEBT-07 | T-33-04-02 / T-33-04-03 | Each visitor's recall tag stays apart and stable; the route asks Hindsight only for its own conversation's tag and fails closed without calling Hindsight when the lookup errors or resolves nothing | unit (convex, node) | `npx vitest run convex/draft.test.ts app/api/tavus/tools/recall-hindsight/route.test.ts` | yes | green |

*Status: pending · green · red · flaky*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| `MingRoom.tsx` calls `acceptGenuiScene` with `activePlanId` to reject stale genui replies | DEBT-02 | Vitest has only the `node` and `convex` projects, with no DOM environment, and the harness does not drive a mismatched genui reply. Covered meanwhile by tsc and the predicate unit test | In a live room, switch plans while a genui call is in flight and confirm the earlier plan's scene is not shown |
| docs/ming 09 and 27 match the in-video prompt wording | DEBT-03 | Documentation review; doc 09 itself says the token figure drifts, so no test pins it (doc 09 states 4,987/4,979 tokens; `budget-meet.log` prints 4,987) | Compare docs/ming 09 and 27 against the meet and outbound `--dry-run` prompts |
| BookingFlow's done card shows no `meetUrl` | DEBT-04 | `components/booking/BookingFlow.tsx` is a client component outside the vitest include globs (no DOM project); only tsc and the route contract test cover it | Complete a booking in the browser and confirm the done card shows no meeting link |
| Real Hindsight recall scoped to the visitor tag | DEBT-07 | Needs the Hindsight env vars plus a memory writer; dormant by design, deferred to the Live launch | With Hindsight configured, recall for two visitors and confirm each sees only memories under their own tag |
| Stale README document removed from the live Tavus knowledge base | DEBT-09 | Needs live Tavus calls; out of scope for this phase (Live launch re-provisioning) | Delete the README document in Tavus, then confirm the live document list matches `/ming/kb` |
| Live meet PAL carries no conferencing layer | DEBT-11 | Needs live Tavus calls; out of scope for this phase (Live launch re-provisioning) | Run the PAL update to PATCH away the live conferencing layer, then confirm with `--check` |
| `--check` against real Tavus tool and document payloads | DEBT-13 | Needs live `GET /v2/pals/{id}/tools` and `/v2/documents` responses; out of scope for this phase (Live launch re-provisioning) | Run `node scripts/tavus-pal.mjs --check` against the live PAL and confirm no false drift |
| WARNING: doc 07 video-intake "Outcome" wording ("an agent joins the meeting", "the meeting link") is unpinned | DEBT-10 | `lib/ming-plans-docs.test.ts` pins only the Constraints and First slice lines | Review doc 07's video-intake Outcome wording against the room-only venue |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-12

---

## Validation Audit 2026-10-12

| Metric | Count |
|---|---|
| Gaps found | 11 |
| Resolved | 11 |
| Escalated | 0 |

Gaps: DEBT-01, 02, 03, 04, 05, 07, 08, 09, 11, 12 and 13. Nine were resolved by nyquist tests and two (DEBT-08, DEBT-13) by implementation fixes in commit 9f6e2a2. Already covered: DEBT-06, 10, 14, 15, 16 and 17. Full suite 1,153/1,153 (`/tmp/phase33-w3b/test.log`).
