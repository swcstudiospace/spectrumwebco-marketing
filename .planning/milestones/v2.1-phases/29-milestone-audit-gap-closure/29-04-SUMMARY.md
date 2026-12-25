---
phase: 29-milestone-audit-gap-closure
plan: 29-04
subsystem: knowledge-base
tags: [tavus, ming-kb, pdf, vitest, nextjs-routing, web-crypto]
requires:
  - phase: 16-21-embedded-room
    provides: [embedded Tavus video room on /meeting/<token> as the only intro-call venue]
  - phase: 28-docs-kb
    provides: [docs/ming chapters and presentation decks served from /ming routes]
provides:
  - Venue claims corrected to the embedded room across docs/ming and the blog (D-11)
  - Chapter decks equal to the BUILD_PLANS catalogue with committed vitest guards
  - Presentations 404 hardening, docs/ming tracing include, key-parity coverage (D-12)
affects: [29-05-docs-env-hygiene, tavus-recrawl, ming-prompt]
actuals:
  tokens: 8000
  tasks: 3
  commits: 4
tech-stack:
  added: []
  patterns: [negation-aware venue-phrase guard, catalogue-as-truth deck-text guard, cross-runtime key parity]
key-files:
  created: [lib/ming-venue.test.ts, lib/ming-decks.test.ts, lib/site-key-parity.test.ts]
  modified: [docs/ming/01-what-we-build.md, docs/ming/03-reference-architectures.md, docs/ming/06-faq-and-objections.md, docs/ming/07-sample-build-plans.md, docs/ming/08-speech-and-edge-cases.md, docs/ming/10-sample-meeting-transcripts.md, content/blog/introducing-spectrum-web-co.md, docs/ming/presentations/video-intake.pdf, docs/ming/presentations/consented-voice.pdf, docs/ming/presentations/convex-and-supabase.pdf, docs/ming/presentations/rag-assistant.pdf, docs/ming/presentations/member-dashboard.pdf, next.config.ts, app/ming/presentations/[slug]/route.ts, app/ming/presentations/[slug]/route.test.ts]
key-decisions:
  - "D-11: venue passages rewritten to the embedded Tavus video room; negations and customer-product calendar mentions kept"
  - "D-11: decks patched byte-level with a throwaway script (deleted) rather than a committed generator"
  - "D-12: /ming tracing include, presentations 404 KB headers, node/Web Crypto key parity"
requirements-completed: [GAP-04]
coverage:
  - id: D1
    description: "Venue wording holds across docs/ming and the blog, pinned by a negation-aware guard"
    requirement: "GAP-04"
    verification:
      - kind: unit
        ref: "lib/ming-venue.test.ts#names no stale intro-call venue"
        status: pass
    human_judgment: false
  - id: D2
    description: "Chapter decks state the catalogue first slices, pinned by a deck-text guard"
    requirement: "GAP-04"
    verification:
      - kind: unit
        ref: "lib/ming-decks.test.ts#states the catalogue first slice"
        status: pass
    human_judgment: false
  - id: D3
    description: "Presentations 404s carry KB headers, tracing pins docs/ming, key derivations agree"
    requirement: "GAP-04"
    verification:
      - kind: unit
        ref: "lib/site-key-parity.test.ts#derives the same key for each purpose in node and in Web Crypto"
        status: pass
      - kind: unit
        ref: "app/ming/presentations/[slug]/route.test.ts#rejects traversal and unknown slugs"
        status: pass
    human_judgment: false
  - id: D4
    description: "Tavus recrawl picks up the rewritten passages so Ming states the room on live calls"
    requirement: "GAP-04"
    verification: []
    human_judgment: true
    rationale: "Recrawl and PAL provisioning are unrun human operator steps (plan hard boundary); no automation can prove the live PAL reads the new text"
duration: 10min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 04: Knowledge venue, decks, hardening Summary

**Stale Meet/Calendar venue claims removed from six knowledge docs and the blog, five chapter decks repaired to the BUILD_PLANS catalogue with two committed vitest guards, plus route tracing, 404-header and key-parity hardening — full suite green (984 tests).**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-10-12T05:30Z
- **Completed:** 2026-10-12T05:40Z
- **Tasks:** 3
- **Files modified:** 18 (7 prose, 5 PDF binaries, 3 new tests, 3 route/config)

## Accomplishments

- D-11 venue wording: docs 01, 03, 06, 07, 08, 10 rewritten to the embedded Tavus video room on `/meeting/<token>`; blog FAQ and closing fixed; `lib/ming-venue.test.ts` (34 tests) pins all 33 knowledge docs with negation-aware phrases
- D-11 decks: five chapter PDFs patched to the catalogue first slices (video-intake calendar-to-room plus four sibling drifts); `lib/ming-decks.test.ts` (28 tests) guards first-slice equality, technology allow-list and venue phrases; how-we-build.pdf untouched
- D-12 hardening: `/ming/**` tracing include, presentations 404s carry `noindex` + KB cache headers, `lib/site-key-parity.test.ts` proves node HMAC and Web Crypto HMAC agree for `tavus` and `notify`
- No new env names, no new dependencies; throwaway patch script lived under `/tmp` and is deleted

## Task Commits

Each task was committed atomically:

1. **Task 1: Venue rewrites, blog fix, and venue guard** - `9b624db` (fix)
2. **Task 2: Deck repair with a throwaway patch script plus the deck guard** - `55667cc` (fix)
3. **Task 3: Route hardening, key parity, and closing verification** - `e02379f` (fix)

**Plan metadata:** summary commit recorded on push (docs)

## Files Created/Modified

- `docs/ming/01-what-we-build.md` - Convex workflow without calendar provisioning; Tavus hosts the embedded room; supporting-services line
- `docs/ming/03-reference-architectures.md` - Pattern A components, data flow and first slice rewritten room-only
- `docs/ming/06-faq-and-objections.md` - FAQ remote line and intro-call description use the embedded room
- `docs/ming/07-sample-build-plans.md` - Video-intake draft and first slice equal the catalogue; sample-plan calendar lines kept (customer-product context, allowed)
- `docs/ming/08-speech-and-edge-cases.md` - Slides section rewritten from docs/ming/09: deck on the Tavus surface, never claim a slide is visible unless it is
- `docs/ming/10-sample-meeting-transcripts.md` - Video-intake flow draft, first slice and open question equal the catalogue; readback/answer/beat kept coherent (slot, not calendar)
- `content/blog/introducing-spectrum-web-co.md` - FAQ answer and closing passage say the embedded video room
- `docs/ming/presentations/{video-intake,consented-voice,convex-and-supabase,rag-assistant,member-dashboard}.pdf` - First-slice lines equal the catalogue; Length/xref rebuilt; page counts unchanged
- `lib/ming-venue.test.ts` - New: 33-file floor plus per-file negation-aware venue-phrase scan naming file and line
- `lib/ming-decks.test.ts` - New: Tj-text extraction, first-slice equality (first sentence for consented-voice), longest-first technology allow-list, venue phrases
- `lib/site-key-parity.test.ts` - New: node vs Web Crypto `siteKey` equality for both purposes
- `next.config.ts` - `"/ming/**": ["./docs/ming/**"]` beside the fonts tracing entry
- `app/ming/presentations/[slug]/route.ts` - Both 404 paths spread `KB_HEADERS` via the shared `notFound()`
- `app/ming/presentations/[slug]/route.test.ts` - 404 branch asserts `x-robots-tag: noindex` and the KB cache-control

## Decisions Made

- D-11: kept the customer's own calendar wherever it is their product integration (docs 13 untouched; 07 current-state/data/constraints/open-question calendar lines kept; 03 line 22 open question kept) and kept the 09 negated mentions verbatim pattern ("not Google Meet", "never on Google Meet"); the guard encodes exactly these allowances
- D-11: chose the throwaway byte-level patch over a committed generator — the decks are tiny uncompressed PDF 1.4 files, so patching preserves the exact served format while a react-pdf generator would change compression, size and rendering with no in-repo analog; the committed deck guard carries the lasting protection
- D-11: transcript lines 27/29/31 in doc 10 were updated beyond the named line 19 because the new catalogue open question ("which slot") made the calendar readback incoherent; practice-transcript fiction, no feature claim
- D-12: one `notFound()` edit covers both 404 paths since the readFile miss funnels through it

## Deviations from Plan

None - plan executed exactly as written. (The doc-10 readback follow-through above is inside the task's stated "keep 07 and 10 in sync" instruction, not a deviation.)

## Issues Encountered

- Node `.mjs` runs as ESM: the throwaway patcher was copied to `.cjs` for `require` — throwaway only, no repo impact
- First PDF validation script had a split bug (`"endstream"` contains `"stream\n"`); revalidated with single-split parsing — all five decks report correct `/Length`, xref offsets and `%PDF-`/`%%EOF` framing, and `pdftotext`/`pdfinfo` parse them

## Verification

- Targeted: `lib/ming-venue.test.ts`, `lib/ming-decks.test.ts`, `lib/site-key-parity.test.ts`, presentations route test — 65 passed
- Guard negative proof: the same phrase patterns match 13 stale lines on the HEAD versions of the six docs and the HEAD video-intake deck lacks the catalogue slice
- `npx tsc --noEmit --incremental false` — zero errors; `npm run lint` — 0 errors (4 warnings, all in untracked `convex/_generated/`)
- Full `npm test` — 71 files, 984 passed
- No convex changes (no esbuild needed); no script changes (no dry runs needed); `npm run build` not run per shared-tree contract

## Cross-plan needs

None. No file outside this plan's `files_modified` needed a change. Note for plan 29-05 (docs/env hygiene): this plan adds **no new environment names** — the final env-name list it needs still comes from plan 29-01's SUMMARY (`SMS_INBOUND_SECRET`, `MOBILE_MESSAGE_OPT_OUT_URL`). The venue guard scans every `docs/ming/*.md`, so 29-05's rewrites of 09, 26, 27, 28, 31 and README must stay inside the negation-aware phrases (the guard passes on those files today — verified).

## Sibling-owned failures

None. The closing gates passed on the first run against the live shared tree; no failure located in a sibling plan's files.

## User Setup Required

None - no external service configuration required. The Tavus recrawl that makes the rewritten passages live on calls remains an unrun human operator step (hard boundary of this phase).

## Next Phase Readiness

- GAP-04 code and content complete; roadmap criterion 4 ready for the orchestrator's integrated gate (build + recrawl note)
- Live-call wording now depends only on the human recrawl step, which is outside this plan

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*
