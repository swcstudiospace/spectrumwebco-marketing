---
phase: 30-si-wording-across-meeting-and-site
reviewed: 2026-10-12T12:00:00Z
depth: standard
files_reviewed: 18
files_reviewed_list:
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
findings:
  critical: 0
  warning: 0
  info: 1
  total: 1
status: clean
---

# Phase 30: Code Review Report

**Reviewed:** 2026-10-12T12:00:00Z
**Depth:** standard
**Files Reviewed:** 18
**Status:** clean

## Summary

Reviewed the copy-only AI → SI sweep in commit `c04b185` against the CONTEXT.md inventory (the keep-list) at standard depth: every changed hunk re-read in its rendered context, plus repo-wide greps for leftover self-descriptive AI in the 18 files, keep-list integrity, key/slug/id/route/data-shape changes, and desynchronization of the discovery-question change with tests, call-scene derivations, and KB documents.

All reviewed files meet quality standards. Every changed string reads naturally in context ("an SI" article choice is correct throughout), the MingRoom join disclosure keeps the verbatim "not a person" statement, every keep-list item is untouched, no key/slug/id/route/data shape changed, and the discovery-question change desynchronizes nothing. One INFO naming note below; no BLOCKER or WARNING findings.

Verification performed (read-only):

- **Grammar / rendered context:** re-read each hunk — MingRoom eyebrow + disclosure (`MingRoom.tsx:764,1035`), BookingFlow hint (`:316`), `/book` stage label, booth rig label, ICS calendar description, plan-flow step + host line, discovery prompt + probe comment, email fixture line, three blog frontmatters, OG card line, all five deck lines, console + account studio labels, all six MemberStudio strings, news desk label, KB line. All grammatical; article "an" before "SI" / "interactive SI" is correct.
- **No missed self-descriptive AI in the 18 files:** grep for `\bAI\b` variants across all 18 files returns only keep-list hits — `Vercel AI Gateway` (`lib/ming-plan-flows.ts:23`, `MemberStudio.tsx:35`), the three visitor-word fixture lines (`scripts/render-emails.tsx:73,147,226`), and industry-discussing blog titles/bodies/SEO/FAQs (intentionally kept per CONTEXT).
- **Keep-list holds:** `Vercel AI Gateway` ×2 intact; news key stays `ai` (text-only change); guide slug, ban list, and code identifiers untouched by the diff (diff hunks confirm frontmatter changes are tag-lines only, bodies byte-identical).
- **No structural changes:** diff touches string literals, one JSX comment, and one code comment only. No key/slug/id/route altered; `tags` frontmatter values change (intended) but the shape is unchanged and all three consumers (`app/blog/[slug]/page.tsx` chips + `tags` metadata, `PostCard.tsx`, `app/blog/rss.xml/route.ts` categories) render tags generically with no hardcoded `"AI"` allowlist and no tag routes.
- **News key desync check:** `EngineStage.tsx:52-54` renders 3D overlays from the page's `{key, text}` pairs matched by key, and `wire.ts` anchors reference keys (`labels: ["ai", "tech", "web3"]`) — key `ai` unchanged, so the 3D "SI desk" overlay resolves correctly. Consistent with `lib/news.ts` (`NEWS_CATEGORIES = ["SI","Tech","Web3"]` with legacy `"ai"`→`"si"` normalization) and `lib/content.ts:1448` ("The SI desk…").
- **Discovery-question desync check:** no file outside `lib/discovery-prompts.ts` quotes "Are there any … or Web3 parts"; `lib/discovery-prompts.test.ts` pins checklist↔prompt *indices* only (no literal-string assertions); `lib/call-scene.ts` derives the live question from `DISCOVERY_PROMPTS` by reference. No test, deck guard, or KB document quotes the old wording (only historical `.planning/` archives and `tavus/` notes, which are intentionally immutable records).
- **KB line check:** `docs/ming/04-discovery-questions.md:51` now matches `lib/content.ts:216` ("SI coding agents"); no other file quotes that sentence. Tavus recrawl remains owner-run per CONTEXT (out of scope).
- **MemberStudio option labels:** `AI_OPTIONS` labels (`Tavus PAL Video`, `Tavus Audio Agent`, `Raven-1 Screen Perception`, `Grounded Knowledge RAG`, `Convex Meeting Engine`) contain no "AI" copy — no missed visible string behind the renamed `### SI Primitives` heading.

## Info

### IN-01: Internal `ai*` identifiers now populate the "SI Primitives" heading

**File:** `components/account/MemberStudio.tsx:108`
**Issue:** The visible `### SI Primitives` heading (line 118) and `SI & Agent Primitives` panel are fed by identifiers still named for the old term: `aiLabels` (line 108), `selectedAi`, `defaultAi` (lines 11, 21, 29, 37, 45, 53), and `AI_OPTIONS` (lines 58-64, 261). All are internal-only (never rendered), so nothing user-visible is wrong, but a future reader tracing the "SI Primitives" UI will chase `ai`-named symbols.
**Fix:** On the next touch of this file, rename to `siLabels` / `selectedSi` / `defaultSi` / `SI_OPTIONS` (mechanical rename, no behavior change). Deliberately not required now — renaming would expand a copy-only diff.

---

_Reviewed: 2026-10-12T12:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
