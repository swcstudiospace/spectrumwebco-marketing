---
phase: aimee-37.1-memory-identity-verification
plan: 3
subsystem: memory-identity-verification
tags: [copy, docs, ming-kb, pal-prompt, meetings-setup, vitest]
requires: [aimee-37.1-02]
provides:
  - emailed-link memory wording across booking page, both visitor emails, KB, prompt and setup doc
  - pinned render facts and clean venue/KB scans with no new docs file
  - operator grading matrix for CALL-07 with the native-tags consequence
affects: [phase-38 prompt provisioning and KB recrawl, phase-40 CALL-07 live check]
actuals:
  tokens: 22000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [copy-only amendments with render-test pins, slug-pinned KB edits without test changes, shared prompt blocks across profiles]
key-files:
  created: []
  modified: [lib/content.ts, emails/MeetingConfirmed.tsx, emails/MeetingInvite.tsx, lib/meeting-confirmed-email.test.ts, lib/meeting-invite-email.test.ts, docs/ming/21-privacy-memory-and-data.md, docs/ming/09-tools-slides-and-voice.md, docs/ming/00-ming-brief.md, scripts/tavus-pal.mjs, MEETINGS-SETUP.md]
key-decisions:
  - "Every same-email memory claim becomes an emailed-link claim verbatim per D-11, including the brief and the PAL lines"
  - "The in-scope grep is clean for with-the-same-email; the one residual is the unrelated 26-meeting-invites link-delivery line"
  - "Prompt and guardrail change only the memory sentence; budget verdict left to orchestrator-run preflight with the keep-guardrail fallback"
requirements-completed: [MEM-04]
coverage:
  - id: T1
    description: "Booking page and visitor email copy with pinned render facts"
    requirement: "MEM-04"
    verification:
      - kind: unit
        ref: "npx vitest run lib/meeting-confirmed-email.test.ts lib/meeting-invite-email.test.ts (emailed-link facts render in both modes and both suites)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
  - id: T2
    description: "Knowledge base and operator setup with clean scans"
    requirement: "MEM-04"
    verification:
      - kind: unit
        ref: "npx vitest run lib/ming-venue.test.ts lib/ming-kb.test.ts (venue and index-count scans green, no new file)"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
  - id: T3
    description: "PAL prompt and guardrail memory lines in the shared blocks"
    requirement: "MEM-04"
    verification:
      - kind: unit
        ref: "npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/preflight.test.ts plus orchestrator-run npm run preflight for the 5000-token budget"
        status: not-run (executor contract: orchestrator runs gates)
    human_judgment: false
duration: 40min
completed: 2026-10-13
status: complete
---

**No shipped surface promises same-email memory anymore: page, inbox, KB, prompt and setup doc all require the emailed link.**

## Task 1: Booking page and visitor email copy

- `lib/content.ts`: host body clause → "keeps notes between calls you join from the link in your email"; points entry → "Keeps notes between calls you join from the link in your email". Nothing else touched.
- `emails/MeetingConfirmed.tsx` / `emails/MeetingInvite.tsx`: the keeps-notes fact → "She keeps notes between calls you join from the link in your email" (the invitation carries the key, so it must not contradict the confirmation). Structure, subjects, buttons, ICS untouched.
- `lib/meeting-confirmed-email.test.ts`: facts entry → "link in your email". `lib/meeting-invite-email.test.ts`: render case pins "link in your email".

## Task 2: Knowledge base and operator setup

- `docs/ming/21-privacy-memory-and-data.md`: scope line → emailed-link; spoken Outcome → "I remember notes between our calls when you join from the link in your email, and I will say when I am using one"; Remembered sentence likewise; plus one guarded Boundary entry for empty recall ("I keep notes between our calls only when you join from the link in your email, and I don't have anything from you that way yet. Ove confirms everything in writing.").
- `docs/ming/09-tools-slides-and-voice.md`: memory paragraph → emailed-link. `docs/ming/00-ming-brief.md`: capabilities bullet → "Carry notes across calls joined from the link in the visitor's email, …"; guardrail bullet → "Notes carry across calls joined from the link in the visitor's email; …". No test changes (suites pin slugs, names and synthetic fixtures only). No new `docs/ming` file.
- `MEETINGS-SETUP.md`: `TAVUS_MEMORY` qualified as verified-only with the emailed-link rule; new `### Memory needs the emailed link` section (key in `#k=`, visitor-mail-only producer, plain reply/SMS/owner/ICS, `joinRoom` contract, four fail-closed gates, legacy rows unverified, summon-tags consequence, Hindsight-graded CALL-07 matrix, Resend tracking off, mid-call residual); `joinRoom` paragraph gains the `emailKey` contract line; QA step 1 marks the text-link join unverified.
- Grep verdict: `with the same email` returns no match across `docs/ming`, `lib/content.ts`, `emails` and `scripts/tavus-pal.mjs`. The sole `same email` residual is the unrelated `26-meeting-invites.md:31` link-delivery line the plan exempts.

## Task 3: PAL prompt and guardrail memory lines

- `scripts/tavus-pal.mjs`: Memory section → "Notes carry across calls joined from the emailed link; take corrections. …"; `memory_transparency` guardrail → "Notes carry across calls joined from the emailed link. …". Both live in the shared blocks every profile carries; nothing else touched, no env name, SI voice, no banned phrase.
- Budget note for the orchestrator: each line grows by about a word (~1–2 tokens) against ~13 tokens of headroom on the meet prompt (4,987/5,000), so preflight is expected to pass — but per D-11 the verdict comes from `npm run preflight`, and if it trips, the guardrail stays while the prompt line is reported back instead of trimming anything. No test file changed in this task.

## Deviations

- None from the plan's copy or scope. Two mechanical notes: the 21 Remembered edit replaced the whole paragraph line (single-line file) with only the clause changed, verified against the raw read; the 09/setup edits anchored on code text with raw re-reads throughout.
- Copy hygiene checked inline: curly apostrophes preserved where the file uses them, SI voice kept, no price/date/effort/team-size phrase added (durations like "minute"/"window" match existing setup usage).

## Review and security fixes

- **IN-01:** `LiveCompanionDraft` renders `<LiveSubscriber key={token} …/>`, mirroring `MingRoomOwner`'s keyed replacement so a token change retires the previous subscriber. Effect dependencies unchanged.
- **IN-02:** the pending test is narrowed to "never marks on early, over or lease-pending joins", plus a new uncertain-lookup case proving the claim-time mark is load-bearing: hung Tavus plus a keyed claim answers `pending` with `emailVerifiedAt` set, and after the lease lapses a failed list still answers `pending` with the mark standing and no second create. The mark itself did not move.
- **IN-03:** `emailCardPath` validates the token too (32-hex) and falls back to the plain path otherwise, with a malformed-token case in `convex/lib/draft.test.ts`. The booking route already builds the keyed URL only from a valid `cardToken`, so its behaviour is unchanged.
- **A2 residual broadened:** the setup residual now states that any keyed join inside the window verifies the whole meeting for every card-link holder, including a recipient joining an invite for a call they did not book. Mitigation in place: both key-carrying visitor templates (`MeetingInvite`, `MeetingConfirmed`) carry a `SmallPrint` line, "Didn't book this call? Ignore this email and don't join it.", pinned by `book this call` render assertions in both email suites; hiding `cardUrl` from the booking reply is recorded as the owner's open option to close it fully.
- **Operator notes:** replies quote the keyed link into the reply-to inbox, so meeting links from replies are never opened; verifying Resend click tracking is off for the sending domain is an explicit pre-phase-40 check. One sentence each, no em dashes.

## Verify commands for the orchestrator

- `npx vitest run lib/meeting-confirmed-email.test.ts lib/meeting-invite-email.test.ts`
- `npx vitest run lib/ming-venue.test.ts lib/ming-kb.test.ts`
- `npx vitest run lib/tavus-pal-script.test.ts lib/tavus-drift.test.ts lib/preflight.test.ts`
- `grep -r "with the same email" docs/ming lib/content.ts emails scripts/tavus-pal.mjs` (expect no match)
- `npm run preflight` (budget gate with the D-11 fallback)
- Gates owned by the orchestrator: full gate of tsc, lint, suite, build, harness sweep.
