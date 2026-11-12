---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: 4
subsystem: ming-spoken-identity
tags: [copy, pal-prompt, meetings-setup, vitest]
requires: []
provides:
  - trimmed per-call greeting opening on I am Ming with no title
  - shared callContext role line carrying the just-Ming instruction for both channels
  - subtractive PAL identity paragraph with disclosure, hard-rule, guardrail, hotwords and trailing sentence byte-identical
  - deleted wording-pinning assertions with nothing re-pinned
  - both dry-run budget numbers under the D-07 gate
affects: [plan-06 PAL re-provisioning and KB recrawl, phase-40 live grader disclosure-before-greeting note]
actuals:
  tokens: 9000
  tasks: 4
  commits: 0
tech-stack:
  added: []
  patterns: [subtractive-only prompt edit with byte-identical disclosure lines, wording-pin deletion without re-pinning]
key-files:
  created: []
  modified: [convex/lib/tavus.ts, convex/meetings.test.ts, scripts/tavus-pal.mjs]
key-decisions:
  - "The introduce-yourself-as-just-Ming instruction lives only in the per-call callContext, never in the PAL prompt, per D-04 Group D and D-14"
  - "The trailing person-answer sentence stays byte-identical per D-14; disclosure, hard-rule, guardrail and hotwords stay byte-identical per D-02"
  - "The expected --check drift against the live PALs and the stale phase-38 VERIFICATION are recorded as non-defects per D-08"
requirements-completed: [WORD-02]
coverage:
  - id: T1
    description: "Greeting and shared role line say Ming with no title"
    requirement: "WORD-02"
    verification:
      - kind: grep
        ref: "grep -F -c \"I'm ${AGENT}. I started at ${BRAND} two years ago\" convex/lib/tavus.ts (= 1) and grep -F -c 'You are the Solutions Architect for this call.' convex/lib/tavus.ts (= 1), both negated SI greps empty"
        status: pass
    human_judgment: false
  - id: T2
    description: "Wording-pinning assertions deleted with nothing re-pinned"
    requirement: "WORD-02"
    verification:
      - kind: grep
        ref: "negated greps for both deleted assertion texts return no match; diff stat shows 2 deletions in convex/meetings.test.ts only"
        status: pass
    human_judgment: false
  - id: T3
    description: "PAL identity paragraph drops only the SI descriptors"
    requirement: "WORD-02"
    verification:
      - kind: grep
        ref: "grep -F -c 'the Solutions Architect who hosts intro calls for ${BRAND}' (= 1), trailing person-answer sentence present, all negated greps empty, diff stat 1 insertion 1 deletion"
        status: pass
    human_judgment: false
  - id: T4
    description: "Budget proven by both dry runs and disclosures byte-identical"
    requirement: "WORD-02"
    verification:
      - kind: dry-run
        ref: "node scripts/tavus-pal.mjs --dry-run --skip-documents (meet: 19932 chars / ~4983 tokens) and --outbound (voice: 19903 chars / ~4976 tokens); git diff -U0 shows exactly one hunk at line 172"
        status: pass
    human_judgment: false
duration: 20min
completed: 2026-10-14
status: complete
---

**What Ming says now opens on just Ming while the disclosure still speaks first.**

## Task 1: Greeting and callContext role line (`convex/lib/tavus.ts`)

Two replacements, nothing else in this file.

**Edit 1 — greeting (line 105).**

- Before: `Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}, the SI Solutions Architect at ${BRAND}. I started at ${BRAND} two years ago alongside ${FOUNDER.split(" ")[0]}, in sales and marketing, and after hundreds of meetings I moved into the collective's Solutions Architect role so I can architect on the call. It has been an unreal journey.`
- After: `Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. I started at ${BRAND} two years ago alongside ${FOUNDER.split(" ")[0]}, in sales and marketing, and after hundreds of meetings I moved into the collective's Solutions Architect role so I can architect on the call. It has been an unreal journey.`
- Only the `, the SI Solutions Architect at ${BRAND}` clause was dropped; the rest of the greeting is unchanged.

**Edit 2 — callContext role section (line 87).**

- Before: `You are the SI Solutions Architect for this call. Work the ordered question checklist ...`
- After: `You are the Solutions Architect for this call. Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked. Work the ordered question checklist ...`
- The remainder of the role line (checklist, draft framing, no-price rule) is unchanged. `callContext` is shared by both channels, so the voice room gets the just-Ming instruction too, per D-05.

**Untouched:** the voice greeting (`Hi ${firstName(visit.name)}, this is ${AGENT}. This is a voice-only follow-up ...`) is byte-identical — the diff shows only the two lines above.

## Task 2: Delete the wording-pinning assertions (`convex/meetings.test.ts`)

Deleted exactly two lines, added nothing anywhere in the file:

- Deleted: `expect(body.conversational_context).toContain("You are the SI Solutions Architect for this call.");`
- Deleted: `expect(body.custom_greeting).toContain("SI Solutions Architect");`
- No replacement assertion; no new wording is pinned, per D-06. Diff stat: 2 deletions in this file only.

## Task 3: PAL identity paragraph (`scripts/tavus-pal.mjs`)

One line changed (line 172, shared by both profiles); subtractive only.

- Before: `You are ${AGENT} ${AGENT_SURNAME}, the SI Solutions Architect (Super Intelligence) who hosts intro calls for ${BRAND}, ... ${outbound ? ... : `You run intro calls with founders, teams and businesses who booked through ${domain}, in the embedded SI video room on this site.`} Your job is ... If asked whether you are a person, say you are ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person, and that ${founderFirst} follows up.`
- After: `You are ${AGENT} ${AGENT_SURNAME}, the Solutions Architect who hosts intro calls for ${BRAND}, ... ${outbound ? ... : `You run intro calls with founders, teams and businesses who booked through ${domain}, in the embedded video room on this site.`} Your job is ... If asked whether you are a person, say you are ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person, and that ${founderFirst} follows up.`
- Exactly two phrase drops: `the SI Solutions Architect (Super Intelligence) who hosts intro calls` → `the Solutions Architect who hosts intro calls`, and `in the embedded SI video room on this site.` → `in the embedded video room on this site.`
- The trailing person-answer sentence is byte-identical; nothing was added to the PAL prompt (no `Introduce yourself as just` anywhere in the file). Disclosure fields (`disclosure_type`, `verbal_disclosure`, `visual_disclosure`), the hard rule, the `honest_ai_disclosure` guardrail, the STT hotwords line and all wiring lines are byte-identical — the scoped diff holds exactly one hunk at line 172.

## Task 4: Budget and disclosure integrity evidence

Offline dry runs (no provider call, nothing written):

| Profile | Characters | Tokens (Math.round chars/4, as printed) | Budget |
|---|---|---|---|
| meet (`--dry-run --skip-documents`) | 19932 | ~4983 | under 19,998 chars and 5,000 tokens |
| voice (`--dry-run --skip-documents --outbound`) | 19903 | ~4976 | under 19,998 chars and 5,000 tokens |

Both sit against the D-07 expectations (near 19,933 meet and 19,901 voice; the ~26-character shrink from dropping the SI descriptors).

Disclosure evidence: `git diff -U0 -- scripts/tavus-pal.mjs` shows exactly one hunk (`@@ -172 +172 @@`), so no hunk touches any D-02 line or the trailing sentence. Residual-phrase guard over the three files returns hits only on the kept D-02 lines in `scripts/tavus-pal.mjs` — the hotwords line (295) and the two disclosure fields (342–343) — and nothing in `convex/lib/tavus.ts` or `convex/meetings.test.ts`.

Expected non-defects per D-08: `node scripts/tavus-pal.mjs --check` will report drift against the live PALs until WORD-03 (plan 06) re-provisions them, and phase 38's VERIFICATION goes stale until re-verified after WORD-03. Neither is a defect.

Phase-40 grading note per D-12: the live check "she discloses that she is an SI host and that the call is transcribed" still holds, but the disclosure now comes from the Tavus spoken disclosure before the greeting; the greeting itself says only "I'm Ming" plus the transcription heads-up.

## Deviations

- None — plan executed exactly as written. No repo gate run (orchestrator runs gates after all wave-1 plans); no provider write (plan 06).

## Decisions

- "The introduce-yourself-as-just-Ming instruction lives only in the per-call callContext, never in the PAL prompt"
- "The trailing person-answer sentence stays byte-identical; disclosure, hard-rule, guardrail and hotwords stay byte-identical"
- "The expected --check drift and stale phase-38 VERIFICATION are recorded as non-defects"

## Self-Check

- `convex/lib/tavus.ts` diff: 2 lines changed (greeting + role line), voice greeting untouched — confirmed.
- `convex/meetings.test.ts` diff: 2 lines deleted, nothing added — confirmed.
- `scripts/tavus-pal.mjs` diff: exactly one hunk at line 172 — confirmed.
- Meet dry run 19932 chars / ~4983 tokens; voice dry run 19903 chars / ~4976 tokens — both observed from actual runs, both under budget.
- Full diff stat touches only the three plan files — confirmed.

## Self-Check: PASSED
