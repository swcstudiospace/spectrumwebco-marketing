---
phase: aimee-40-live-intro-call-and-email-round-trip
verified: 2026-11-26T18:00:00Z
status: gaps_found
score: 7/12 must-haves verified
covered_files: [".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-PLAN.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-PLAN.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-PLAN.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-04-PLAN.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-04-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-05-PLAN.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-05-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-CONTEXT.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-VALIDATION.md", "app/api/meetings/route.ts", "app/api/tavus/tools/voice-followup/route.ts", "app/api/voice/outbound/route.ts", "convex/lib/draft.ts", "convex/voice.ts", "lib/convex/server.ts", "lib/tavus-tool-body.ts"]
covered_digest: "v3:sha256:04b9c80c9820e8a2f0ff5ff78e4d9446b3ac59d316b569bd08036fbfcb2cce11"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 0/5
  gaps_closed:
    - "WR-04 stale-card expiry gate: expired meetings create no Tavus room (convex/voice.ts:40-64,149)"
    - "WR-01 429/402 create classification with typed codes and peer say (convex/voice.ts:199-203; convex/lib/draft.ts:122-123,140-141; lib/tavus-tool-body.ts:86-89; app/api/tavus/tools/voice-followup/route.ts:25-28)"
    - "WR-05 definitive lookup release with loud log (convex/voice.ts:186-199)"
    - "WR-02 convexErrorName on slots/book/sms-optin legs (lib/convex/server.ts:74; app/api/meetings/route.ts:75,115,191)"
    - "WR-03 bookingStatus 503 hop log (app/api/meetings/route.ts:63)"
    - "IN-02 Twilio 402 in DEFINITE_REFUSAL (app/api/voice/outbound/route.ts:23)"
  gaps_remaining:
    - "SC1 live booking/invitation/greeting/draft/price-refusal/camera-error observation (CALL-02, MAIL-01) — no runbook, no owner session at HEAD 996564a"
    - "SC2 live swc_* tools/draft-card/agenda/AI scene/confirmed row (CALL-02..CALL-05)"
    - "SC3 live chapter stage/PiP + consented voice room (CALL-04, CALL-05)"
    - "SC4 live transcript/recap + recap/Build Plan PDF emails (CALL-06, MAIL-02, MAIL-03)"
    - "SC5 live memory recall same-email vs different-email silence (CALL-07)"
  regressions: []
gaps:
  - truth: "A booking on /book (scheduled and Start now) delivers the branded invitation with the /meeting/<cardToken> link and an .ics at the booked slot; the room opens, Ming joins, greets by first name after the SI-host disclosure, says the call is transcribed, answers from the knowledge base, proposes a draft architecture and first slice that Ove confirms in writing, refuses a price; a denied camera shows the camera-error state (ROADMAP Phase 40 SC 1)"
    status: failed
    reason: "Not observed at HEAD 996564a. No aimee-40-01-RUNBOOK-ENTRY.md, no owner verdict, no booking/invitation/.ics observation exists in the phase directory. Plans aimee-40-01/02/03 remain unexecuted owner-runbook plans (autonomous: false, checkpoint:human-verify). Gap closures 0c90159 and 525cd3e hardened code legs only (npx vitest 197/197 pass, targeted) and produced no live observation."
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-01-RUNBOOK-ENTRY.md"
        issue: "MISSING — produced only by executed plan 01 via owner session"
    missing:
      - "D-02 entry prerequisites ticked and owner verdict recorded (phase 38 clean, phase 39 texts on, HINDSIGHT_API_URL/API_KEY names, A/B addresses + phone/laptop, allocation decision)"
      - "Owner live booking (scheduled + Start now) with recorded invitation, /meeting/<cardToken> link, .ics, greeting, draft proposal, price refusal, camera-error observations (CALL-02, MAIL-01)"
      - "Executed plan aimee-40-01"
  - truth: "During the call the swc_* tools run: a looked-up plan loads, beats land on the draft card, a plan switch keeps the right marker, a pinned whiteboard node can be asked about, a requested email and text each arrive once, the agenda shows in the room, the AI scene runs on Vercel OIDC, and confirming the draft aloud shows the 'You confirmed' row (ROADMAP Phase 40 SC 2)"
    status: failed
    reason: "Not observed at HEAD 996564a. No aimee-40-02-RUNBOOK-CALL.md and no in-call observation exists. Code contains swc_* tool wiring, but presence of tool code is not the live observation the phase requires (CONTEXT D-01: executor performs no live action)."
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-RUNBOOK-CALL.md"
        issue: "MISSING — produced only by executed plan 02 via owner session"
    missing:
      - "Owner live in-call tool observations (plan 02)"
      - "Executed plan aimee-40-02"
  - truth: "When Ming presents a chapter, the matching chapter opens on the stage with her face in picture-in-picture and a stage chip or Ask-Ming request does not fight her cue; after the visitor agrees aloud, the voice link appears on the draft card and the audio-only room opens hosted by the voice PAL with no phone dialled (ROADMAP Phase 40 SC 3)"
    status: failed
    reason: "Not observed at HEAD 996564a. No chapter-stage or consented voice-room live observation exists. The WR-01/WR-04/WR-05 code guards in convex/voice.ts (commit 0c90159) only ensure the voice leg cannot burn allocation or wedge on failure paths; they do not observe a live voice room."
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-02-RUNBOOK-CALL.md"
        issue: "MISSING — chapter/voice live legs recorded only by owner session"
    missing:
      - "Owner live chapter-stage + consented voice-room observation with no dialled phone (CALL-04, CALL-05)"
      - "Executed plan aimee-40-02"
  - truth: "After the call, the meeting row stores the transcript and the structured recap including candidateArchitecture and firstSlice; Ove receives one recap email with the discovery fields, the 'Draft proposal' section with the confirm-in-writing note, the confirmation and chosen shape and no price, date, effort or team size, plus the voice recap with its analysis; the attendee receives the Build Plan PDF email exactly once and Ove exactly one blind copy (ROADMAP Phase 40 SC 4)"
    status: failed
    reason: "Not observed at HEAD 996564a. No aimee-40-03-RUNBOOK-POSTCALL.md, no meetings:get read, no email send counts exist. Recap fields exist in code (convex/lib/recap.ts:19-20 candidateArchitecture/firstSlice) but unpopulated by any live call."
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-RUNBOOK-POSTCALL.md"
        issue: "MISSING — produced only by executed plan 03 via post-call read-only checks"
    missing:
      - "Post-call meetings:get booleans (completed/transcript/candidateArchitecture/firstSlice/PDF marker) from a finished live call (CALL-06)"
      - "Recap email once to Ove, Build Plan PDF exactly once to attendee + exactly one blind copy to Ove (MAIL-02, MAIL-03)"
      - "Executed plan aimee-40-03"
  - truth: "A second call booked with the same email recalls a note from the first call, and a call booked with a different email recalls none of it (ROADMAP Phase 40 SC 5)"
    status: failed
    reason: "Not observed at HEAD 996564a. No memory-matrix observation exists; HINDSIGHT_API_URL/HINDSIGHT_API_KEY remain owner-supplied per CONTEXT D-02(3) and no CALL-07-GAP record exists either. Code-level memory writer presence is not the observed recall/silence matrix."
    artifacts:
      - path: ".planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-03-RUNBOOK-POSTCALL.md"
        issue: "MISSING — memory matrix recorded only by owner call 2 + email-B control"
    missing:
      - "HINDSIGHT_API_URL/HINDSIGHT_API_KEY supplied by owner, or CALL-07 formally recorded as gap (CALL-07)"
      - "Email-A call 2 recall observation + email-B control silence observation"
      - "Executed plan aimee-40-03"
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: gaps_found
---

# Phase 40: Live Intro Call and Email Round Trip Verification Report

**Phase Goal:** A real visitor books, joins and completes a 30-minute call with Ming on the final code, and every tool, slide, voice room, recap, memory note and email does what the deferred phases promised (ROADMAP.md Phase 40, `:252-272`)
**Verified:** 2026-11-26T18:00:00Z
**Status:** gaps_found
**Re-verification:** Yes — after gap-closure plans 04 (commit 0c90159, WR-01/WR-04/WR-05) and 05 (commit 525cd3e, WR-02/WR-03/IN-02) at HEAD 996564a

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: live booking → invitation/.ics → join → greeting → draft → price refusal → camera-error (CALL-02, MAIL-01) | ✗ FAILED | No runbook/entry/observation at HEAD; `ls *RUNBOOK*` → No such file |
| 2 | SC2: live `swc_*` tools, draft card, agenda, AI scene, "You confirmed" (CALL-02..CALL-05) | ✗ FAILED | No aimee-40-02-RUNBOOK-CALL.md; tool code presence ≠ live observation |
| 3 | SC3: live chapter stage + PiP, consented voice room, no dialled phone (CALL-04, CALL-05) | ✗ FAILED | No live chapter/voice observation; WR-01/04/05 are code guards only |
| 4 | SC4: live transcript/recap row + recap/Build Plan PDF emails exactly once (CALL-06, MAIL-02, MAIL-03) | ✗ FAILED | No postcall runbook; recap fields present (convex/lib/recap.ts:19-20) but unpopulated |
| 5 | SC5: live memory recall same-email / silence different-email (CALL-07) | ✗ FAILED | No memory matrix; HINDSIGHT env still owner-supplied per D-02(3) |
| 6 | WR-04: expired-meeting consent creates no Tavus room, spends no allocation | ✓ VERIFIED | convex/voice.ts:40 `VOICE_EXPIRED_GRACE_MS`, :42 `expired` claim state, :64 expiry check before claim writes, :149 startVoice `expired` return; test convex/voice.test.ts:210-228 asserts zero create + no claim write. Spot-check PASS (197/197 targeted) |
| 7 | WR-01 (429): create 429 keeps lease, no uncertain, peer "try again in a moment" | ✓ VERIFIED | convex/voice.ts:199 rethrows `tavus_rate_limited`; convex/lib/draft.ts:122-123 constants, :140 `voiceRateLimited` say; lib/tavus-tool-body.ts:86-89 allowlist forward; app/api/tavus/tools/voice-followup/route.ts:25 maps to say. Test convex/voice.test.ts:235 + lib/tavus-tool-body.test.ts:268-279 + route.test.ts:213-221. PASS |
| 8 | WR-01 (402): create 402 releases lease, loud billing log, generic say | ✓ VERIFIED | convex/voice.ts:201-203 billing log `voice create failed: billing` + rethrows `tavus_billing`; test convex/voice.test.ts:253-263. PASS |
| 9 | WR-05: definitive lookup (401/403/no-url) releases with loud log; transport/timeout/429/5xx stays uncertain | ✓ VERIFIED | convex/voice.ts:186-199 definitive set match + compare-and-clear + `voice lookup failed definitively` log. Tests convex/voice.test.ts:263-297 (401/403/no-url release) and :188-189 (500 stays uncertain). PASS |
| 10 | WR-02: slots/book/sms-optin legs log same typed ConvexUnavailable name, PII-free | ✓ VERIFIED | lib/convex/server.ts:74 `convexErrorName` (instanceof-authoritative); app/api/meetings/route.ts:75 (slots), :115 (book), :191 (sms-optin) all use it. Tests lib/convex/server.test.ts:139-152 + app/api/meetings/route.test.ts:294-303,642-649. PASS |
| 11 | WR-03: bookingStatus db:false 503 emits hop diagnostic instead of silent return | ✓ VERIFIED | app/api/meetings/route.ts:63 `console.error("meetings booking status unavailable", {hop:"convex", error:"ConvexUnavailable"})` before return. Test app/api/meetings/route.test.ts:360 asserts the line. PASS |
| 12 | IN-02: Twilio 402 is a do-not-retry definitive refusal that releases the claim | ✓ VERIFIED | app/api/voice/outbound/route.ts:22-23 `DEFINITE_REFUSAL` includes 402 with billing-cap comment. Test app/api/voice/outbound/route.test.ts:225 parameterized `it.each` includes 402. PASS |

**Score:** 7/12 truths verified (0 present-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `aimee-40-01-RUNBOOK-ENTRY.md` | Owner entry prerequisites + booking observation | MISSING | Absent at HEAD (plan 01 never executed) |
| `aimee-40-02-RUNBOOK-CALL.md` | In-call tools/chapter/voice observations | MISSING | Absent at HEAD (plan 02 never executed) |
| `aimee-40-03-RUNBOOK-POSTCALL.md` | Post-call row/email/memory observations | MISSING | Absent at HEAD (plan 03 never executed) |
| `convex/voice.ts` | Expiry grace + claim states + 429/402 + lookup classification | VERIFIED | Substantive (lines 10-203), wired via voice-followup + tavus-tool-body |
| `convex/lib/draft.ts` | Typed codes + voiceRateLimited/voiceExpired say | VERIFIED | Lines 122-123, 140-141 |
| `lib/tavus-tool-body.ts` | Allowlist-only typed error forwarding | VERIFIED | Lines 4, 86-89 |
| `lib/convex/server.ts` | `convexErrorName` helper | VERIFIED | Line 74; tests :139-152 |
| `app/api/meetings/route.ts` | 3-leg error-name use + status-leg log | VERIFIED | Lines 5, 63, 75, 115, 191 |
| `app/api/voice/outbound/route.ts` | 402 in DEFINITE_REFUSAL | VERIFIED | Lines 22-23 |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| `claimVoice` expiry check | `startVoice` no-create | `expired` state short-circuit before any claim/write/create | WIRED | convex/voice.ts:64 → :149; test asserts zero POST |
| `startVoice` typed rethrow | `loadTool` allowlist | exact-token match on `tavus_rate_limited`/`tavus_billing` | WIRED | lib/tavus-tool-body.ts:89; test :268-279 |
| `loadTool` typed error | voice-followup say mapping | `typedError === TAVUS_RATE_LIMITED` → `SAY.voiceRateLimited`; `reason==="expired"` → `SAY.voiceExpired` | WIRED | route.ts:25,28; tests :207-221 |
| `convexErrorName` | 3 meeting-route catches | imported + called on slots/book/sms-optin | WIRED | route.ts:5,75,115,191 |

### Data-Flow Trace (Level 4)

Not run: no dynamic render produced by this phase; live SC data flows require the owner session.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Gap-closure targeted suites (voice, tool-body, followup, convex server, outbound) | `npx vitest run convex/voice.test.ts lib/tavus-tool-body.test.ts app/api/tavus/tools/voice-followup/route.test.ts lib/convex/server.test.ts app/api/voice/outbound/route.test.ts` | 5 files, 197 tests passed, 2.05 s | ✓ PASS |

### Probe Execution

None declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|---|---|---|---|
| CALL-02 | 01, 02, 05 | ✗ BLOCKED (live) / code legs hardened | No booking/call observation; booking-leg error names fixed (WR-02/03) |
| CALL-03 | 02 | ✗ BLOCKED | No in-call tools observation |
| CALL-04 | 02 | ✗ BLOCKED | No chapter observation |
| CALL-05 | 02, 04, 05 | ✗ BLOCKED (live) / code legs fixed | Voice expiry/429/402/lookup + Twilio 402 landed; no live voice room |
| CALL-06 | 03 | ✗ BLOCKED | No meetings:get read |
| CALL-07 | 03 | ✗ BLOCKED | No memory matrix; Hindsight env unset |
| MAIL-01 | 01 | ✗ BLOCKED | No invitation observation |
| MAIL-02 | 03 | ✗ BLOCKED | No recap-email counts |
| MAIL-03 | 03 | ✗ BLOCKED | No Build Plan PDF counts |

### Anti-Patterns Found

None. Scan of all six gap-closure implementation files found no TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER/`not yet implemented` markers.

### Human Verification Required

None listed separately: every unmet truth is a FAILED live leg above, not a present-but-unverified behavior. The owner live session is the gap closure.

### Gaps Summary

At HEAD 996564a the phase goal is not achieved, but the gap-closure code is complete. Plans 04 (0c90159) and 05 (525cd3e) closed all six review items (WR-01/02/03/04/05, IN-02) with file:line-verified implementation and 197/197 targeted tests passing — a genuine 7/12 must-have improvement over the prior 0/5, with zero regressions and zero allocation spent. The remaining five failures are the phase's own live success criteria (ROADMAP SC1–SC5), which require the single owner session (QA script steps 4–7, CONTEXT D-01) that has not run: the phase directory holds only the three unexecuted runbook plans (01–03) plus gap-closure plans/summaries. Per CONTEXT D-01/D-02, no code-level evidence stands in for the live observations, and the D-02 entry prerequisites (phase 38 clean, phase 39 texts on, HINDSIGHT_API_URL/API_KEY names, A/B addresses, allocation decision) remain unticked. Next step: owner clears D-02 and runs the single live session with phases 41 and 42, then executes plans 01–03 from recorded evidence via `/gsd-verify-work 40`. The code closures must land before that session (WR-04 was a pre-live gate) — they have.

---

_Verified: 2026-11-26T18:00:00Z_
_Verifier: Verify40Retry (gsd-verifier)_
