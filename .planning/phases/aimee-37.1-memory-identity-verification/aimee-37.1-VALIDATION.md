---
phase: "37.1"
slug: "memory-identity-verification"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-13"
---

# Phase 37.1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> Sources:
> - `aimee-37.1-RESEARCH.md` `## Validation Architecture`;
> - `aimee-37.1-CONTEXT.md` D-01 to D-13;
> - `.planning/REQUIREMENTS.md` MEM-01 to MEM-04;
> - the `<automated>` verifies in `aimee-37.1-0{1,2,3}-PLAN.md`;
> - the threat register in `aimee-37.1-SECURITY.md` (T-37.1-01 to T-37.1-14, all closed);
> - `aimee-37.1-REVIEW.md` IN-02 and IN-03.
>
> Task IDs are `37.1-<plan>-<task>`. The code commits are 20b0375, dfdf42b, bb160e5 and d63d1c4 (the review and security follow-ups).
>
> Evidence:
> - `/tmp/v371-validation-evidence.txt`: a verbose vitest run at d63d1c4 of the 13 phase suites. 307/307 pass, 2.02 s.
> - `/tmp/v22-m371d/`: the full gate at d63d1c4.
>   - `test.log`: 83 files, 1,330/1,330 tests, 10.01 s.
>   - tsc and build: green.
>   - lint: 0 errors.
>   - Convex type-check: "1 (baseline 1)", so no new error.
>   - Harness at exact counts, each with errors 0 and every scenario passing: `results.json` sweep 72, `resize.json` 11, `keyboard.json` 12, `cue.json` 9, `speech.json` 4.
> - `/tmp/v22-preflight-371.log`: `npm run preflight` exit 0, gated commit dfdf42b plus plan 03.
>   - "ok dry-run meet: about 4990 tokens"
>   - "ok dry-run voice: about 4982 tokens"
>   - "Tests 1328 passed (1328)"
>   - "ok build"
> - Main's browser checks (Manual-Only row 2):
>   - a Chrome smoke on the real `LiveCompanionDraft` from the phase-28 bundle;
>   - a dev-server telemetry check.
> - Read-only re-checks in this pass, on 2026-10-13:
>   - the "with the same email" grep returns no match;
>   - `git diff 914f815 -- package.json package-lock.json` is empty.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.3 with convex-test 0.0.60. Projects: `convex` (edge-runtime, `convex/**/*.test.ts`) and `node` (`lib/**/*.test.ts`, `app/**/*.test.ts`). No component test environment. |
| **Config file** | `vitest.config.mts` |
| **Quick run command** | `npx vitest run <the files the task touched>`. Per-task commands are in the map below. |
| **Full suite command** | `npm test` |
| **Phase gate** | `npx tsc --noEmit -p .`, `npm run lint`, `npm test`, `npm run build`, the phase-28 harness after `node shell.mjs && node build.mjs`, and `npm run preflight` |
| **Estimated runtime** | Measured. Phase suites: 2.02 s (13 files, 307 tests). Full suite: 10.01 s (83 files, 1,330 tests). |

---

## Sampling Rate

- **After every task commit:** that task's `<automated>` verify, which is the command in its map row.
- **After every plan wave:** `npm test`.
- **Phase gate (before `/gsd:verify-work`):** run all of these green:
  - `npx tsc --noEmit -p .`;
  - `npm run lint`;
  - `npm test`;
  - `npm run build`;
  - the phase-28 harness: `node run.mjs`, `QA_RESIZE=1`, `QA_KEYBOARD=1`, `QA_CUES=1` and `QA_SPEECH=1`, with counts 72, 11, 12, 9 and 4;
  - `npm run preflight`, with both prompts under 5,000 tokens.

  Never run `npx convex codegen`. Delete harness `dist/`, `results/` and `shell.html` before lint.

  Done: the full gate is green at d63d1c4, and preflight is green with meet at 4,990 and voice at 4,982 tokens. The final pre-ship preflight is run by Main.
- **Max feedback latency:** 2.02 s for the phase suites; 10.01 s for the full suite.

---

## Per-Task Verification Map

Test titles are quoted verbatim. Unless a row says otherwise, they come from `/tmp/v371-validation-evidence.txt`. Suites outside that 13-file run passed in the full gate (`/tmp/v22-m371d/test.log`, 1,330/1,330); their titles were read from source.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 37.1-01-01 | 01 | 1 | MEM-01 (D-01, D-02, D-06) | T-37.1-01 | `book` returns a 32-hex `emailKey` distinct from `cardToken`. A new-path join with the key sets `emailVerifiedAt` before the create, and the single Tavus body carries `participant_tags`. A keyless join returns the identical `toEqual` result, with no tags and `emailVerifiedAt` unset. | convex-test | `convex/meetings.test.ts` > browser room: "mints a 32-hex emailKey distinct from cardToken and reuses it on repeat"; "verifies the meeting on a keyed new-path join with tags on the single create"; "leaves a keyless new-path join untagged with an identical result and no mark"; "opens a captioned room inside the window and leaves the scheduled summon with nothing to do" (the flipped `:1576` keyed join) | ✅ | ✅ green |
| 37.1-01-02 | 01 | 1 | MEM-01 (D-06) | T-37.1-01 | Rejoin, adopted and idempotency: <br>• a keyed rejoin after an unverified create marks verified and creates nothing further; <br>• a keyed adopted join marks verified; <br>• a second correct join keeps the first `emailVerifiedAt`; <br>• early, over and lease-pending joins never mark. | convex-test | `convex/meetings.test.ts` > browser room: "marks verified on a keyed rejoin of an untagged summon room without creating again"; "marks verified on a keyed adopted join without creating again"; "keeps the first emailVerifiedAt on a second verified join"; "never marks on early, over or lease-pending joins" | ✅ | ✅ green |
| 37.1-01-02 (IN-02, d63d1c4) | 01 | 1 | MEM-01 (D-06) | T-37.1-01 | Uncertain-lookup pending: on the adopted path, the claim-time mark lands before `findRoom`. A keyed join whose reconcile lookup fails returns `pending`, and the mark stays set. The mark rests on proof of the key, not on join success, and the eventual post-lease create carries tags. | convex-test | `convex/meetings.test.ts` > browser room: "keeps the claim-time mark when an uncertain lookup fails" | ✅ | ✅ green |
| 37.1-01-02 | 01 | 1 | MEM-01 (D-06), MEM-03 | T-37.1-01, T-37.1-08 | A wrong, malformed or missing key returns a `toEqual`-identical result with `emailVerifiedAt` unset. A console spy around a failing keyed create, stringified, contains no key. | convex-test | `convex/meetings.test.ts` > browser room: "treats a wrong, malformed or missing key like no key with an identical result"; "never logs the key when a keyed create fails" | ✅ | ✅ green |
| 37.1-01-02 | 01 | 1 | MEM-01 (D-01, D-02, D-12) | T-37.1-03 | A repeat booking returns the same key. A stranger's booking gets a different key. A legacy row seeded without a key stays keyless on repeat (no backfill) and never verifies. | convex-test | `convex/meetings.test.ts` > browser room: "mints a 32-hex emailKey distinct from cardToken and reuses it on repeat"; "gives a stranger a different key and leaves a legacy repeat keyless and unverifiable" | ✅ | ✅ green |
| 37.1-01-02 | 01 | 1 | MEM-03 (D-04) | T-37.1-07 | Public token queries and join results never carry `emailKey` or `emailVerifiedAt`. This covers `roomInfo` and `buildPlanForToken`, and also `publicCard`, which closes the draft's RESEARCH note. | convex-test | `convex/meetings.test.ts` > browser room: "keeps emailKey and emailVerifiedAt out of public token queries and join results"; `convex/draft.test.ts` > draft card: "keeps emailKey and emailVerifiedAt out of the public card" | ✅ | ✅ green |
| 37.1-01-03 | 01 | 1 | MEM-01 (D-02) | T-37.1-04 | `emailKeyMatches` is true only for an identical valid pair. It shape-checks both sides before the XOR loop and never throws. | unit | `convex/lib/room.test.ts` > emailKeyMatches: "matches an identical pair"; "rejects a key that differs by one character"; "rejects an absent stored or presented key"; "rejects malformed shapes on either side" | ✅ | ✅ green |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-07, D-08) | T-37.1-01 | `startRoom` and `startConsentedVoice` send `participant_tags` only for `verified: true` with memory on. An absent or `false` value sends no `participant_tags` key, and memory off sends none. | unit | `convex/lib/tavus.test.ts`: <br>• startRoom: "creates the intro call without a meeting URL, with live captions on and nothing recorded" (verified fixture, asserts the tags); "omits participant_tags for an unverified meeting"; "omits participant_tags when TAVUS_MEMORY is off"; <br>• startConsentedVoice: "sends participant_tags for a verified meeting"; "omits participant_tags for an unverified meeting"; "omits participant_tags when TAVUS_MEMORY is off". | ✅ | ✅ green |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-07) | T-37.1-01 | The summon gap: the summon creates tagless on an unverified row and tagged on a verified row. A verified rejoin of an untagged conversation creates nothing further. | convex-test | `convex/meetings.test.ts` > browser room: "summons tagless for an unverified row and tagged for a verified row"; "marks verified on a keyed rejoin of an untagged summon room without creating again" | ✅ | ✅ green |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-08) | T-37.1-01 | `startVoice` sends tags only for a verified meeting, and the voice room never marks verification. | convex-test | `convex/meetings.test.ts` > browser room: "sends voice tags only for a verified meeting" | ✅ | ✅ green |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-09) | T-37.1-02 | The writer gate applies at write time. An unverified meeting retains nothing and logs nothing new. An impersonator's call under the victim's email retains nothing, while the victim's verified meeting still recalls its own notes. | convex-test | `convex/memory.test.ts` > memory writer: "retains nothing for an unverified meeting and logs nothing new"; "retains nothing for an impersonator call while the verified meeting recalls its notes"; "retains one POST per surviving bank with tag, document id and unset timestamp" (verified default seed) | ✅ | ✅ green |
| 37.1-01-03 | 01 | 1 | MEM-02 (D-10) | T-37.1-01 | `visitorTag` returns null for unverified intro and voice ids, and the tag when verified. | convex-test | `convex/draft.test.ts` > draft card: "returns null for an unverified meeting on either conversation id"; "resolves the same visitor tag through either conversation id"; "keeps each visitor's recall tag apart and the same visitor's tag stable across meetings" | ✅ | ✅ green |
| 37.1-01-03 | 01 | 1 | MEM-01, MEM-03 (D-03) | T-37.1-07 | `emailCardPath`: a valid key ends `#k=<key>`. A missing or malformed key falls back to exactly `cardPath`, and no result contains a query string. | unit | `convex/lib/draft.test.ts` > emailCardPath: "keys a valid key into the fragment"; "falls back to the plain path for missing or malformed keys"; "never emits a query string" | ✅ | ✅ green |
| 37.1-01-03 (IN-03, d63d1c4) | 01 | 1 | MEM-03 (D-03, D-04) | T-37.1-07 | A malformed token with a valid key falls back to the plain path. A live key is never mailed on a dead link. | unit | `convex/lib/draft.test.ts` > emailCardPath: "falls back to the plain path for a malformed token" | ✅ | ✅ green |
| 37.1-02-01 | 02 | 2 | MEM-01, MEM-03 (D-05, D-13) | T-37.1-06 | `readEmailKey`, `takeEmailKey` and `stripFragment`: <br>• a valid key is returned; <br>• an empty or bare hash is absent and not stripped; <br>• a malformed value is present, returns null and is cleared; <br>• other params are ignored; <br>• a missing `#` parses the same; <br>• the first `k` wins; <br>• `replaceState` keeps the path and search, and runs only when `k` is present; <br>• keyed URLs are cut at the `#`. | unit | `lib/meeting-link.test.ts`: <br>• readEmailKey: "returns the key when k carries a valid value"; "returns absent without strip for an empty or bare hash"; "marks present with a null key for malformed values"; "ignores other parameters"; "parses the same with or without the hash mark"; "takes the first value when k repeats"; <br>• takeEmailKey: "returns the key and clears the fragment with the live path and search"; "clears a malformed k without returning it"; "touches nothing when k is absent"; <br>• stripFragment: "leaves a plain URL untouched"; "cuts a keyed URL at the hash". | ✅ (W0, created) | ✅ green |
| 37.1-02-02 | 02 | 2 | MEM-01, MEM-03 (D-03, D-04) | T-37.1-07, T-37.1-08 | Booking route: <br>• the fresh and repeat visitor mails carry the plain URL plus `#k=` and the key; <br>• the reply and the owner mail stay plain; <br>• the repeat reply is the honeypot body; <br>• the ICS content stays plain; <br>• a legacy or malformed key mails the plain link; <br>• the error-path logs carry no key. | route | `app/api/meetings/route.test.ts` > POST /api/meetings booking contract: "keys the visitor mail while the reply and owner mail stay plain"; "withholds the card link on a repeat booking but still emails it to the booking address"; "keeps the ICS description and url plain on a scheduled booking"; "mails the plain link for a legacy result without a key and for a malformed key"; "logs no key on the error path" | ✅ | ✅ green |
| 37.1-02-02 | 02 | 2 | MEM-03 (D-04) | T-37.1-07 | SMS and attendee PDF: <br>• the invite text and the plan-SMS body carry the plain path without the key; <br>• the attendee `mailPdf` `cardUrl` has no `#k=`. | lib | <br>• `lib/meetings-optin.test.ts` > sendInviteText: "texts the stored phone once after YES and confirms the claim" (`not.toContain(KEY)`); <br>• `lib/meetings-attendee.test.ts` > sendAttendeePdf: "sends once on first claim and confirms the sent marker" (`cardUrl` without `#k=`); <br>• `lib/meetings-attendee.test.ts` > sendAttendeePdf plan link text: "texts the plan link after email success and records the sent marker" (`not.toContain(KEY)`). | ✅ | ✅ green |
| 37.1-02-02 | 02 | 2 | MEM-03 (D-03 amended, D-04) | T-37.1-07 | In-call `send-resource`: every mail argument and the SMS provider body carry no `#` fragment and no key. `mailCardLink` stays plain. | route | `app/api/tavus/tools/send-resource/route.test.ts`: <br>• POST /api/tavus/tools/send-resource: "keeps every in-call mail link plain even when the contact carries a key"; "emails the draft notes link, and fails when no card link exists"; <br>• … sms kinds: "texts the plan PDF link once for sms-plan, then refuses the duplicate". | ✅ | ✅ green |
| 37.1-02-02 | 02 | 2 | MEM-03 (D-04) | T-37.1-07 | Sinks with no key in scope stay unchanged: the notify payload and the owner recap. | route / lib | Full gate, 1,330/1,330 at d63d1c4: <br>• `app/api/meetings/notify/route.test.ts` > POST /api/meetings/notify attendee kinds: "keeps the owner recap kind exactly as before"; "dispatches optin-sms and invite-sms to the double opt-in senders"; <br>• `lib/recap.test.ts` > recapEmail: "uses the Tavus analysis when there is one"; <br>• `lib/recap.test.ts` > voiceRecapEmail: "renders the audio-only follow-up line and title". | ✅ | ✅ green |
| 37.1-02-03 | 02 | 2 | MEM-01, MEM-03 (D-05, D-13) | T-37.1-06 | `LiveCompanionDraft` reads and clears the key once, with a Strict Mode guard, and forwards it to `joinRoom` only when present. `components/Telemetry.tsx` sets `beforeSend: stripFragment` on `<Analytics/>` and `<SpeedInsights/>`. | type-check + browser | `npx tsc --noEmit -p .` (green in `/tmp/v22-m371d/tsc.log`), plus the Manual-Only dev-server smoke (row 2, done) | ✅ | ✅ green |
| 37.1-03-01 | 03 | 3 | MEM-04 (D-11) | T-37.1-11 | The confirmation and invite emails say notes carry across calls "you join from the link in your email". The pinned fact uses the new wording. | lib | <br>• `lib/meeting-confirmed-email.test.ts` > MeetingConfirmed honesty copy: "states the five honesty facts in scheduled mode"; "states the five honesty facts in now mode" (facts include "link in your email"); <br>• `lib/meeting-invite-email.test.ts` > MeetingInvite render: "links the /meeting/<token> room with a join button, agenda, phone line and draft note" (`toContain("link in your email")`). | ✅ | ✅ green |
| 37.1-03-01 | 03 | 3 | MEM-03, MEM-04 (D-11) | T-37.1-01 | The email "ignore" line pins. Both visitor emails keep "Didn't book this call? Ignore this email and don't join it.", so a victim who receives a keyed link for a booking they did not make is told not to join, and so not to verify it. | lib | <br>• `lib/meeting-confirmed-email.test.ts` > MeetingConfirmed honesty copy: "states the five honesty facts in scheduled mode" (`toContain("book this call")`); <br>• `lib/meeting-invite-email.test.ts` > MeetingInvite render: "links the /meeting/<token> room with a join button, agenda, phone line and draft note" (`toContain("book this call")`). | ✅ | ✅ green |
| 37.1-03-02 | 03 | 3 | MEM-04 (D-07, D-11) | T-37.1-11, T-37.1-13 | The KB (`21`, `09`, `00-ming-brief`) carries the emailed-link lines, with no new `docs/ming` file. The venue scan and the pinned index count still pass. MEETINGS-SETUP grades CALL-07 on Hindsight (`MEETINGS-SETUP.md:143`). | static / lib | Full gate, 1,330/1,330 at d63d1c4: <br>• `lib/ming-venue.test.ts` > ming venue wording (D-11): "scans every knowledge document"; "names no stale intro-call venue"; <br>• `lib/ming-kb.test.ts` > shipped knowledge base corpus: "serves exactly the documents the operator README indexes, and never the README itself". | ✅ | ✅ green |
| 37.1-03-02 | 03 | 3 | MEM-04 (D-11) | T-37.1-11 | No old "same email" claim survives on any surface. | static | `grep -r "with the same email" docs/ming lib/content.ts emails scripts/tavus-pal.mjs` returns no match (re-read 2026-10-13) | — | ✅ green |
| 37.1-03-03 | 03 | 3 | MEM-04 (D-11) | T-37.1-12 | The PAL Memory prompt line and the `memory_transparency` guardrail read "joined from the emailed link" (`scripts/tavus-pal.mjs:274,575`). Both prompts stay under 5,000 tokens. | unit + gate | <br>• `lib/tavus-pal-script.test.ts`: "keeps both dry-run prompts under the 5,000-token budget"; <br>• `lib/preflight.test.ts`: "parses the token count from the budget line"; <br>• `lib/tavus-drift.test.ts`: "reports every field ok when the live PAL matches"; <br>• `npm run preflight`: "ok dry-run meet: about 4990 tokens", "ok dry-run voice: about 4982 tokens" (`/tmp/v22-preflight-371.log`). | ✅ | ✅ green |
| all | 01-03 | 1-3 | MEM-01 to MEM-04 | T-37.1-05, T-37.1-10, T-37.1-14 | No new dependency. | static | `git diff 914f815 -- package.json package-lock.json` is empty (re-read 2026-10-13; SECURITY records the same) | — | ✅ green |
| all | 01-03 | 1-3 | MEM-03 (D-13) | — | The harness needs only a rebuild, and its counts are unchanged. | browser | `/tmp/v22-m371d/`: `results.json` 72, `resize.json` 11, `keyboard.json` 12, `cue.json` 9 and `speech.json` 4, each with errors 0 and every scenario passing | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Rows: 27. Green: 27. Gaps: none.

The 27 rows are:
- the 24 draft rows;
- IN-02 (the uncertain-lookup pending case);
- IN-03 (the malformed-token case);
- the email "ignore" line pins.

D-12 (past memories are not re-keyed) has no behaviour of its own. Its observable is the legacy-row case in row 5.

---

## Wave 0 Requirements

- [x] `lib/meeting-link.ts` and `lib/meeting-link.test.ts`: 11 passing cases for `readEmailKey`, `takeEmailKey` and `stripFragment`. Landed in 37.1-02-01.
- [x] `convex/memory.test.ts` fixtures: `emailVerifiedAt` added to the default `seedMeeting`, so the existing writer cases still prove the verified path. Landed in 37.1-01-03.
- [x] `convex/draft.test.ts` fixtures: `emailVerifiedAt` added to the seed and the tag-isolation inserts. Landed in 37.1-01-03.
- [x] No framework install. The dependency diff against 914f815 is empty.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Hindsight recall works across two calls joined through the emailed links. It does not work for a Join-now call or a call booked with a different email. | MEM-01, MEM-02 (CALL-07) | Needs live Tavus, Resend and Hindsight, and real inboxes. No provider call is made in this phase. | Phase 40 (CALL-07). Book and join through the emailed link (`#k=`) and leave a note. Book again with the same email and join through the new emailed link: the note is recalled. Then join a call from the booking page's Join now link, and one booked with a different email: neither recalls the note. Grade on Hindsight recall, because summon-created rooms carry no native tags (D-07, `MEETINGS-SETUP.md:143`). |
| The room clears the hash on load, and analytics event URLs carry no fragment | MEM-03 (D-05, D-13) | Needs a real browser on a running Next.js page with the Vercel Analytics and Speed Insights scripts. There is no component test environment. | **Done (Main, 2026-10-13).** <br>• Chrome smoke on the real `LiveCompanionDraft` (phase-28 bundle): valid and malformed `#k=` are cleared, the query string is kept, an unrelated fragment is kept, and there are no page errors. <br>• Dev-server telemetry check: Analytics logged "Event transformed by `beforeSend`", with the view URL `/book` carrying no fragment. <br>• The Speed Insights `BeforeSendEvent` type carries `url`, which `stripFragment` rewrites, as the `lib/meeting-link.test.ts` stripFragment cases show. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies. All nine tasks in plans 01 to 03 carry an `<automated>` verify.
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags (`vitest run`, `node run.mjs`, `npm run preflight`)
- [x] Feedback latency measured: 2.02 s for the phase suites, 10.01 s for the full suite
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-13
