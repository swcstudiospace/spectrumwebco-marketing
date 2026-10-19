# 28-02 Summary: Build Plan PDF visual QA

Seven scene Build Plan PDFs rendered from the real `renderSceneBuildPlanPdf`
(`lib/build-plan-pdf.tsx`), rasterised with `pdftoppm`, and every one of the
13 pages looked at as a raster image. Verdict: **PASS on all seven, zero
defects, no code changes.**

## Rasteriser route (verified on this machine 2026-10-11)

- PRIMARY used: `pdftoppm -png -r 150` (poppler 24.02.0 at
  `/usr/bin/pdftoppm`). Page count per PDF is the number of PNGs pdftoppm
  emits. `mutool` is absent and python `fitz`/`pdf2image` are not installed,
  so they were not options; `gs` and ImageMagick exist but were not needed.
- The FALLBACK (text/page-count extraction via the inflateSync/FlateDecode
  technique in `lib/build-plan-pdf.test.ts`) was not needed: visual
  inspection was possible for every page, so nothing below rests on
  text-extraction alone.
- Throwaway script `/tmp/ming-pdf-qa/render-pdf-qa.ts` (never committed):
  builds one realistic BANNED-clean draft per `BUILD_PLANS` id in
  `lib/ming-plans.ts` via the real `buildPlanScene(planId, draft)` exactly as
  the route (`app/meeting/[token]/plan.pdf/route.ts`) and the mailer
  (`mailBuildPlanPdf`) do, then calls the real `renderSceneBuildPlanPdf({
  name, scene, draft, cardUrl })`, writes one PDF per fixture to
  `/tmp/ming-pdf-qa/<name>.pdf`, and shells to `pdftoppm -png -r 150` into
  `/tmp/ming-pdf-qa/png/<name>-<pagenum>.png`. Name "Ada Lovelace", cardUrl
  `https://example.test/meeting/<32-hex>`, run from the repo root so
  `brandLogoUri` finds `public/logo-512.png` through `process.cwd()` and the
  `@/` tsconfig alias resolves. No fixture tripped the BANNED guard (a
  blocked fixture returns no bytes by design; all seven rendered).
- Tooling deviation (run setup only, not product code): the repo's own `tsx`
  cannot load `@react-pdf` (`ERR_PACKAGE_PATH_NOT_EXPORTED` for the
  `@react-pdf/hyphenate` `./en-us` subpath), so the script was bundled with
  the repo's own `esbuild` (`--bundle --platform=node
  --format=esm --alias:@=.`). The bundle was emitted inside
  `node_modules/pdfkit/` (deleted immediately after the run) because pdfkit
  loads its standard fonts through `createRequire` self-reference imports
  (`#standard-fonts/*`, mapped in pdfkit's own `package.json` `imports`
  field), which only resolve when the issuing file sits under that package
  scope. `node_modules/` is gitignored and was left clean. The renderer,
  fixtures, and rasteriser are identical to what the plan specified; only the
  loader shim differs.

## Per-PDF verdicts (all 13 page PNGs viewed)

Checklist: (a) at most two pages; (b) no clipped or overlapping text
anywhere, including diagram boxes, bullets, and the fixed footer; (c) diagram
readable (step number plus label, role, detail; "then" connectors; wrap past
four nodes sane); (d) logo mark beside the brand header; (e)
`BUILD_PLAN_PDF_DRAFT_LINE` ("This build plan is a draft, not a commitment.
Ove confirms the plan in writing.") on EVERY page; (f) "Confirmed:" marker on
the chosen alternative only, checked on both a choice-a and a choice-b PDF;
(g) "What you confirmed" filled on the five plan PDFs, honestly absent on the
empty draft; (h) open questions, patterns, checklist line, draft-card rows,
brand header, and rule legible at 150 dpi.

| PDF (fixture) | Bytes | Pages | (a) | (b) | (c) | (d) | (e) | (f) | (g) | (h) | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| video-intake (choice a) | 11682 | 2 | PASS | PASS | PASS | PASS | PASS, both pages | PASS, marker on 1st | PASS, 2 lines | PASS | PASS |
| convex-and-supabase (choice b) | 11487 | 2 | PASS | PASS | PASS | PASS | PASS, both pages | PASS, marker on 2nd | PASS, 2 lines | PASS | PASS |
| rag-assistant (choice a) | 11453 | 2 | PASS | PASS | PASS | PASS | PASS, both pages | PASS, marker on 1st | PASS, 2 lines | PASS | PASS |
| consented-voice (choice b) | 11448 | 2 | PASS | PASS | PASS | PASS | PASS, both pages | PASS, marker on 2nd | PASS, 2 lines | PASS | PASS |
| member-dashboard (choice a) | 11453 | 2 | PASS | PASS | PASS | PASS | PASS, both pages | PASS, marker on 1st | PASS, 2 lines | PASS | PASS |
| empty-draft (no draft, no cardUrl) | 10147 | 1 | PASS | PASS | PASS | PASS | PASS | PASS, no marker either side | PASS, section absent | PASS | PASS |
| wrapping-stress (400-char confirmation, 300-char question) | 12521 | 2 | PASS | PASS | PASS | PASS | PASS, both pages | PASS, marker on 1st | PASS, 6 lines wrapped | PASS | PASS |

Image paths viewed (all under `/tmp/ming-pdf-qa/png/`, 150 dpi):
`video-intake-1.png`, `video-intake-2.png`,
`convex-and-supabase-1.png`, `convex-and-supabase-2.png`,
`rag-assistant-1.png`, `rag-assistant-2.png`,
`consented-voice-1.png`, `consented-voice-2.png`,
`member-dashboard-1.png`, `member-dashboard-2.png`,
`empty-draft-1.png`, `wrapping-stress-1.png`, `wrapping-stress-2.png`.

Notes (observations, not defects; no criteria invented beyond the eight):

- Page 2 of each two-page PDF holds only the discovery checklist, draft-card
  rows, and draft-notes link above the fixed footer. Sparse but honest, and
  within the two-page budget.
- The "wrap past four nodes" half of (c) is N/A against real data: every
  `PLAN_FLOWS` entry is four nodes, so all five diagrams render as one row of
  four boxes with three "then" connectors, each box fully containing its
  label, role, and detail.
- Hyphenation such as "re-tries" in the convex-and-supabase diagram is the
  renderer's automatic line-breaking and stays legible; not a defect.
- Confirmation sentences split on `". "` render without their interior full
  stops (pre-existing, unit-covered behaviour in `buildPlanScene`); the words
  are faithful and legible. Out of checklist scope, left unchanged.
- The empty draft is honest: no "Confirmed:" marker, no "What you confirmed"
  section, no draft-card rows, checklist reads "0 of 8 answered".

## Defects fixed

None. Every checklist item passed on every page on the first render, so
`lib/build-plan-pdf.tsx` was not touched and no before/after exists to
record. Per the plan's fix policy, regression tests are added only where a
fix is logic; with no fixes, no tests were added (and none were warranted:
layout values cannot be meaningfully unit-tested and source text is never
asserted).

## Verification results

- `npx tsc --noEmit --incremental false`: PASS (exit 0). No `lib/*-pdf.tsx`
  change was made, so the react-pdf `Image` typing path was not disturbed.
- `npm test -- lib/build-plan-pdf.test.ts`: PASS, 8/8 tests (this is the
  Task 3 verify line: targeted PDF file only).
- Full suite `npm test`, run separately: PASS, 65 files, 844/844 tests.
- `npm run lint`: PASS with 0 errors; 4 pre-existing warnings (unused
  eslint-disable directives, including in `convex/_generated/server.js`, a
  file outside this plan's ownership). Left untouched per file-ownership
  rules.
- `npm run build` was not run (shared `.next`; orchestrator-owned).
- No Tavus conversation, preview, Daily join, booking submission, live email
  or SMS, provider write, provisioning, recrawl, publication, or deployment
  was made. No `package.json` change.

## Files changed

- `28-02-SUMMARY.md` (this file): created.
- `lib/build-plan-pdf.tsx`, `lib/build-plan-pdf.test.ts`: intentionally
  unchanged (PASS on first inspection, nothing to fix).

## Human-deferred list (cannot be proven here)

- Real email/SMS delivery of the PDF (render proven; delivery untested).
- Printer output and print colour fidelity.
- iOS Safari / Android Chrome rendering of the PDF viewer chrome (the PDF
  bytes are engine-independent, but the viewer's UI is not).
- Accessibility of the PDF in screen readers (tagged-PDF structure).

## Round 2: attendee-facing copy defects (orchestrator review)

Two copy defects the layout checklist could not catch, both confirmed on
`video-intake-2.png` and `empty-draft-1.png`:

1. The line read "Discovery checklist: 6 of 8 answered. Next: What is their
   timing, in their words (never a commitment)?" — Ming-facing wording
   ("their", the "(never a commitment)" instruction) reaching the visitor,
   with the label repeating the section heading directly above it.
2. "Next:" is meaningless in a document read after the call.

### Before / after

- Before (checklist line, every scene PDF): `Discovery checklist: N of 8
  answered. Next: <question>` (or `..., complete.` when done).
- Before (q7 source text): `What is their timing, in their words (never a
  commitment)?`
- After (q7 in `lib/discovery-checklist.ts`): `What timing do you have in
  mind, in your words?` — the other seven questions byte-identical; ids,
  order, and the SOURCES beat mapping untouched. Verified BANNED-clean
  against the `convex/lib/draft.ts` regex before use (the checklist test
  re-checks it on every run). This also flows into the call agenda and
  whiteboard, which read the same list (room-owned surfaces, not edited
  here).
- After (`sceneChecklistLine` in `lib/build-plan-pdf.tsx`, still inside the
  existing Discovery checklist section): partial coverage reads `We covered
  6 of 8 discovery questions on the call. Still to cover with Ove:
  <question>`; all eight read `We covered all 8 discovery questions on the
  call.`; none read `We have not covered the discovery questions yet. To
  start with: <question>`.
- Re-rendered all seven PDFs with the same `/tmp` script and re-rasterised
  with `pdftoppm -png -r 150`; page counts unchanged (five plans 2 pages,
  empty 1, stress 2). Looked again at `/tmp/ming-pdf-qa/png/video-intake-2.png`
  (new 6-of-8 line with the reworded q7, no heading repeat, no "Next:"),
  `/tmp/ming-pdf-qa/png/empty-draft-1.png` ("We have not covered the
  discovery questions yet. To start with: What is the one job the product
  must do?"), and `/tmp/ming-pdf-qa/png/wrapping-stress-2.png` (6-of-8 line
  wrapped cleanly over two lines). All PASS.

### Other attendee-facing strings reviewed

Re-read every string `BuildPlanSceneDocument` renders: title, lede ("Ming
sketched this ... plan during your intro call"), "Plan diagram", "Design
patterns", "Two shapes", "Open questions", "What you confirmed",
"Discovery checklist", "What you put on the draft card", the draft-card row
labels, "Draft notes:", the "Confirmed:" marker, and the footer draft line.
Nothing else is Ming-facing or internal; "Two shapes" matches the required
section naming and the plan title casing ("Your Video intake build plan")
was left alone as instructed. No further change.

### Tests

- `lib/discovery-checklist.test.ts`: exact-string pin updated to the new q7
  (the test stays; it guards order and BANNED). The q7 drift-pin
  (`toContain("timing")`, deck keeps no timing/commitment line) still holds
  verbatim.
- `lib/build-plan-pdf.test.ts`: render assertion updated to the attendee
  wording (`We covered 6 of 8 discovery questions on the call.`, `Still to
  cover with Ove:`, and `not.toContain("Next:")`, all via the existing
  pdfText inflateSync pattern, never source text); new
  `sceneChecklistLine attendee wording` block pins the all-covered,
  none-covered, and partial branches as pure-function assertions.

### M-01 follow-up: automated two-page guard

- Review finding: the "fits two pages" claim rested on manual raster QA
  only. Fix: `lib/build-plan-pdf.test.ts` now counts page objects in the
  rendered bytes (`/Type /Page` occurrences excluding the `/Type /Pages`
  tree, via a `pageCount` helper) and asserts at most two pages for each of
  the five catalogue plan ids with realistic BANNED-clean drafts (shape
  choice alternating a/b/a/b/a, stored confirmations, same fixtures as the
  raster QA), plus the long-text stress draft and the empty draft.
- The counting expression was validated against the raster evidence before
  pinning: it reports 2,2,2,2,2 for the five plans, 1 for the empty draft,
  and 2 for the stress draft — exactly the pdftoppm PNG counts. A
  behavioural regression guard, not a source-text pin.
