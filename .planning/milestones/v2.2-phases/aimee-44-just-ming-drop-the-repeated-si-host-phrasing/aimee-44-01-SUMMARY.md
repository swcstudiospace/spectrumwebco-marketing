---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-01
subsystem: site-and-ui-copy
tags: [copy, ming, booking, rigs]
requires: []
provides:
  - group-a site and UI copy saying Ming with no host restatement outside disclaimers
  - consent line and seo description byte-identical with the seo hit flagged under D-14
affects: [plan-06 kb recrawl and PAL re-provisioning after merge and deploy]
actuals:
  tokens: 9000
  tasks: 7
  commits: 0
tech-stack:
  added: []
  patterns: [anchor-quoted copy amendments with AGENT interpolation, template-literal conversion for interpolated titles]
key-files:
  created: []
  modified: [lib/content.ts, components/booking/BookingFlow.tsx, app/book/page.tsx, lib/rigs/meta.ts, lib/rigs/states/booth.ts, lib/ming-plan-flows.ts]
key-decisions:
  - "Book page label uses the AGENT constant from @/convex/lib/site as a template literal, keeping the label key host that booth.ts refers to"
  - "booking.host.title becomes a template literal so AGENT interpolates"
  - "booking.seo.description and the consent line left byte-identical per D-02 and D-14"
requirements-completed: [WORD-01]
coverage:
  - id: T1-T7
    description: "Group A copy replacements with residual-phrase guard and disclaimer check"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "residual-phrase guard over the six files returns only the kept lib/content.ts:1114 booking.seo.description hit"
        status: pass
      - kind: grep
        ref: "consent line present byte-identical; git diff shows no hunk touching it"
        status: pass
    human_judgment: false
duration: 25min
completed: 2026-10-14
status: complete
---

**Group A site and UI copy says Ming everywhere except the disclaimers; consent and seo description untouched.**

## Task 1: lib/content.ts pricing and intro-call FAQ lines

- Pricing FAQ answer (`home.faq`, about line 200):
  - Before: `Nothing on the website, and nothing said by the SI host on an intro call, is a quote or an offer`
  - After: `Nothing on the website, and nothing said on an intro call, is a quote or an offer`
- Intro-call FAQ answer (about line 220), two fragments in the one string:
  - Before: `${AGENT}, an SI Solutions Architect host powered by Tavus, joins on time,`
  - After: `${AGENT} joins on time,`
  - Before: `and the SI host never quotes prices or makes commitments`
  - After: `and ${AGENT} never quotes prices or makes commitments`
- Evidence: `grep -F -c 'nothing said on an intro call'` → 1; `grep -F -c '${AGENT} joins on time,'` → 1; both negated greps clean.

## Task 2: lib/content.ts booking block lines

- Home booking body (`contact.book.body`, about line 1099):
  - Before: `${AGENT}, our SI Solutions Architect host, takes the call, and Ove follows up personally.`
  - After: `${AGENT} takes the call, and Ove follows up personally.`
- Booking intro (`booking.intro`, about line 1117):
  - Before: `hosted by ${AGENT}, our SI Solutions Architect. Tell her`
  - After: `hosted by ${AGENT}. Tell her`
- Booking host title (`booking.host.title`, about line 1120, plain string → template literal):
  - Before: `An SI Solutions Architect host. A human follow-up.`
  - After: `${AGENT} on the call. A human follow-up.`
- Booking host body (`booking.host.body`, about line 1121):
  - Before: `${AGENT}, our SI Solutions Architect powered by Tavus, joins the embedded video room on time,`
  - After: `${AGENT} joins the embedded video room on time,`
- Booking steps (`booking.next.points`, about line 1139):
  - Before: `${AGENT}, our SI host, joins about a minute before your time`
  - After: `${AGENT} joins about a minute before your time`
- Kept and flagged per D-14: `booking.seo.description` still reads `Our SI Solutions Architect host takes the brief` (line 1114). Consent line (1151) byte-identical: `I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed, and I agree to the Privacy Policy.`
- Evidence: both positive greps → 1; seo keep-text present; all three negated greps clean; `git diff --stat -- lib/content.ts` shows only lib/content.ts.

## Task 3: components/booking/BookingFlow.tsx hosted-by hint

- Before: `Hosted by {AGENT}, our SI (Super Intelligence) host. She joins the embedded video room on her own.`
- After: `Hosted by {AGENT}. She joins the embedded video room on her own.`
- Evidence: positive grep → 1; negated `our SI (Super Intelligence) host` grep clean; diff stat confined to the file. AGENT import already present; JSX and booking logic untouched.

## Task 4: app/book/page.tsx host label

- Added `import { AGENT } from "@/convex/lib/site";` (placed with the `@/` imports).
- Before: `{ key: "host", text: "SI host · Embedded video room" }`
- After: `{ key: "host", text: `${AGENT} · Embedded video room` }`
- Evidence: `Embedded video room` → 1; old label gone; key `host` unchanged; diff shows only the import plus the label line.

## Task 5: lib/rigs/meta.ts booth spec chip

- Added `import { AGENT } from "@/convex/lib/site";`.
- Before: `booth: { title: "Holo Booth", spec: ["1 SI host", "video room", "30 min", "Sydney time"], span: 1.15 }`
- After: `booth: { title: "Holo Booth", spec: [AGENT, "video room", "30 min", "Sydney time"], span: 1.15 }`
- Evidence: `"1 SI host"` gone from the file; every other spec string untouched.

## Task 6: lib/rigs/states/booth.ts state title

- Added `import { AGENT } from "@/convex/lib/site";`.
- Before: `host: st("Your SI host", [6, -5, 18.5, 2.8], {`
- After: `host: st(`Meet ${AGENT}`, [6, -5, 18.5, 2.8], {`
- Evidence: `Meet ${AGENT}` → 1; `Your SI host` gone; rest of the `st(...)` call unchanged.

## Task 7: lib/ming-plan-flows.ts step description

- Added `import { AGENT } from "@/convex/lib/site";`.
- Before: `{ step: "3. SI video meeting", role: "Tavus", desc: "The SI host meets the visitor in an embedded video room on this site" }`
- After: `{ step: "3. SI video meeting", role: "Tavus", desc: `${AGENT} meets the visitor in an embedded video room on this site` }`
- Evidence: new desc → 1; `3. SI video meeting` → 1; role `Tavus` unchanged; old description gone.

## Verification (plan-level)

- Residual-phrase guard over the six files returns exactly one hit: `lib/content.ts:1114`, the kept `booking.seo.description` flagged under D-14.
- Disclaimer check: `git diff -- lib/content.ts` contains no hunk touching the consent line or the seo description; the book label key `host` still exists.
- Gates (`npm test`, lint, build, preflight) not run — orchestrator runs them after all wave-1 plans, per the plan and the executor contract.

## Deviations

- One mechanical self-correction inside Task 4 scope: the first import edit replaced line 6 (`import { booking } ...`) instead of inserting; restored it immediately with an insert and reordered so `@/convex/lib/site` precedes `@/lib/*`. Final diff verified to contain only the intended import plus the label line. No scope change.
- No Rule 1–4 deviations: no bugs found, no missing functionality, no blockers, no architectural changes.

## Decisions

- Import path `@/convex/lib/site` used in all four files needing AGENT (matches the existing `@/` alias convention; `lib/content.ts` keeps its existing relative import).
- No new "SI host" style phrase introduced anywhere.

## Self-Check

- All six plan files exist and carry the after-text (grep evidence above).
- SUMMARY written at `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-01-SUMMARY.md`.
- No git writes performed (read-only `git diff`/`grep`/`status` only), per the executor contract; commits are the orchestrator's job.
- No other plan's files touched; concurrent executors' changes observed but left alone.

## Self-Check: PASSED
