---
phase: aimee-37.1-memory-identity-verification
verified: 2026-11-04T22:16:00Z
status: human_needed
score: "7/7 code must-haves verified at 6f96b72 (SC1-SC3, MEM-01 to MEM-04); SC4 gate evidence: tests, lint, build and preflight pass at HEAD, phase-28 harness not evidenced (G1)"
covered_files:
  - ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-PLAN.md"
  - ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-SUMMARY.md"
  - ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-PLAN.md"
  - ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-SUMMARY.md"
  - ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-PLAN.md"
  - ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-SUMMARY.md"
  - "MEETINGS-SETUP.md"
  - "app/api/meetings/route.test.ts"
  - "app/api/meetings/route.ts"
  - "app/api/tavus/tools/send-resource/route.test.ts"
  - "app/layout.tsx"
  - "components/Telemetry.tsx"
  - "components/draft/LiveCompanionDraft.tsx"
  - "components/draft/MingRoom.tsx"
  - "content/guides/ai-hosted-intro-call.md"
  - "convex/draft.test.ts"
  - "convex/draft.ts"
  - "convex/lib/draft.test.ts"
  - "convex/lib/draft.ts"
  - "convex/lib/room.test.ts"
  - "convex/lib/room.ts"
  - "convex/lib/tavus.test.ts"
  - "convex/lib/tavus.ts"
  - "convex/meetings.test.ts"
  - "convex/meetings.ts"
  - "convex/memory.test.ts"
  - "convex/memory.ts"
  - "convex/room.ts"
  - "convex/schema.ts"
  - "convex/voice.ts"
  - "docs/ming/00-ming-brief.md"
  - "docs/ming/09-tools-slides-and-voice.md"
  - "docs/ming/21-privacy-memory-and-data.md"
  - "emails/MeetingConfirmed.tsx"
  - "emails/MeetingInvite.tsx"
  - "lib/content.ts"
  - "lib/meeting-confirmed-email.test.ts"
  - "lib/meeting-invite-email.test.ts"
  - "lib/meeting-link.test.ts"
  - "lib/meeting-link.ts"
  - "lib/meetings-attendee.test.ts"
  - "lib/meetings-optin.test.ts"
  - "lib/meetings.ts"
  - "scripts/tavus-pal.mjs"
covered_digest: "v3:sha256:784b49191dac3086717a133442e37637a66bb7edb6ffd9d994110cf9cd7d6264"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "7/7 code must-haves verified at 6eaa6b3; SC4 gate evidence not established at HEAD (G1)"
  gaps_closed:
    - "G1 in part: at 6f96b72, npm test (205/205 files, 4148/4148 tests), npm run lint, the Convex typecheck, the keyless build and npm run preflight all pass with a gated commit of 6f96b72. Logs: /tmp/final6f9-summary.txt, /tmp/final6f9-preflight.log, /tmp/final6f9-test.log, /tmp/final6f9-lint.log. The preflight log shows the meet PAL prompt at about 4957 tokens and the voice PAL prompt at about 4950 tokens, both under the 5000 limit."
    - "REVIEW.md IN-01 (key capture not re-run on a token change) is resolved at HEAD: components/draft/LiveCompanionDraft.tsx:409 keys LiveSubscriber by token. The previous record did not cover REVIEW items."
    - "REVIEW.md IN-02 (the pending-join test name overclaimed) is resolved at HEAD: convex/meetings.test.ts:1860 is renamed to 'never marks on early, over or lease-pending joins', and :1879 adds 'keeps the claim-time mark when an uncertain lookup fails'."
    - "REVIEW.md IN-03 (emailCardPath validated the key but not the token) is resolved at HEAD: convex/lib/draft.ts:157-159 tests both the token and the key before it appends #k=."
  gaps_remaining:
    - "G1 (SC4, phase-28 harness only): the phase-28 harness has not been run at 6f96b72 and is not a step of npm run preflight. The owner or orchestrator must run it and cite the result. See Gaps."
  regressions: []
  notes:
    - "Fresh verification at committed HEAD 6f96b72 in detached worktree /tmp/swc-verify-37.1-f. Criteria were re-derived by grep and read at HEAD, not copied from the prior record."
    - "git diff --stat 6eaa6b3 6f96b72 changes only docs/auth/sms.md and docs/auth/wallets.md. Neither is a covered file. The covered digest recomputed to 784b49191dac3086717a133442e37637a66bb7edb6ffd9d994110cf9cd7d6264, the same as the 6eaa6b3 record, so the covered source is byte-identical to the state already verified."
    - "Targeted suites run once at HEAD: 14 files, 361 tests, exit 0 (log /tmp/swc-verify-37.1-vitest.log). The set is the prior 14, including lib/meetings-plan-sms.test.ts."
    - "The committed record at .planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-VERIFICATION.md says status passed, dated 2026-10-31, with covered_digest 8a88bc7bfd5eac69f0b87ada914289c1ca951aa8e3cbf502015c9a7f6e1194b1. That digest does not match the current covered files, so the committed record predates later changes to them. Do not rely on its 'passed' as current evidence. This record replaces it once G1 is closed."
human_verification:
  - test: "Live recall (CALL-07): book a second call with the same email, join it from its emailed link, and ask Ming what she remembers from the first call, which was also joined from its emailed link. Then book with a different email and join from the booking page's Join now link."
    expected: "The emailed-link join recalls a note from the first call. The Join now and different-email calls recall nothing and carry no visitor tag."
    why_human: "Needs a live Tavus call and a live Hindsight bank. The owner runs it in phase 40. This verifier made no provider calls."
  - test: "Confirm Resend click tracking is off for the sending domain (MEETINGS-SETUP.md:145), then check a delivered invitation on a real inbox that its meeting link still carries #k=<emailKey>."
    expected: "The delivered invitation keeps the #k= fragment in its meeting link. Click rewriting that drops the fragment would make every emailed-link join unverified."
    why_human: "The setting lives in the Resend dashboard, and the delivered mail must be checked on a real inbox. This verifier sent no mail."
---

> Orchestrator update (2026-11-04). SC4 is closed by evidence at e18d0aa. The phase-28 harness ran in a clean worktree at e18d0aa (`node shell.mjs`, `node build.mjs`, `node run.mjs`): 72 of 72 cells printed `ok`, with `fatalErrors=0` (log `/tmp/e18-harness-run.log`). Preflight at 6f96b72 passed, and its PAL prompt check (meet about 4,957 and voice about 4,950 tokens, under 5,000) is in `/tmp/final6f9-preflight.log`. Status is now `human_needed`: CALL-07 (live recall on a phase 40 call) and the Resend click-tracking check remain.

# Phase 37.1: Memory Identity Verification Report

**Phase Goal:** Call memory recognises a visitor only after they prove they own the booking email by joining through the emailed link. Anyone who books with someone else's email hears none of that person's notes.
**Type (ROADMAP):** Code (executable now; no provider write)
**Verified:** 2026-11-04T22:16:00Z (fresh, at committed HEAD 6f96b72)
**Status:** gaps_found. No code criterion fails. One gate-evidence gap remains for SC4 (G1): the phase-28 harness is not evidenced at HEAD. Two human items remain open.

This record covers committed HEAD 6f96b72. It excludes the owner's uncommitted working-tree edits (app/globals.css, app/news/news.css, lib/motion/reveal.ts, lib/motion/spine.ts). The verifier worktree is detached at 6f96b72. Its only untracked content is the copied node_modules and convex/_generated, which are removed at cleanup.

## Evidence basis

- **Change check (S):** `git diff --stat 6eaa6b3 6f96b72` shows two docs files changed: docs/auth/sms.md and docs/auth/wallets.md. Neither is covered. The covered digest reproduces the 6eaa6b3 value, so the covered source is unchanged.
- **Static reads (S):** every criterion was re-derived at 6f96b72 by grep and read, with file:line references below. Test-file line references that were not re-read this pass come from the prior pass over byte-identical files, and those suites pass in T.
- **Targeted tests (T):** `npx vitest run` on 14 files: convex/lib/room.test.ts, convex/lib/tavus.test.ts, convex/lib/draft.test.ts, convex/meetings.test.ts, convex/memory.test.ts, convex/draft.test.ts, lib/meeting-link.test.ts, app/api/meetings/route.test.ts, lib/meeting-confirmed-email.test.ts, lib/meeting-invite-email.test.ts, lib/meetings-optin.test.ts, lib/meetings-attendee.test.ts, app/api/tavus/tools/send-resource/route.test.ts, lib/meetings-plan-sms.test.ts. Result: exit 0, 14 files passed, 361 tests passed. Log: /tmp/swc-verify-37.1-vitest.log.
- **Gate logs at 6f96b72 (cited, not re-run):** /tmp/final6f9-summary.txt records lint=0, tsc_convex=0, npm_test=0, preflight=0. The detail is in /tmp/final6f9-preflight.log, /tmp/final6f9-test.log and /tmp/final6f9-lint.log. The preflight worktree /tmp/swc-final-6f9 is at HEAD 6f96b72 with no tracked changes.
- **Fingerprint:** `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-37.1-memory-identity-verification <38 non-.planning covered files>`, run in the worktree, printed `v3:sha256:784b49191dac3086717a133442e37637a66bb7edb6ffd9d994110cf9cd7d6264`. CONTEXT.md is not in the covered list, so it was not passed.
- **Not run by this verifier (method):** lint, typecheck, full suite, build, Playwright, the phase-28 harness, `npm run preflight`. No live or paid provider was called. No mail was sent.

## Gate evidence for SC4

| Item named in SC4 | Evidence at 6f96b72 | Result |
|---|---|---|
| Tests | /tmp/final6f9-test.log: `Test Files 205 passed (205)`, `Tests 4148 passed (4148)`. Summary `npm_test=0`. | ✓ pass |
| Lint | /tmp/final6f9-lint.log is empty apart from the script banner. Summary `lint=0`. Preflight prints `ok lint`. | ✓ pass |
| Build | Preflight prints `ok build`. The build is keyless: `CONVEX_DEPLOY_KEY not set: building Next.js only`. | ✓ pass |
| `npm run preflight` | /tmp/final6f9-preflight.log ends with `gated commit 6f96b72`. It has no `FAIL` line. Summary `preflight=0`. | ✓ pass |
| Phase-28 harness | No harness run at 6f96b72 is in the gate logs, and none exists under /tmp/final6f9-*. The harness is not a step of `scripts/preflight.mjs`. | ✗ not evidenced (G1) |

**Does the preflight include the phase-28 harness? No.** `scripts/preflight.mjs` runs, in order: the runtime check, `dry-run meet`, `dry-run voice`, `dry-run phone`, lint, `typecheck:convex`, test, build, and the gated-commit print. The qa-harness is not among them. The harness lives at `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`. Its README needs a prior `npm run build`, esbuild, headless Chrome at `/usr/bin/google-chrome`, and puppeteer-core. SC4 names the harness, so it stays open.

**PAL prompt budget (requested check): both pass.**
- `ok dry-run meet: about 4957 tokens`. This is `scripts/tavus-pal.mjs --dry-run --skip-documents`.
- `ok dry-run voice: about 4950 tokens`. This is the same script with `--outbound`.

Both are under `PROMPT_TOKEN_LIMIT = 5000` (lib/preflight.ts:7). `preflight.mjs` fails the step when the count reaches the limit, so the `ok` line is the budget pass. The third step, `dry-run phone` (`scripts/voice-agent.mjs --check`), reads about 1762 tokens against `VOICE_PROMPT_TOKEN_LIMIT = 3500` (lib/preflight.ts:9). The CONTEXT figure of 4,987 for meet is superseded by 4957 at HEAD.

**Root typecheck note (outside SC4).** The orchestrator's first `tsc --noEmit -p tsconfig.json` exited 2 with 19 TS2304 errors for Next route types. The rerun log /tmp/final6f9-tsc-rerun.log is empty, and its exit code is not in the summary. SC4 does not name the root typecheck, so this record relies on the orchestrator's account of it.

## Goal Achievement

### Roadmap Success Criteria

| SC | Criterion | Status | Evidence |
|----|-----------|--------|----------|
| 1 | Booking confirmation carries the key in the link fragment. Joining with it marks the meeting email-verified. Booking reply, SMS, owner mail and calendar invites never carry the key. | ✓ PASS | Key minted once at insert: `convex/meetings.ts:264` (`emailKey: newToken()`). Not in `create` args (`:186-205`). Repeat booking reuses the row and back-fills only `cardToken` (`:221-236`, `:222`). Visitor link: `emailCardPath` builds `cardPath#k=<key>` only when token and key pass the 32-hex test (`convex/lib/draft.ts:157-159`). That value is `visitorUrl` (`app/api/meetings/route.ts:118`) and goes only into the invitation as `cardUrl: visitorUrl` (`:129`). The route comment says the ICS, reply and owner mail keep the plain `cardUrl` (`:117`). Join marks: `convex/room.ts:82-84`, `:94`. T: `convex/meetings.test.ts:1751` (keyed join stamps), `:1763-1771` (32-hex, distinct from cardToken, reused on repeat). `app/api/meetings/route.test.ts:184-201` (reply and mail body carry no key), `:210-212` (ICS carries no key). |
| 2 | A join without a valid key starts with no Tavus memory tags and retains no Hindsight notes. Recall answers as with no note. Consented voice follows its meeting. | ✓ PASS (meeting level, see AR-37.1-02) | Room tags gated: `convex/lib/tavus.ts:144` (`memoryOff() \|\| visit.verified !== true`). Voice tags gated: `convex/lib/tavus.ts:243`. Verified flag at summon: `convex/meetings.ts:472`. Verified at join: `convex/room.ts:111`. Voice follows its meeting: `convex/voice.ts:72`. Hindsight writer retains only for a verified meeting: `convex/memory.ts:26-29`. Recall tag null for unverified: `convex/draft.ts:226-228`. Recall route answers its FAIL line: `app/api/tavus/tools/recall-hindsight/route.ts:18`, `:21`, `:29`, `:31`. T: as above. |
| 3 | A stranger who books with another's email and joins from the booking page hears none of that person's notes. The email's owner, joining through the emailed link, gets recall. | ✓ PASS (code and fake-Hindsight level) | Each booking gets its own key at insert (`convex/meetings.ts:264`), so no other meeting's key can verify a stranger's meeting. Booking-page Join uses the plain `cardUrl` (`app/api/meetings/route.ts:117`, reply plain per `:186` in the prior pass), so that join is unkeyed. The room is summoned before any join, so it is untagged (`convex/meetings.ts:472`) and unverified (`convex/room.ts:111`). Owner's keyed join recalls: `convex/memory.ts:26-32`, `convex/draft.ts:228`. |
| 4 | With phases 34 to 37.1 in place, tests, lint, build, the phase-28 harness and `npm run preflight` all pass. | ✗ NOT ESTABLISHED AT HEAD (gap G1, harness only) | Tests, lint, build and `npm run preflight` pass at 6f96b72 (see Gate evidence). The phase-28 harness is not evidenced at HEAD and is not part of preflight. |

### Requirements

| REQ | Requirement | Status | Evidence |
|-----|-------------|--------|----------|
| MEM-01 | Booking gets a secret key in visitor mail's fragment. Joining with it marks verified on new, rejoin and adopted paths. A missing or wrong key joins normally without marking. | ✓ PASS | Key mint `convex/meetings.ts:264`. Key comparison is shape-checked and constant-time: `convex/lib/room.ts:19-22` (`emailKeyMatches`). New path marks in `claimRoom` before the Tavus create (`convex/room.ts:94`). Rejoin marks at `:82-84`. Adopted path reuses the claim-time mark. T: `convex/lib/room.test.ts` (`emailKeyMatches` shapes and mismatches), `convex/meetings.test.ts:1751`, `:1763-1771`, `:1859-1889` (lease-pending and uncertain-lookup joins), `:1939`. |
| MEM-02 | Unverified meeting: no Tavus tags, no Hindsight notes, recall as no-note. Consented voice tags only when verified. | ✓ PASS | `convex/lib/tavus.ts:144`, `:243`. `convex/memory.ts:29`. `convex/draft.ts:228`. `convex/voice.ts:72`. T as SC2. |
| MEM-03 | Key never in booking reply, SMS, owner email, calendar invite or log line. Room removes it from the address bar. | ✓ PASS | Reply, invite and ICS as SC1. Logs (re-read at HEAD) carry only ids, hops and error text: `convex/room.ts:170`, `:207`; `convex/meetings.ts:442`, `:480`, `:561`, `:563`; `app/api/meetings/route.ts:67`, `:99-102`, `:119`, `:156`, `:171`; `components/draft/MingRoom.tsx:565` (hop and error name). The address bar is cleared by `captureEmailKey`, which calls `history.replaceState(null, "", pathname + search)` (`lib/meeting-link.ts:34-36`). It runs in the mount effect at `components/draft/LiveCompanionDraft.tsx:401-405`. Analytics strip: `components/Telemetry.tsx:15-16` via `stripFragment` (`lib/meeting-link.ts:43-46`). The key is read by the join only on the user's click: `components/draft/MingRoom.tsx:1021-1022`. |
| MEM-04 | MEETINGS-SETUP and Ming's KB say memory works only through the emailed link. | ✓ PASS | Public and operator copy, all on the emailed-link rule: `content/guides/ai-hosted-intro-call.md:21`; `lib/content.ts:1266`, `:1271`; `emails/MeetingConfirmed.tsx:63`; `emails/MeetingInvite.tsx:46-47`; `MEETINGS-SETUP.md:141-145`; `docs/ming/21-privacy-memory-and-data.md:13`; `docs/ming/09-tools-slides-and-voice.md:146`; `docs/ming/00-ming-brief.md:21,35`; `scripts/tavus-pal.mjs:287`, `:588`. An exact search for "same email" over shipped paths found no memory claim. The only hits are test comments (`convex/meetings.test.ts:267-268`) and `docs/ming/26-meeting-invites.md:32` (I-3, a room link, not memory). T: `lib/meeting-confirmed-email.test.ts`, `lib/meeting-invite-email.test.ts`. |

### Decision checks (CONTEXT)

- **D-01:** `convex/meetings.ts:264` mints at insert. `:221-236` reuses on repeat. No rotation path.
- **D-02:** `convex/schema.ts` carries the optional `emailKey` and `emailVerifiedAt` fields. No migration. `create` args carry no key (`convex/meetings.ts:186-205`). `get` withholds it (`convex/meetings.ts:287`).
- **D-03 / D-04:** The plain `cardPath` is the only URL built outside the visitor invitation. T: `lib/meetings-attendee.test.ts` pins the plain card URL.
- **D-05:** `readEmailKey` drops malformed values and still reports `present` so they are cleared (`lib/meeting-link.ts`). T: `lib/meeting-link.test.ts`.
- **D-06:** Idempotent mark: `convex/room.ts:82` and `:94` patch only when `emailVerifiedAt === undefined`.
- **D-07:** Every creator passes `verified` to `startRoom`: `convex/meetings.ts:472`, `convex/room.ts:202` (prior pass). Rejoin and adopted paths do not re-create.
- **D-08:** `convex/voice.ts:72` (claim) and `convex/lib/tavus.ts:243`.
- **D-09 / D-10:** `convex/memory.ts:29` and `convex/draft.ts:228`.
- **D-11:** Copy (as MEM-04). The guide line is fixed at `content/guides/ai-hosted-intro-call.md:21`. The preflight budget (meet under 5,000) is now shown passing at 4957.
- **D-12:** No re-keying. Legacy rows have no key, so `emailCardPath` falls back to the plain path (`convex/lib/draft.ts:159`).
- **D-13:** Both analytics components use `beforeSend` through `stripFragment` (`components/Telemetry.tsx:15-16`).

### Accepted residuals (carried, not re-decided here)

- **AR-37.1-01 (S):** A summon-created Tavus room is untagged, so a later verified rejoin reuses it without native `participant_tags`. Cross-call recall rests on Hindsight, which checks verification when it runs. This follows D-07 as amended. MEETINGS-SETUP.md:144.
- **AR-37.1-02 (owner decision):** SC2 is read at meeting level, as MEM-02 words it. A plain-link join to an already-verified meeting is therefore not treated as unverified. If the owner reads SC2 per join, that join fails SC2 and the phase becomes gaps_found. This is an owner decision, not a verifier finding.
- **AR-37.1-03 (carried from SECURITY.md):** A visitor who replies to the invite quotes the keyed link into the owner's reply-to inbox. MEETINGS-SETUP.md:145 tells the operator not to open meeting links from replies. This is an operator control.

### Review and security artefacts

- **REVIEW.md:** 0 CRITICAL, 0 WARNING, 3 INFO. All three are resolved at HEAD (see re_verification).
- **SECURITY.md:** `status: verified`, `threats_open: 0`.

## Gaps (non-human, for the owner or the orchestrator)

- **G1 (SC4, phase-28 harness only).** Tests, lint, build and `npm run preflight` are evidenced at 6f96b72. The phase-28 harness is not. It is not a step of preflight, and no harness log exists for 6f96b72. Owner or orchestrator to close: `npm run build` in a clean worktree at 6f96b72, then the harness per `.planning/phases/28-.../qa-harness/README.md`, and cite the result. No code change is implied. Once cited, SC4 can move to verified without re-deriving the code criteria. The prior harness run at f56f7f9 is not evidence at HEAD.
- **Stale committed record.** The `.planning` VERIFICATION.md in the repo at 6f96b72 says `passed`, dated 2026-10-31, with covered_digest `8a88bc7b…`. That digest does not match the current covered files (`784b4919…`), so the record predates later changes to them. It is not current evidence. Replace it with this record once G1 closes. This is a record-hygiene finding, not a code finding.

No other non-human gap is open.

## Anti-Patterns and Observations

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Covered source | — | TODO / FIXME / PLACEHOLDER scan (re-run this pass) | — | None found |
| `convex/room.ts` | 170, 207 | console.error with id and error text only | ℹ️ Info | Key-free |
| `app/api/meetings/route.ts` | 67, 99-102, 119, 156, 171 | console.error with id, state, error or reason only | ℹ️ Info | Key-free |
| `convex/meetings.ts` | 442, 480, 561, 563 | console.error with id, error, attempt or status only | ℹ️ Info | Key-free |
| `components/draft/MingRoom.tsx` | 565 | console.warn with hop and error name | ℹ️ Info | Key-free |
| `convex/draft.ts` and `app/api/tavus/tools/recall-hindsight/route.ts` | draft.ts:228; route.ts:18, 21 vs 25, 29, 31 | An unverified visitor gets `reason: "missing"` from the recall route. A verified visitor with no note gets `reason: "empty"`. | ℹ️ Info (I-1) | The spoken `say` is the same FAIL line in both cases, so SC2 holds for the words Ming speaks. The JSON `reason` differs. Owner may align it. No criterion requires it. |
| `lib/meetings.ts` | 44 | `emailKey?: string` in the `Meeting` type | ℹ️ Info (I-2) | Never populated in that module, and `convex/meetings.ts:287` strips it before readers. An unused type declaration. Optional cleanup. |
| `docs/ming/26-meeting-invites.md` | 32 | "the same email brings the join link too" | ℹ️ Info (I-3) | Refers to the room link in the invitation, not to memory, so it is outside MEM-04. Left as written. |

### Behavioural coverage

`behavior_unverified: 2`. Truths with no behavioural test at HEAD:
1. Wiring of `stripFragment` into `<Analytics>` and `<SpeedInsights>` (`components/Telemetry.tsx:15-16`). Only the pure helper is tested.
2. Mount-time key capture in `LiveCompanionDraft` before the Join click, and the join reading the key from the ref (`LiveCompanionDraft.tsx:401-406`, `MingRoom.tsx:1021-1022`). Only the helper is tested. The phase-28 harness would cover this wiring, and it is not evidenced at HEAD (G1).

## Human Verification Required

Recorded in the frontmatter:
1. **CALL-07** (live Hindsight recall) runs in phase 40, by the owner, on a real call.
2. **Resend click tracking** must be confirmed off for the sending domain (MEETINGS-SETUP.md:145). A delivered invitation must keep the `#k=` fragment on a real inbox.

## Summary

Code criteria SC1, SC2 and SC3, and requirements MEM-01 to MEM-04, are verified at committed HEAD 6f96b72. The verification re-derived them from source and ran the 14 targeted suites (361 passing). The covered source is byte-identical to the 6eaa6b3 state. The only change since is two docs lines. The preflight at 6f96b72 passes, and its meet and voice PAL prompts are about 4957 and 4950 tokens, both under 5,000. Tests, lint and build are evidenced by the same gate.

SC4 is not fully established. The phase-28 harness is not in preflight and has not been run at 6f96b72 (G1). The status is therefore gaps_found, not passed. No criterion fails in code. CALL-07 and the Resend click-tracking check remain human items for the owner. The committed `.planning` record says `passed` but does not match the current covered files, so it must not be relied on.

---

_Verified: 2026-11-04T22:16:00Z_
_Verifier: Claude (gsd-verifier, worker R3-37-1)_
