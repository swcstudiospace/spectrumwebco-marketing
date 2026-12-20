---
phase: 30-si-wording-across-meeting-and-site
plan: "01"
subsystem: copy
tags: [si-wording, brand-copy, meeting-journey, blog-tags, knowledge-base]

# Dependency graph
requires:
  - phase: 30-si-wording-across-meeting-and-site
    provides: CONTEXT.md inventory with exact current and target strings plus the keep-list
provides:
  - SI copy across the meeting journey (MingRoom disclosure, booking, calendar invite, plan flows, discovery prompts, email fixture)
  - SI frontmatter tags on three blog posts, SI brand labels (OG card, deck, console, account, studio, news), SI KB line
affects: [31-in-video-generative-ui-overlays, ming-room-restructure, tavus-recrawl]

# Actuals (#2632)
actuals:
  tokens: 2100
  tasks: 3
  commits: 0

# Tech tracking
tech-stack:
  added: []
  patterns: [copy-only edits anchored on quoted inventory strings, no layout/logic/slug changes]

key-files:
  created: []
  modified:
    - components/draft/MingRoom.tsx
    - components/booking/BookingFlow.tsx
    - app/book/page.tsx
    - lib/rigs/states/booth.ts
    - app/api/meetings/route.ts
    - lib/ming-plan-flows.ts
    - lib/discovery-prompts.ts
    - scripts/render-emails.tsx
    - content/blog/bots-vs-agents.md
    - content/blog/cowork-applications.md
    - content/blog/typesafe-jev-decision-model.md
    - lib/og.tsx
    - lib/deck.ts
    - lib/rigs/states/console.ts
    - app/account/page.tsx
    - components/account/MemberStudio.tsx
    - app/news/page.tsx
    - docs/ming/04-discovery-questions.md

key-decisions:
  - "Applied the CONTEXT inventory verbatim; no paraphrase, no extra scope"
  - "Kept visitor-word AI strings in the email fixture and analysis fixtures as keep-list items"
  - "Left lib/engine/viewport.ts (peer's Phase 32 work) untouched"

patterns-established:
  - "Self-descriptive host/service/product copy says SI (Super Intelligence); third-party names, vendor categories, visitor quotes, ban list, comments, slugs and article bodies stay"

requirements-completed: [SIW-01, SIW-02, SIW-03, SIW-04, SIW-05]

coverage:
  - id: D1
    description: "Meeting journey reads SI with the not-a-person disclosure intact (SIW-01)"
    requirement: "SIW-01"
    verification:
      - kind: other
        ref: "grep Task-1 AI-survivor scan across 8 files (exit 1, no matches)"
        status: pass
      - kind: other
        ref: "grep Task-1 SI-string count across 8 files (= 11)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Blog tags, brand labels and KB line read SI with bodies unchanged (SIW-02/03/04)"
    requirement: "SIW-02"
    verification:
      - kind: other
        ref: "grep frontmatter `- AI` tag scan across 3 posts (exit 1, no matches)"
        status: pass
      - kind: other
        ref: "grep brand-label AI-survivor scan across 7 files (exit 1, no matches)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Keep-list holds; built-output scan and repo gates green (SIW-05)"
    requirement: "SIW-05"
    verification:
      - kind: other
        ref: "keep-list inspection: Vercel AI Gateway x2, news key ai, visitor topic lines intact"
        status: pass
      - kind: other
        ref: "npm run build + built-output scan + tsc/lint/test (orchestrator gates)"
        status: unknown
    human_judgment: true
    rationale: "Build, built-output scan, lint and tests run centrally by the orchestrator after the wave; executor must not run them."

# Metrics
duration: 12min
completed: 2026-10-12
status: complete
---

# Phase 30 Plan 01: SI Wording Across Meeting and Site Summary

**Copy-only sweep replacing every self-descriptive "AI" with "SI (Super Intelligence)" across the meeting journey, blog tags, brand labels and the discovery KB — 18 files, keep-list intact, gates pending orchestrator.**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-10-12 (UTC)
- **Completed:** 2026-10-12
- **Tasks:** 3 (2 edit tasks + keep-list inspection; no build/test per dispatch contract)
- **Files modified:** 18

## Accomplishments

- Meeting journey reads SI (SIW-01): room eyebrow "SI Solutions Architect", join disclosure "an SI (Super Intelligence) host, not a person", booking hint, book stage label, booth rig label, calendar invite description, plan-flow step, discovery question + probe comment, email fixture line.
- Three blog posts carry the SI frontmatter tag with titles, seo fields, bodies and FAQs untouched (SIW-02).
- Brand labels read SI: OG social card, deck facts/categories/coverage line, console rig + account page studio labels, all six MemberStudio strings, news "SI desk" text with key `ai` intact (SIW-03).
- KB line reads "teams running SI coding agents for KanbanOS" (SIW-04).
- Keep-list confirmed by inspection: Vercel AI Gateway (ming-plan-flows.ts:23, MemberStudio.tsx:35), visitor topic/fixture words, ban list, comments, guide slug, article bodies (SIW-05, source side).

## Task Commits

No per-task commits were made: per the dispatch contract the orchestrator commits executor files after verifying them. Working-tree changes are uncommitted and limited to the 18 plan files below.

1. **Task 1: Meeting journey says SI (SIW-01)** — uncommitted (8 files)
2. **Task 2: Blog tags, brand labels and KB say SI (SIW-02/03/04)** — uncommitted (10 files)
3. **Task 3: Keep-list inspection only** — no edits; build/scan/lint/tests deferred to orchestrator gates

## Files Created/Modified

- `components/draft/MingRoom.tsx` — eyebrow `{AGENT} · SI Solutions Architect`; disclosure `{AGENT} is an SI (Super Intelligence) host, not a person.` (lands before Phase 31 restructure)
- `components/booking/BookingFlow.tsx` — `Hosted by {AGENT}, our SI (Super Intelligence) host.`
- `app/book/page.tsx` — stage label `SI host · Embedded video room`
- `lib/rigs/states/booth.ts` — `st("Your SI host", …)`
- `app/api/meetings/route.ts` — calendar description `our SI video host` (wording only; no attendee data/token/URL touched — T-30-02)
- `lib/ming-plan-flows.ts` — `3. SI video meeting` + `The SI host meets the visitor…`; `role: "Vercel AI Gateway"` untouched
- `lib/discovery-prompts.ts` — `Are there any SI or Web3 parts…` + `SI/Web3 probe` comment
- `scripts/render-emails.tsx` — fixture `I'm Ming, the SI host for Spectrum Web Co.`; visitor topic lines untouched
- `content/blog/bots-vs-agents.md` — frontmatter tag `- SI` (body/FAQ untouched)
- `content/blog/cowork-applications.md` — frontmatter tag `- SI` (body/FAQ untouched)
- `content/blog/typesafe-jev-decision-model.md` — frontmatter tag `- SI` (body untouched)
- `lib/og.tsx` — `SI · WEB3 · SYDNEY, AUSTRALIA`
- `lib/deck.ts` — `SI and Web3 software…`, categories `SI · Agentic SDLC` / `SI · Creative operations` / `SI · Pay-to-rank`, `cover SI, Tech and Web3`
- `lib/rigs/states/console.ts` — `SI & Web3 Studio`
- `app/account/page.tsx` — `SI & Web3 Studio`
- `components/account/MemberStudio.tsx` — `interactive SI Solutions Architect (Tavus PAL)`, `### SI Primitives`, `{/* SI Primitives */}`, `SI & Agent Primitives`, `selected SI/Web3 modules`, `🤖 SI Agent:`; `Vercel AI Gateway` untouched
- `app/news/page.tsx` — text `SI desk`, key `ai` untouched
- `docs/ming/04-discovery-questions.md` — `teams running SI coding agents for KanbanOS`

## Decisions Made

- Applied the CONTEXT inventory verbatim (anchor on quoted current text, exact target text); no paraphrase and no layout, logic, slug, key or comment changes beyond the two named comments.
- `lib/engine/viewport.ts` appears in `git diff --stat` but is Phase 32 peer work (structural viewport change, unrelated to SI wording) — left untouched per the wave contract.
- Untracked files (`.mcp.json`, `SUPABASE-*.md`, `convex/_generated/`, `supabase/migrations/`) and `.planning/STATE.md` / `.planning/ROADMAP.md` untouched per contract.

## Deviations from Plan

None - plan executed exactly as written (Tasks 1–2 edits plus Task 3 keep-list inspection; build/scan/lint/tests intentionally deferred to orchestrator gates per dispatch instructions).

## Issues Encountered

None.

## Verification Results

- Task 1 survivor grep (11 AI patterns across 8 files): exit 1, zero matches — PASS.
- Task 1 SI count grep (11 SI patterns across 8 files): `11` — PASS.
- Task 2 frontmatter tag grep (`  - AI$` across 3 posts): exit 1, zero matches — PASS.
- Task 2 brand-label grep (14 AI patterns across 7 files): exit 1, zero matches — PASS.
- Keep-list inspection: `Vercel AI Gateway` present in `lib/ming-plan-flows.ts:23` and `MemberStudio.tsx:35`; news key `ai` intact; `scripts/render-emails.tsx` diff is exactly the 1-line fixture change — PASS.
- `git diff --stat`: exactly the 18 plan files changed by this executor, plus peer-owned `lib/engine/viewport.ts` (Phase 32, not mine) — scope confirmed.
- Orchestrator gates (2026-10-12, phases 30 and 32 together): `npx tsc --noEmit -p .` 0 errors; `npm run lint` 0 errors (4 pre-existing warnings in untracked `convex/_generated`); `npm test` 76 files, 1044 tests passed; `npm run build` passed (91 static pages).
- Built-output scan (throwaway `/tmp/si-scan.mjs` over 192 prerendered HTML/RSS/RSC/text outputs, OG PNG bytes excluded): 0 standalone AI outside the keep-list; remaining hits are keep-list names (19), the three AI-themed articles' own pages and RSS (340) and those articles' titles, blurbs and FAQ surfacing on /blog, related cards and llms.txt (41).
- Local production server: `/ming/kb` lists 33 documents; `/book` stage label reads "SI host · Embedded video room"; RSS categories show `SI` (4) and no `AI`; the rendered home social card reads "SI · WEB3 · SYDNEY, AUSTRALIA".

## Threat Flags

None — both threat-register mitigations hold: the MingRoom disclosure keeps the verbatim not-a-person statement alongside the brand term (T-30-01), and the calendar-invite edit is host-label wording only (T-30-02).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Both `MingRoom.tsx` SI lines landed first, so Phase 31 starts from the SI copy as required.
- Tavus knowledge recrawl (owner-run) still needed to carry the KB line into calls; guide slug rename still deferred — both noted in CONTEXT, out of scope here.

---
*Phase: 30-si-wording-across-meeting-and-site*
*Completed: 2026-10-12*
