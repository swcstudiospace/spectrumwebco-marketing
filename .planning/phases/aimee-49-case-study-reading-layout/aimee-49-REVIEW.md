---
phase: aimee-49-case-study-reading-layout
reviewed: 2026-10-26T00:00:00Z
depth: deep
files_reviewed: 3
files_reviewed_list:
  - lib/case-study-reading.ts
  - app/case-studies/[slug]/page.tsx
  - lib/product-case-studies.ts
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: resolved
---

# Phase 49: Code Review Report

**Reviewed:** 2026-10-26
**Depth:** deep
**Files Reviewed:** 3
**Status:** issues_found, then resolved

## Summary

Two read-only reviewers covered the whole branch `feat/case-study-3d-redesign` against HEAD `1338ff1` (a correctness and maintainability review with `tsx` probes, and a security review with `curl` against a production build). This report keeps only the findings that touch this phase's files, mapped by path. The reports name `lib/case-study-reading.ts` and `app/case-studies/[slug]/page.tsx` directly; `lib/product-case-studies.ts` is a phase 50 file that feeds the planner and is listed because the one reviewed defect crossed into this phase. No finding names `components/Spine.tsx`, `components/CaseStudyCard.tsx`, `app/case-studies/case-studies.css`, `app/case-studies/page.tsx`, `lib/case-study-reading.test.ts` or `e2e/case-study-layout.spec.ts`.

No blockers. The reviewers rated the correctness findings low or below for this phase's files (the finding below is a low). Findings that belong to other phases (rig lifecycle, SEO text, feeds, registry) are in those phases' reports.

## Warnings

### WR-01 (reviewer severity low): a duplicate H2 title failed the whole study build

**File:** `lib/product-case-studies.ts:93` (`id: slugify(part.title)`), thrown at `lib/case-study-reading.ts:437` (`Duplicate section id`)
**Issue:** `slugify` lowercases and strips punctuation, so titles that differ only by punctuation (`"FAQ?"` against `"FAQ"`) collide. `planReading` then threw during static render, with an error that pointed at the planner rather than the content file. The planner's own continuation-clash bump (`-part-N-2`, probed working) showed the codebase prefers disambiguation to throwing for a recoverable slug collision. Latent: no published study had duplicate titles.
**Fix:** dedupe in `bodySections`, mirroring the planner.
**Resolution:** fixed in the hardening wave (H3, phase 50 file). `lib/product-case-studies.ts` now has `uniqueId(taken, title)`: the first title keeps its plain id so existing anchors stay stable, later ones get `-2`, `-3`. `lib/product-case-studies.test.ts` covers `## FAQ`, `## FAQ?`, `## FAQ` giving `["faq", "faq-2", "faq-3"]` and asserts `planReading(sections)` does not throw. The planner still rejects duplicate ids by design (`lib/case-study-reading.test.ts`, "Duplicate section id"); it receives unique ids from the loader now, and a duplicate reaching it directly is a programming error.

## Info

### IN-01: `planReading` tokenizer is quadratic on unterminated tags

**File:** `lib/case-study-reading.ts` (tokenizer behind `splitBlocks`)
**Evidence (reviewer, measured):** `planReading` on `"<a ".repeat(n)` took 48 ms at n=500, 115 ms at 1000, 477 ms at 2000 and 1954 ms at 4000; `"<a href='"` at n=4000 took 3559 ms. 20000 random fragments finished with a worst case of 4.9 ms.
**Resolution:** accepted. Section HTML comes from the repository's own markdown pipeline; `marked` escapes an unterminated `<a ` to `&lt;a ` (reviewer measured), so the input is reachable only through hand-written raw HTML in a committed study, which is the trust boundary T-49-01 accepts. No fix to the scanner.

### IN-02: section HTML reaches `dangerouslySetInnerHTML` without a sanitizer

**File:** `app/case-studies/[slug]/page.tsx:113` (fed by `planReading`)
**Evidence (reviewer):** the shared Markdown renderer passes raw HTML and any URL scheme through (pre-existing, measured with the repo's `marked`: `<script>` and `javascript:` hrefs kept). The built feeds and sitemaps contain no `<script`, `<iframe`, `javascript:` or `onerror=`.
**Resolution:** accepted. `planReading` only re-slices the existing `marked` output at block boundaries and adds no markup, so this phase adds no new injection source (threat T-49-01, mitigated). The existing site-wide renderer risk is pre-existing and applies only if content is machine-generated from third-party text without review [INFERENCE: reviewer's condition; depends on how content is produced]; study files are committed by the team.

### IN-03: source `path` is printed on the page

**File:** `app/case-studies/[slug]/page.tsx:168` (the `<span>{source.path}</span>` after each source)
**Evidence (reviewer):** `source.path` was already printed on main; paths without a `url` (for example the faceless-desk and recruitment-desk sources) are the repository-relative file paths. Only sources with `url` become links and JSON-LD citations; links carry `rel="noopener noreferrer"`, and `url` is validated as https by the loader's zod schema (`lib/product-case-studies.ts`, `^https:\/\/\S+$`).
**Resolution:** accepted. No new exposure from this phase; if a repository name is confidential, the `path` field is public content.

## Verified clean (no finding)

From the correctness review's probes and rendered-HTML checks:

- **`splitBlocks` adversarial suite:** attribute `>` inside quotes, `<pre>` containing `<`, leading and trailing comments, unclosed tags (run to the end, never cut mid-element), nested lists, tables, whitespace-only input, a 5000-word single block (1 ms, stays whole under the documented `maxWords` rule), entities decoded before the word count. All correct.
- **Chunking and plan:** a heading sticks with the next block, a `:` lead-in with its list, runts merge, `breatherCadence` gives 1,1,1,2,2,3,3,4,4 for 0 to 100 cards, unique ids including the continuation clash bump (`a-part-2-2`), an empty section yields a single card.
- **Rendered `/case-studies/programming-desk`:** no duplicate `id`, every contents `#anchor` resolves, heading order `h1`, `h2`, `h3` with a single `h1`, breathers are empty `aria-hidden` divs (neutral to screen readers).
- **Beat cap:** the longest study flow is about 33 beats against a cap of 48 (`CASESTUDY_MAX_BEATS`); `beatScene` clamps, so overflow is unreachable and degrades to repeating `s47`.
- **No dead scenes:** `back`, `faq`, `sources`, `related`, `download` and `s0` to `s47` are all referenced; `breatherCadence` has non-test consumers.
- **Links:** every `target="_blank"` on the page uses `rel="noopener noreferrer"`.

## Resolution

Resolved 2026-10-26. Counts above are unchanged.

- **WR-01:** fixed. Loader ids are made unique (`uniqueId`, `-2`, `-3`) with a regression test; the planner keeps its duplicate rejection.
- **IN-01:** accepted. Unreachable from rendered markdown; measured worst case on realistic fragments is 4.9 ms.
- **IN-02:** accepted. No new injection source; the pre-existing renderer behaviour is recorded in the phase 50 security register.
- **IN-03:** accepted. Pre-existing output, links hardened, urls validated as https.

---

_Reviewed: 2026-10-26_
_Reviewer: Claude (read-only review reports over the whole branch, mapped by file path)_
_Depth: deep_
