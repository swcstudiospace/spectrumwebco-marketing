---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: aimee-44-05
subsystem: ming-knowledge-base
tags: [copy, docs, ming-kb, wording]
requires: []
provides:
  - trimmed Group E knowledge-base greetings, FAQ and invite lines saying Ming
  - kept if-asked answers and brief H1 byte-identical for honest disclosure
affects: [plan 06 KB recrawl to live PALs]
actuals:
  tokens: 11000
  tasks: 5
  commits: 0
tech-stack:
  added: []
  patterns: [anchor-quoted copy edits with per-task grep verification, no test changes]
key-files:
  created: []
  modified: [docs/ming/00-ming-brief.md, docs/ming/06-faq-and-objections.md, docs/ming/13-mock-meeting-video-intake.md, docs/ming/14-mock-meeting-convex-and-supabase.md, docs/ming/15-mock-meeting-rag-assistant.md, docs/ming/16-mock-meeting-consented-voice.md, docs/ming/17-mock-meeting-member-dashboard.md, docs/ming/26-meeting-invites.md, docs/ming/README.md]
key-decisions:
  - "Group E before-to-after replacements applied exactly per D-04, nothing else touched"
  - "The if-asked answers (00-ming-brief.md lines 9 and 64) and the H1 stay byte-identical per D-02 and D-03"
requirements-completed: [WORD-02]
coverage:
  - id: T1
    description: "Brief identity line and host sentence"
    requirement: "WORD-02"
    verification:
      - kind: manual
        ref: "grep -F -c 'is the Solutions Architect who hosts intro calls for Spectrum Web Co' (1) plus two negated greps clean plus git diff stat confined to the file"
        status: pass
    human_judgment: false
  - id: T2
    description: "FAQ joins and transcription answers"
    requirement: "WORD-02"
    verification:
      - kind: manual
        ref: "both after-text greps count 1, both negated greps clean, diff stat confined to the file"
        status: pass
    human_judgment: false
  - id: T3
    description: "Five mock-meeting greetings"
    requirement: "WORD-02"
    verification:
      - kind: manual
        ref: "after-text count 1 in each of the five files, negated grep clean across all five, diff stat confined to the five files"
        status: pass
    human_judgment: false
  - id: T4
    description: "Meeting-invites description line"
    requirement: "WORD-02"
    verification:
      - kind: manual
        ref: "after-text grep count 1, negated grep clean, diff stat confined to the file"
        status: pass
    human_judgment: false
  - id: T5
    description: "Knowledge README citation line"
    requirement: "WORD-02"
    verification:
      - kind: manual
        ref: "after-text grep count 1, negated grep clean, diff stat confined to the file"
        status: pass
    human_judgment: false
duration: 15min
completed: 2026-10-14
status: complete
---

**Group E knowledge-base wording is just Ming: nine files carry the D-04 after-text, the if-asked answers and the brief H1 untouched.**

## Task 1: Brief identity line and host sentence

- `docs/ming/00-ming-brief.md` line 5, single-hunk diff (`@@ -5 +5 @@` only):
- Before: `Ming Chen (Ming on the site and on calls) is the SI Solutions Architect (Super Intelligence) who hosts intro calls for Spectrum Web Co, a Software Engineering Collective based in Sydney, Australia. Ming is an SI video host built on Tavus. She meets the visitor in an embedded Tavus room on spectrumweb.co that they booked (or started straight away) from spectrumweb.co/book, runs the conversation, and captures the detail so that Ove Govender, Founder & Principal Software Engineer, can follow up personally in writing.`
- After: `Ming Chen (Ming on the site and on calls) is the Solutions Architect who hosts intro calls for Spectrum Web Co, a Software Engineering Collective based in Sydney, Australia. She meets the visitor in an embedded Tavus room on spectrumweb.co that they booked (or started straight away) from spectrumweb.co/book, runs the conversation, and captures the detail so that Ove Govender, Founder & Principal Software Engineer, can follow up personally in writing.`
- Untouched per D-02/D-03: H1 (`# Ming Chen: SI Solutions Architect for Spectrum Web Co intro calls`), line 9 if-asked answer, line 64 disclosure bullet, and the `She meets the visitor in an embedded Tavus room ...` sentence (now opens after the deleted host sentence).
- Evidence: after-text grep count 1; negated greps for `is the SI Solutions Architect (Super Intelligence) who hosts intro calls` and `Ming is an SI video host built on Tavus.` clean; `git diff -U0` shows the single `@@ -5 +5 @@` hunk.

## Task 2: FAQ joins and transcription answers

- `docs/ming/06-faq-and-objections.md` line 45:
- Before: `Ming, an SI video host powered by Tavus, joins on time,`
- After: `Ming joins on time,`
- `docs/ming/06-faq-and-objections.md` line 77:
- Before: `On the call itself: Ming is an SI host, the call is transcribed so Ove can follow up,`
- After: `On the call itself, the conversation is transcribed so Ove can follow up,` (orchestrator copy polish at review, 2026-10-14: "the conversation is" replaces the planned "the call is" so the deletion does not double "call"; CONTEXT Claude's Discretion grammar rule)
- Nothing else in the file differs (diff stat: 2 insertions, 2 deletions in this file).
- Evidence: both after-text greps count 1; negated greps for `an SI video host powered by Tavus` and `Ming is an SI host` clean.

## Task 3: Five mock-meeting greetings

- In each of `docs/ming/13-mock-meeting-video-intake.md`, `docs/ming/14-mock-meeting-convex-and-supabase.md`, `docs/ming/15-mock-meeting-rag-assistant.md`, `docs/ming/16-mock-meeting-consented-voice.md`, `docs/ming/17-mock-meeting-member-dashboard.md` line 13:
- Before: `Ming: Hi, I'm Ming, an SI host built on Tavus. I'm here on behalf of Ove Govender at Spectrum Web Co.`
- After: `Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co.`
- Everything after the greeting in each file unchanged; nothing else in any of the five files differs (diff stat: 1 insertion, 1 deletion per file).
- Evidence: after-text grep count 1 in each of the five files; negated grep for `an SI host built on Tavus` clean across all five.

## Task 4: Meeting-invites description line

- `docs/ming/26-meeting-invites.md` line 17:
- Before: `whose description names the topic, the SI video host, the embedded video room on this site`
- After: `whose description names the topic, Ming, the embedded video room on this site`
- Nothing else in the file differs.
- Evidence: after-text grep count 1; negated grep for `the SI video host, the embedded video room` clean.

## Task 5: Knowledge README citation line

- `docs/ming/README.md` line 5:
- Before: `Ming, Spectrum Web Co's SI Solutions Architect (Super Intelligence) host on Tavus, cites during intro calls`
- After: `Ming, Spectrum Web Co's Solutions Architect on Tavus, cites during intro calls`
- Nothing else in the file differs.
- Evidence: after-text grep count 1; negated grep for `SI Solutions Architect (Super Intelligence) host on Tavus` clean.

## Plan-level verification

- Residual-phrase guard over the nine files (`SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host`, case-insensitive): zero hits. The D-02 kept answers (00-ming-brief.md lines 9 and 64: `she is Ming, the SI Solutions Architect, a Super Intelligence host built on Tavus`) do not literally match any guard alternative, so zero hits is the expected clean result with the honest answers intact.
- Kept-line check: `git diff -U0 -- docs/ming/00-ming-brief.md` shows only `@@ -5 +5 @@`; no hunk touches the H1, line 9, or line 64.
- Full nine-file diff stat: 9 files changed, 10 insertions, 10 deletions, confined to the plan's `files_modified`.
- Gates (npm test, lint, build, preflight) not run: executor contract leaves them to the orchestrator.

## Deviations

- None. Plan executed exactly as written; no new SI host style phrase introduced.

## Decisions

- None beyond the plan's D-04 replacements; no judgement calls needed.

## Self-Check

- All nine edited files exist and carry the after-text (verified by the greps above).
- No git writes performed (executor contract: read-only git); no commits to check.
- SUMMARY written to `.planning/phases/aimee-44-just-ming-drop-the-repeated-si-host-phrasing/aimee-44-05-SUMMARY.md`.

## Self-Check: PASSED
