---
phase: "37.1"
slug: "memory-identity-verification"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-13"
---

# Phase 37.1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> Sources:
> - `aimee-37.1-RESEARCH.md` `## Validation Architecture`;
> - `aimee-37.1-CONTEXT.md` D-01 to D-13;
> - `.planning/REQUIREMENTS.md` MEM-01 to MEM-04;
> - the `<automated>` verifies and threat models in `aimee-37.1-0{1,2,3}-PLAN.md`.
>
> Task IDs are `37.1-<plan>-<task>`. Threat refs are T-37.1-01 to T-37.1-14. File Exists was checked against the tree on 2026-10-13.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3 with convex-test 0.0.60. Projects: `convex` (edge-runtime, `convex/**/*.test.ts`) and `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`). No component test environment. |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run <the files the task touched>` (per-task commands in the map below) |
| **Full suite command** | `npm test` |
| **Phase gate** | `npx tsc --noEmit -p .`, `npm run lint`, `npm test`, `npm run build`, the phase-28 harness after `node shell.mjs && node build.mjs`, and `npm run preflight` |
| **Estimated runtime** | Not measured in research; record on the first run |

---

## Sampling Rate

- **After every task commit:** that task's `<automated>` verify (the command in the map row).
- **After every plan wave:** `npm test`.
- **Phase gate (before `/gsd:verify-work`):** run all of these green:
  - `npx tsc --noEmit -p .`;
  - `npm run lint`;
  - `npm test`;
  - `npm run build`;
  - the phase-28 harness: `node run.mjs`, `QA_RESIZE=1`, `QA_KEYBOARD=1`, `QA_CUES=1` and `QA_SPEECH=1`, with counts 72, 11, 12, 9 and 4 unchanged;
  - `npm run preflight`, with both prompts under 5,000 tokens.

  Never run `npx convex codegen`. Delete harness `dist/`, `results/` and `shell.html` before lint.
- **Max feedback latency:** one task-scoped vitest run per task, and the full suite per wave. Seconds were not measured in research.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 37.1-01-01 | 01 | 1 | MEM-01 (D-01, D-02, D-06) | T-37.1-01 | `book` returns a 32-hex `emailKey` distinct from `cardToken`. A new-path join with the key sets `emailVerifiedAt` before the create, and the single Tavus body carries `participant_tags` (length 1). A keyless join returns the identical `toEqual` result, with no tags and `emailVerifiedAt` unset. | convex-test | `npx vitest run convex/meetings.test.ts` (browser room tracer cases) | ✅ (extend) | ⬜ pending |
| 37.1-01-02 | 01 | 1 | MEM-01 (D-06) | T-37.1-01 | A rejoin with the key after an unverified create marks verified and creates nothing further, leaving the original body tagless. An adopted join with the key marks verified. A second correct join keeps the first `emailVerifiedAt`. Early, over and pending joins with the key never mark. | convex-test | `npx vitest run convex/meetings.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-01-02 | 01 | 1 | MEM-01 (D-06), MEM-03 | T-37.1-01, T-37.1-08 | A wrong, malformed or missing key returns a `toEqual`-identical result with `emailVerifiedAt` unset. A console spy around a failing create, stringified, contains no key. The join result never echoes the key. | convex-test | `npx vitest run convex/meetings.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-01-02 | 01 | 1 | MEM-01 (D-01, D-02, D-12) | T-37.1-03 | A repeat booking returns the same `emailKey`. A stranger's booking gets a different key. A legacy row seeded without a key stays keyless on repeat (no backfill) and never verifies for any presented key. | convex-test | `npx vitest run convex/meetings.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-01-02 | 01 | 1 | MEM-03 (D-04) | T-37.1-07 | Stringified `roomInfo` and `buildPlanForToken` results contain neither the key nor `emailVerifiedAt`. RESEARCH also lists `publicCard` in `convex/draft.test.ts`; the planner placed only these two. | convex-test | `npx vitest run convex/meetings.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-01-03 | 01 | 1 | MEM-01 (D-02) | T-37.1-04 | `emailKeyMatches` is true only for an identical valid pair. It is false for one character off, an undefined stored or presented key, uppercase, 31 or 33 characters, a `k=`-prefixed value, or the same malformed string on both sides. It pre-validates the shape, then runs the XOR loop, and never throws. | unit | `npx vitest run convex/lib/room.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-07, D-08) | T-37.1-01 | `startRoom` and `startConsentedVoice` send `participant_tags` only for `verified: true` with memory on. An absent or `false` value sends no `participant_tags` key. Memory off with `verified: true` sends none. | unit | `npx vitest run convex/lib/tavus.test.ts` | ✅ (update the two default-tags cases) | ⬜ pending |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-07) | T-37.1-01 | The summon gap: a `book` now-mode summon creates tagless on an unverified row and tagged on a seeded-verified row. A verified rejoin of an untagged conversation creates nothing further, so the conversation stays tagless for life. | convex-test | `npx vitest run convex/meetings.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-08) | T-37.1-01 | `startVoice` on an unverified meeting sends a body without `participant_tags`; a verified meeting sends tags. The voice room never marks verification. | convex-test | `npx vitest run convex/meetings.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-09) | T-37.1-02 | Writer gate at write time: `notes` returns null for an unverified meeting, with zero Hindsight fetches after `tavusEvent` plus the scheduled drain. Impersonation: an unverified meeting under the victim's email retains nothing, while the victim's verified meeting still recalls its own notes. | convex-test | `npx vitest run convex/memory.test.ts` | ✅ (fixtures W0: `emailVerifiedAt` in the default seed) | ⬜ pending |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-10) | T-37.1-01 | `visitorTag` returns null for unverified intro and voice ids, and `{ tag, id }` when verified. The wrong-secret throw stays first, and no new log line is added. | convex-test | `npx vitest run convex/draft.test.ts` | ✅ (fixtures W0: `emailVerifiedAt` in the seed and the tag-isolation inserts) | ⬜ pending |
| 37.1-01-03 | 01 | 1 | MEM-01, MEM-03 (D-03) | T-37.1-07 | `emailCardPath` gives a valid key ending `#k=<key>`. An undefined, empty, uppercase or short key returns exactly `cardPath`. No result contains `?`. | unit | `npx vitest run convex/lib/draft.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-02-01 | 02 | 2 | MEM-01, MEM-03 (D-05, D-13) | T-37.1-06 | `readEmailKey`: <br>• a valid key returns the key with strip; <br>• an empty hash or a bare `#` returns null without strip; <br>• empty, short, uppercase or `k=`-prefixed values return null with strip; <br>• other params mean no strip; <br>• a missing `#` behaves identically; <br>• a duplicated `k` uses the first value. <br><br>`takeEmailKey` calls `replaceState(null, "", pathname + search)` only when `k` is present, and touches nothing otherwise. <br><br>`stripFragment` leaves plain URLs unchanged and cuts keyed URLs at the `#`. | unit | `npx vitest run lib/meeting-link.test.ts` | ❌ W0 | ⬜ pending |
| 37.1-02-02 | 02 | 2 | MEM-01, MEM-03 (D-03, D-04) | T-37.1-07, T-37.1-08 | Booking route: <br>• fresh and repeat visitor mails carry the plain URL plus `#k=` plus the key; <br>• the reply body, the ICS content and the stringified owner argument contain neither the key nor `#k=`; <br>• the repeat body keeps its no-token assertion; <br>• a legacy book result without `emailKey` and a bad-key result both mail the plain URL; <br>• stringified error-path logs contain no key. | route | `npx vitest run app/api/meetings/route.test.ts` | ✅ (update) | ⬜ pending |
| 37.1-02-02 | 02 | 2 | MEM-03 (D-04) | T-37.1-07 | SMS and attendee PDF: the invite text, the plan text and the provider bodies carry the plain meeting path without the key. The attendee `mailPdf` `cardUrl` and the plan-SMS body contain no `#k=`. | lib | `npx vitest run lib/meetings-optin.test.ts lib/meetings-attendee.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-02-02 | 02 | 2 | MEM-03 (D-03 amended, D-04) | T-37.1-07 | In-call `send-resource`: the card, resource, overview and pdf mail arguments, the SMS provider body and the stringified sent payload carry no `#` fragment. `mailCardLink` stays plain. | route | `npx vitest run app/api/tavus/tools/send-resource/route.test.ts` | ✅ (extend) | ⬜ pending |
| 37.1-02-02 | 02 | 2 | MEM-03 (D-04) | T-37.1-07 | Sinks with no key in scope stay unchanged and green with no edits: <br>• the notify `roomUrl` payload; <br>• the owner recap's `voiceUrl`-only shape; <br>• the Convex notify and Tavus callback bodies (plan 01 suites). | route / lib | `npx vitest run app/api/meetings/notify/route.test.ts lib/recap.test.ts` | ✅ (unchanged) | ⬜ pending |
| 37.1-02-03 | 02 | 2 | MEM-01, MEM-03 (D-05, D-13) | T-37.1-06 | `LiveCompanionDraft` reads and clears the key once in its mount effect (Strict Mode guarded) and forwards it to `joinRoom` only when present; the keyless call stays token-shaped. `components/Telemetry.tsx` sets `beforeSend: stripFragment` on `<Analytics/>` and `<SpeedInsights/>`. Behaviour rests on 37.1-02-01 and the plan 01 join proofs; the live check is the dev-server smoke (Manual-Only). | type-check | `npx tsc --noEmit -p .` | ✅ (no test file; `components/Telemetry.tsx` is new source) | ⬜ pending |
| 37.1-03-01 | 03 | 3 | MEM-04 (D-11) | T-37.1-11 | The booking page (`lib/content.ts`), the confirmation email and the invite email say notes carry across calls "you join from the link in your email". The pinned fact uses the new wording. Brand stays SI, with no banned phrase. | lib | `npx vitest run lib/meeting-confirmed-email.test.ts lib/meeting-invite-email.test.ts` | ✅ (update) | ⬜ pending |
| 37.1-03-02 | 03 | 3 | MEM-04 (D-07, D-11) | T-37.1-11, T-37.1-13 | Ming's KB (`21`, `09`, `00-ming-brief`) carries the emailed-link lines and the guarded no-recall line, with no new `docs/ming` file. It still passes the venue scan, stays `BANNED`-clean and keeps the pinned index count. MEETINGS-SETUP gains "Memory needs the emailed link": the four gates, legacy rows, the summon-created untagged rooms, CALL-07 graded on Hindsight, and the mid-call residual. | static / lib | `npx vitest run lib/ming-venue.test.ts lib/ming-kb.test.ts` | ✅ (unchanged) | ⬜ pending |
| 37.1-03-02 | 03 | 3 | MEM-04 (D-11) | T-37.1-11 | No old "same email" claim survives on any surface. | static | `grep -r "with the same email" docs/ming lib/content.ts emails scripts/tavus-pal.mjs` returns no match | — | ⬜ pending |
| 37.1-03-03 | 03 | 3 | MEM-04 (D-11) | T-37.1-12 | The PAL Memory prompt line and the `memory_transparency` guardrail read "joined from the emailed link" in the shared meet and outbound text. The script suites stay green, and the budget is proven by the orchestrator's preflight run (both prompts < 5,000). | unit + gate | `npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/preflight.test.ts`, then `npm run preflight` (phase gate) | ✅ (unchanged) | ⬜ pending |
| all | 01-03 | 1-3 | MEM-01 to MEM-04 | T-37.1-05, T-37.1-10, T-37.1-14 | No new dependency: `package.json` and the lockfile have no dependency change across the phase commits. | static | `git diff 914f815 -- package.json package-lock.json` is empty | — | ⬜ pending |
| all | 01-03 | 1-3 | MEM-03 (D-13) | — | The harness URL carries no hash, so it only needs a rebuild. Scenario counts are unchanged: sweep 72, resize 11, keyboard 12, cue 9, speech 4. | browser | Phase-28 harness: `node shell.mjs && node build.mjs`, then `node run.mjs`, `QA_RESIZE=1`, `QA_KEYBOARD=1`, `QA_CUES=1` and `QA_SPEECH=1` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Rows: 24 (21 task-scoped, 1 static grep pin, 2 phase-wide).

Decision coverage:
- D-01 to D-11 and D-13 each map to at least one row above.
- D-12 (past memories are not re-keyed) adds no behaviour. Its only observable is the legacy-row case in the fourth row.

---

## Wave 0 Requirements

- [ ] `lib/meeting-link.ts` and `lib/meeting-link.test.ts` (new; table style of `lib/room-support.test.ts`): `readEmailKey`, `takeEmailKey`, `stripFragment` (MEM-01, MEM-03; task 37.1-02-01).
- [ ] `convex/memory.test.ts` fixtures: add `emailVerifiedAt` to the default `seedMeeting`, so the existing writer and round-trip cases keep proving the verified path before the D-09 gate lands (task 37.1-01-03).
- [ ] `convex/draft.test.ts` fixtures: add `emailVerifiedAt` to the seed and to the two tag-isolation inserts, so the existing recall cases keep their meaning before the D-10 gate lands (task 37.1-01-03).
- [ ] No framework install: vitest 5.0.3 and convex-test 0.0.60 are present.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Hindsight recall works across two calls joined through the emailed links. It does not work for a Join-now or different-email call. | MEM-01, MEM-02 (CALL-07) | Needs live Tavus, Resend and Hindsight, and real inboxes. No provider call is made in this phase. | Phase 40 (CALL-07). Book and join through the emailed link (`#k=`) and leave a note. Book again with the same email and join through the new emailed link: the note is recalled. Then join a call from the booking page's Join now link, and one booked with a different email: neither recalls the note. Grade on Hindsight recall, because summon-created rooms carry no native tags (D-07). |
| The room clears the hash on load, and analytics event URLs carry no fragment | MEM-03 (D-05, D-13) | Needs a real browser on a running Next.js page with the Vercel Analytics and Speed Insights scripts. There is no component test environment. | Main runs a dev-server smoke after plan 02. Open `/meeting/<cardToken>#k=<32-hex>`. Confirm `location.hash` is empty right after load and the history entry carries no fragment. Confirm the `<Analytics/>` and `<SpeedInsights/>` event payloads' `url` contain no `#`. |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency recorded
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
