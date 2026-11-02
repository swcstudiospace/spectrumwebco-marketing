---
phase: 37.1-memory-identity-verification
verified: 2026-10-31T11:22:35Z
status: passed
score: 8/8 must-haves verified
covered_files: [".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-02-SUMMARY.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-PLAN.md", ".planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-03-SUMMARY.md", "MEETINGS-SETUP.md", "app/api/meetings/route.ts", "components/Telemetry.tsx", "components/draft/LiveCompanionDraft.tsx", "components/draft/MingRoom.tsx", "convex/draft.test.ts", "convex/draft.ts", "convex/lib/draft.ts", "convex/lib/room.test.ts", "convex/lib/room.ts", "convex/lib/tavus.test.ts", "convex/lib/tavus.ts", "convex/meetings.test.ts", "convex/meetings.ts", "convex/memory.test.ts", "convex/memory.ts", "convex/room.ts", "convex/schema.ts", "convex/voice.ts", "docs/ming/21-privacy-memory-and-data.md", "emails/MeetingConfirmed.tsx", "lib/meeting-link.test.ts", "lib/meeting-link.ts", "lib/meetings.ts"]
covered_digest: "v3:sha256:8a88bc7bfd5eac69f0b87ada914289c1ca951aa8e3cbf502015c9a7f6e1194b1"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 7/8 must-haves verified (SC4 harness re-run pending)
  gaps_closed:
    - "SC4 phase-28 harness component: recorded run local://ut-mvvqwxsa-84f89805-room-f56-result.json (source f56f7f9), with a read-only proof that no UI path changed from f56f7f9 to dea6f92"
  gaps_remaining: []
  regressions: []
  notes:
    - "Corrective refresh. The previous report required a harness re-run that is not in the cited preflight log. The harness is not re-run here. The f56 run and the diff proof below are the evidence for SC4."
    - "covered_digest recomputed with gsd-tools query verification.fingerprint over the same 30 files; it equals the previous digest, so no covered implementation file changed since the prior verification."
    - "Previous report's SC1 to SC3 and MEM-01 to MEM-04 citations were re-read at dea6f92 and still hold. SC1 to SC3 are unchanged from the previous report."
---

# Phase 37.1: Memory Identity Verification Report

**Phase Goal:** Call memory recognises a visitor only after they prove they own the booking email by joining through the emailed link. Anyone who books with someone else's email hears none of that person's notes.
**Type (ROADMAP):** Code (executable now; no provider write)
**Verified:** 2026-10-31
**Status:** passed
**Re-verification:** Yes. Corrective refresh at HEAD dea6f92. The previous report was human_needed 7/8 because SC4 cited a harness run that was absent from the preflight log.

## Evidence basis

- **Cited log (C):** `local://ut-mvvqwxsa-84f89805-post-review-preflight.log`. Lines 3-4 (`SWC_TYPEGEN_PASS`, `SWC_FRONTEND_TSC_PASS`); lines 9-12 (`ok dry-run meet/voice/phone`); lines 24-26 (lint: 0 errors, 2 pre-existing warnings, `ok lint`); line 31 (`ok typecheck:convex`); lines 1455-1456 (`Test Files 196 passed (196)`, `Tests 4032 passed (4032)`); line 1656 (`ok build`); line 1657 (`gated commit dea6f92`); line 1658 (`SWC_PREFLIGHT_PASS`). The log's lint and test steps ran in a `/tmp/swc-review-final-*` copy; line 1657 ties the run to dea6f92.
- **Harness evidence (H):** `local://ut-mvvqwxsa-84f89805-room-f56-result.json` (source_commit f56f7f9, status "passed: actual automated checks and visual review completed"), with per-collection cell and error counts. The result files in `/tmp/swc-room-f56-1mpu0tdc/results/` were read directly and confirmed (see SC4). `local://ut-mvvqwxsa-84f89805-room-f56-visual-review.json` records 144 captures reviewed with no layout defect.
- **Static source reads (S):** code claims were re-read at dea6f92. No provider call and no browser run by this verifier.
- **Commands run by this verifier:** read-only git (`log`, `diff --name-only`, `diff --stat`, `diff --quiet`, `merge-base --is-ancestor`, `show`), `gsd-tools query verification.fingerprint`, and file reads. No vitest, playwright, next build, tsc, eslint, npm, preflight or harness run.
- Claims marked (C) rest on the cited log, (H) on the harness result files, and (S) on static reads.

## Goal Achievement

### Roadmap Success Criteria

| SC | Criterion | Status | Evidence |
|----|-----------|--------|----------|
| 1 | A booking's confirmation email carries a secret key in the meeting link's fragment; joining with it marks the meeting email-verified. The booking reply, SMS texts, owner emails and calendar invites never carry the key | ✓ PASS | Key minted at insert only: `convex/meetings.ts:267-268` (`cardToken: newToken()`, `emailKey: newToken()`). Repeat booking reuses the existing row and mints no new key: `:226`, `:239`. Visitor mail uses `emailCardPath(token, emailKey)` → `cardPath + "#k=<key>"`: `convex/lib/draft.ts:157-159`, passed as `cardUrl: visitorUrl` at `app/api/meetings/route.ts:118`, `:129`. Booking reply carries only the plain `cardUrl` (`route.ts:115`, reply body `:183-189`). ICS, owner mail and reply use the plain `cardUrl` (`route.ts:130-141`). Join-with-key stamps the mark: `convex/room.ts:80-84` (rejoin) and `:94` (claim). |
| 2 | A call joined without a valid key starts with no Tavus memory tags and retains no Hindsight notes; its recall answers as it does when no note exists; the consented voice follow-up follows its meeting | ✓ PASS (meeting-level reading, see Accepted residuals) | Tavus room tags gated on `visit.verified !== true`: `convex/lib/tavus.ts:145`. Voice tags gated the same way: `convex/lib/tavus.ts:221`. `verified` is set in `convex/room.ts:111` as `proven \|\| typeof emailVerifiedAt === "number"`. Hindsight writer returns null unless `emailVerifiedAt` is numeric: `convex/memory.ts:28-29`. Recall tag lookup returns null without a verified stamp: `convex/draft.ts:234-236`. Recall route answers the existing no-note line when no visitor tag is found: `app/api/tavus/tools/recall-hindsight/route.ts:20-21` (`FAIL` at `:8`). Voice follow-up is gated by the same `visit.verified` (`convex/lib/tavus.ts:221`). Tests (C) are cited in the previous report and are covered by the 4032-pass run. |
| 3 | A visitor who books with someone else's email and joins from the booking page hears none of that person's notes; the email's owner, joining through the emailed link, gets recall | ✓ PASS (code and fake-Hindsight level) | Each booking gets its own key at insert (`convex/meetings.ts:267-268`), so a stranger's meeting is never stamped by the owner's key. Booking-page "Join now" uses the plain `cardUrl` (`route.ts:186`), so the stranger's join is unkeyed and unverified. Recall for the owner's keyed join: `convex/memory.ts:28-32` and `convex/draft.ts:234-236`. Live recall is owner item CALL-07 under phase 40. |
| 4 | With phases 34 to 37.1 in place, tests, lint, build, the phase-28 harness and `npm run preflight` all pass | ✓ PASS (harness evidence from f56f7f9 run, unchanged UI tree) | See SC4 detail below. |

**SC4 detail**

- **Tests (C):** 196 files, 4032 tests pass (log 1455-1456).
- **Lint (C):** `ok lint`, 0 errors, 2 pre-existing warnings (log 24, 26).
- **Build (C):** `ok build` (log 1656). Typecheck `ok typecheck:convex` (log 31) and `SWC_FRONTEND_TSC_PASS` (log 4).
- **Preflight (C):** `SWC_PREFLIGHT_PASS` (log 1658), gated commit dea6f92 (log 1657).
- **Phase-28 harness (H):** the f56 run at source f56f7f9 is the recorded run. Result files read directly from `/tmp/swc-room-f56-1mpu0tdc/results/` (not re-run):
  - `results.json`: 72 sweep cells, 0 cells with `checkFails`, 0 cells with `pageErrors`. Matches the README enumeration of 68 sweep cells + 3 alert cells + 1 control probe (`qa-harness/README.md:4-6`, `:130`).
  - `cue.json`: 9 scenarios, all `pass: true`, `errors: 0`. Matches the README cue enumeration (2 share-open + 1 share-stop + 5 cue cells + 1 camera-error, `README.md:190-217`). `cue-page-clamp @ 1440x900` shows `hash: ""` and `keyOk: true` after load, which is the emailed-link fragment cleared after load (`expect: plain-title-page-1-email-key-survives-remount`).
  - `speech.json`: 4 scenarios, all `pass: true`, `pageErrors: 0`, `errors: 0`. Matches README speech enumeration (2 cells × 2 viewports, `README.md:218-230`).
  - `keyboard.json`: 12 scenarios, all `pass: true`, `errors: 0`.
  - `resize.json`: 11 steps, all `pass: true`, `errors: 0`.
  - Keyboard and resize counts are not pinned in the README; they are checked against the recorded result file only.
  - `visual-review.json`: 144 captures reviewed, "No new layout defect found in reviewed captures."
  - Harness integrity: the 12 harness source files used by the run (`README.md`, `build.mjs`, `checks.mjs`, `entry.tsx`, `run.mjs`, `shell.mjs`, `fixtures/cards.ts`, `stubs/*`) are byte-identical at dea6f92 to the copies in `/tmp`. `git diff --name-only f56f7f9 dea6f92 -- .planning/phases/28-.../qa-harness` returns 0 files.
- **UI tree unchanged since the harness run (S, read-only git):**
  - `git diff --name-only f56f7f9 dea6f92` lists 5 files: `MEETINGS-SETUP.md`, `package-lock.json`, `app/api/voice/outbound/route.test.ts`, `lib/outbound-call.test.ts`, `lib/outbound-call.ts`. No `.css`/`.scss` files.
  - Filtered to `components/ app/ lib/ e2e/ styles`, three paths remain: the three voice files above. `git diff --quiet f56f7f9 dea6f92 -- components styles e2e` exits 0, so `components/`, `styles/` and `e2e/` are unchanged.
  - The three remaining files cannot be reached from the harness. The harness entry (`qa-harness/entry.tsx`) imports only `components/ConvexProvider` (aliased to a stub in `build.mjs`), `components/draft/LiveCompanionDraft`, `lib/call-scene` and `fixtures/cards`. No file under `components/`, `lib/`, `convex/`, `e2e/` or the harness imports `lib/outbound-call` or any `app/` module. The only importers of `lib/outbound-call` are `app/api/voice/outbound/route.ts`, `app/api/voice/twiml/route.ts` and `app/api/voice/xai/route.ts`, which are server route handlers.
  - The production change in that range is one line, `redirect: "manual"` in `placeOutboundCall` (`lib/outbound-call.ts:336`, commit a44de80). It touches the Twilio dial request, not any rendered UI.
  - The `lib/` and `app/` UI-path hits are therefore server-only voice code outside the harness graph. The UI-rendering code the harness exercised is identical between f56f7f9 and dea6f92.
- **Harness not re-run.** The verdict uses the recorded f56 run.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| MEM-01 | 37.1-01, 37.1-02 | Per-booking secret key in the emailed link; joining with it marks verified on new, rejoin and adopted paths; missing or wrong key joins without marking | ✓ SATISFIED | `convex/room.ts:74-111` (`proven` on rejoin `:80-84`, claim `:94`); `convex/lib/room.ts:19-25` (`emailKeyMatches`, shape-checked, constant-time XOR, no throw); `convex/meetings.ts:226`, `:239` (repeat keeps key); tests (C) per previous report. |
| MEM-02 | 37.1-01 | Unverified call: no Tavus tags, no Hindsight retain, recall gives no-note answer; voice follow-up tags only when verified | ✓ SATISFIED | SC2 evidence above (`convex/lib/tavus.ts:145`, `:221`; `convex/memory.ts:28-29`; `convex/draft.ts:234-236`; `app/api/tavus/tools/recall-hindsight/route.ts:20-21`). |
| MEM-03 | 37.1-02 | Key absent from booking reply, SMS, owner email, calendar invite and logs; room clears it from address bar | ✓ SATISFIED | Key-free surfaces per SC1. Logs carry id/state/error only: `app/api/meetings/route.ts:119`, `:156`; `convex/room.ts:170`, `:207`; `convex/meetings.ts:443`, `:481`. Address bar: `lib/meeting-link.ts:32-39` (`replaceState` strips the fragment, key kept in memory); `components/draft/LiveCompanionDraft.tsx:401-405` captures on first client render. Telemetry strips fragments: `components/Telemetry.tsx:15-16` via `stripFragment`. Public card excludes both fields: `convex/draft.ts:240-247` (`publicCard`). Harness: `cue-page-clamp` shows `hash: ""` after load (H). |
| MEM-04 | 37.1-03 | MEETINGS-SETUP and Ming's knowledge base say call memory works only via the emailed link | ✓ SATISFIED | `MEETINGS-SETUP.md:141-145` ("Memory needs the emailed link"); `docs/ming/21-privacy-memory-and-data.md:13` and `:31` (per previous report, (S)). |

### Board does not bypass the gate

`components/draft/BuildPlanBoard.tsx:368` returns null placement when `!input.joined`. `MingRoom.tsx:1015-1016` passes the key only into `joinRef` for `joinRoom`. Grep over `BuildPlanBoard.tsx`, `lib/board-layout.ts` and `lib/build-plan-board.ts` for `emailKey|emailVerified|participantTag|visitorTag|useQuery|useAction|conversationId|tavus` returns no matches (S, previous report).

### Accepted residuals and known limits (not gaps)

- **AR-37.1-02 (open for owner review):** a keyed join verifies the whole meeting, so any later join on that meeting's card link is verified too, including an unkeyed join. Code: `convex/room.ts:111` (`verified: proven || typeof emailVerifiedAt === "number"`). Stated in `MEETINGS-SETUP.md:144` and in the stranger warning in both visitor emails. This verdict reads SC2 and MEM-02 at meeting level, as MEM-02 words it ("A call whose meeting is not email-verified"). If the owner reads SC2 per join ("a call joined without a valid key"), a plain-link join to an already-verified meeting would fail SC2 and this phase would become gaps_found. That is an owner decision, not a verifier finding.
- **Summon-created rooms stay untagged (S):** when the summon creates the Tavus room first, a later verified rejoin reuses it, so native `participant_tags` are absent. Cross-call recall rests on Hindsight, which checks verification at run time (`MEETINGS-SETUP.md:144`). SC2 and MEM-02 only require unverified calls to be tagless.
- **Keep Resend click tracking off (S, operator):** `MEETINGS-SETUP.md:144` requires it so the fragment survives mail delivery. Not a code check.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| Changed files | — | TBD / FIXME / XXX / TODO / HACK / PLACEHOLDER grep | — | None found (S, previous report) |
| `convex/room.ts` | 170, 207 | console.error with id and errorText only | ℹ️ Info | Key-free, pinned by test (C) |
| `app/api/meetings/route.ts` | 119, 156 | console.error with id/state/error only | ℹ️ Info | Key-free (S) |
| `convex/meetings.ts` | 443, 481 | console.error with id/error/attempt | ℹ️ Info | Key-free (S) |

### Notes carried to owning phases (not verification blockers)

- **Phase 40 (owner live):** CALL-07, live Hindsight recall by joining twice through the emailed link (`MEETINGS-SETUP.md:144`).
- **Phase 40 (operator check before phase 40):** confirm Resend click tracking is off for the sending domain so the fragment survives delivery (`MEETINGS-SETUP.md:145`).
- **Phase 40 (owner decision):** AR-37.1-02 as described in Accepted residuals.

### Gaps Summary

No gaps. Every roadmap success criterion (SC1 to SC4) and every requirement (MEM-01 to MEM-04) is met by code, tests in the cited log, or the recorded f56 harness run with its UI-tree proof. The previous human_needed status came only from SC4's harness component, which is now evidenced by `local://ut-mvvqwxsa-84f89805-room-f56-result.json` and the read-only diff proof. No human-verification items remain for this Code phase.

---

_Verified: 2026-10-31T11:22:35Z_
_Verifier: Claude (gsd-verifier)_
