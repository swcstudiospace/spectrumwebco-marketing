---
phase: aimee-44-just-ming-drop-the-repeated-si-host-phrasing
plan: 3
subsystem: editorial-copy
tags: [copy, guide, blog, readme, word-01]
requires: []
provides:
  - trimmed line-13 guide sentence saying Ming with frontmatter and disclosure intact
  - two trimmed Ming sentences in the introducing post
  - README Tavus PAL line
affects: [plan-06 kb recrawl and PAL re-provisioning]
actuals:
  tokens: 3000
  tasks: 3
  commits: 0
tech-stack:
  added: []
  patterns: [anchor-quoted copy-only replacements, no test changes per D-06]
key-files:
  created: []
  modified: [content/guides/ai-hosted-intro-call.md, content/blog/introducing-spectrum-web-co.md, README.md]
key-decisions:
  - "Group C carries exactly the D-04 before-to-after replacements and nothing else; frontmatter, slug, file name and guide line 19 stay byte-identical per D-02 and D-14"
requirements-completed: [WORD-01]
coverage:
  - id: T1
    description: "Guide intro sentence only (line 13)"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F -c after-text plus kept frontmatter title/description/seo_title hits, negated before-text grep, exactly one diff hunk"
        status: pass
    human_judgment: false
  - id: T2
    description: "Introducing post FAQ and joins lines"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F -c both after-texts, negated greps for both before-fragments"
        status: pass
    human_judgment: false
  - id: T3
    description: "README Tavus host line"
    requirement: "WORD-01"
    verification:
      - kind: grep
        ref: "grep -F -c Tavus PAL after-text, negated grep for SI host before-text"
        status: pass
    human_judgment: false
duration: 15min
completed: 2026-10-14
status: complete
---

**Group C trims the repeated SI host phrasing to just Ming across the guide, the introducing post and the README, while the guide disclosure and frontmatter stay word for word.**

## Task 1: Guide intro sentence only

- `content/guides/ai-hosted-intro-call.md` line 13, exactly one replacement:
  - Before: `Our intro calls are hosted by Ming Chen, our SI video agent, in the interactive video room on this site.`
  - After: `Our intro calls are hosted by Ming Chen in the interactive video room on this site.`
  - Rest of the line unchanged. Frontmatter `title` (`Getting the most from your SI-hosted intro call`), `description` and `seo_title` (`How to Prepare for an SI-Hosted Intro Call`) untouched; line 19 disclosure paragraph untouched; file name and slug unchanged.
- Evidence: after-text count 1; both kept frontmatter greps hit; negated before-text grep clean; `git diff -U0` shows exactly one `@@` hunk; `git diff --stat` shows 1 file, 1 insertion, 1 deletion.

## Task 2: Introducing post FAQ and joins lines

- `content/blog/introducing-spectrum-web-co.md`, exactly two replacements:
  - FAQ answer (line 28) fragment before: `Intro calls are hosted by Ming, an SI video host powered by Tavus, and Ove Govender reads every transcript` / after: `Intro calls are hosted by Ming, and Ove Govender reads every transcript`. Rest of the answer unchanged.
  - Joins line (line 176) fragment before: `Ming, our SI video host powered by Tavus, joins on time,` / after: `Ming joins on time,`. Rest of the line unchanged.
- Evidence: both after-text counts 1; negated greps for `an SI video host powered by Tavus` and `our SI video host powered by Tavus` clean; `git diff --stat` shows 1 file, 2 insertions, 2 deletions.

## Task 3: README Tavus host line

- `README.md` (line 134), exactly one replacement:
  - Before: `with Ming as the Tavus SI host.`
  - After: `with Ming as the Tavus PAL.`
  - Rest of the line unchanged; nothing else in the file differs.
- Evidence: after-text count 1; negated before-text grep clean; `git diff --stat` shows 1 file, 1 insertion, 1 deletion.

## Residual-phrase guard

- `git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- content/guides/ai-hosted-intro-call.md content/blog/introducing-spectrum-web-co.md README.md` returns only the kept guide hits flagged under D-02 and D-14: frontmatter lines 2, 3, 7 and the line-19 disclosure paragraph. No hits in the blog file or README.

## Deviations

- One mechanical self-correction inside Task 2: the first edit call replaced the whole FAQ answer line with the question text (a wrong replacement body). Caught immediately via re-read, the original answer line was recovered verbatim from `git diff` and re-applied with only the D-04 fragment changed. Final diff confirms exactly the two planned replacements; no other file touched. No scope deviation.

## Decisions

- Grammar needed no extra adjustment beyond the D-04 removals; each edited sentence reads naturally as written.
- No new SI host style phrase introduced anywhere.

## Self-Check: PASSED

- All three modified files exist and carry the after-text (grep counts verified above).
- `git status --short` for the three files shows only `M` entries, no untracked files, no deletions.
- No git write commands run (contract: orchestrator commits). No gates run (contract: orchestrator runs them once after all executors).
- SUMMARY lists each edit's before and after text as required.
