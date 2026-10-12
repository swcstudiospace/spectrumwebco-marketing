---
phase: 30-si-wording-across-meeting-and-site
verified: 2026-10-12T23:50:00Z
status: passed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/aimee-30-si-wording-across-meeting-and-site/aimee-30-01-PLAN.md
  - .planning/phases/aimee-30-si-wording-across-meeting-and-site/aimee-30-01-SUMMARY.md
  - app/account/page.tsx
  - app/api/meetings/route.ts
  - app/book/page.tsx
  - app/news/page.tsx
  - components/account/MemberStudio.tsx
  - components/booking/BookingFlow.tsx
  - components/draft/MingRoom.tsx
  - content/blog/bots-vs-agents.md
  - content/blog/cowork-applications.md
  - content/blog/typesafe-jev-decision-model.md
  - docs/ming/04-discovery-questions.md
  - lib/deck.ts
  - lib/discovery-prompts.ts
  - lib/ming-plan-flows.ts
  - lib/og.tsx
  - lib/rigs/states/booth.ts
  - lib/rigs/states/console.ts
  - scripts/render-emails.tsx
covered_digest: "v3:sha256:bc40a4baf127ff59f25c2d87bbd6b9f61b8e66fb425a7a206606aa9cc5aef814"
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "docs/ming/04-discovery-questions.md says \"SI coding agents\" and /ming/kb still lists 33 documents"
    reason: "Phase 33 D-15 deliberately excludes docs/ming/README.md from the KB listing, the /ming/kb route and the ingested manifest, so the served manifest is now 32 documents (README indexes 32 under its Documents heading). The SI-worth half of the truth still holds verbatim; only the superseded count is overridden."
    accepted_by: "Reverify30 (phase-33 locked decision D-15)"
    accepted_at: "2026-10-12T23:50:00Z"
re_verification:
  previous_status: passed
  previous_score: 5/5
  gaps_closed: []
  gaps_remaining: []
  regressions: []
deferred:
  - truth: "Ming's spoken answers use the SI wording from the updated knowledge base"
    addressed_in: "Owner-run Tavus knowledge recrawl (out of phase scope per CONTEXT)"
    evidence: "CONTEXT deferred list: Tavus recrawl carries the KB change into calls; docs change landed, recrawl is owner-run"
---

# Phase 30: SI Wording Across Meeting and Site Verification Report

**Phase Goal:** Everywhere Spectrum Web Co describes its own host, services or products, the site says SI (Super Intelligence), not AI: in the meeting journey, on the blog tags, in the remaining brand labels and in Ming's knowledge base.
**Verified:** 2026-10-12T23:50:00Z
**Status:** passed
**Re-verification:** Yes — after phase 33 v2.0 debt closure (HEAD f6bf36c; drift in `components/draft/MingRoom.tsx`, `components/booking/BookingFlow.tsx`, `app/api/meetings/route.ts`, `scripts/render-emails.tsx`, `docs/ming/07-sample-build-plans.md`, `docs/ming/09-tools-slides-and-voice.md`, `docs/ming/27-call-visuals.md`, `scripts/tavus-pal.mjs`)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The room eyebrow reads "SI Solutions Architect" and the join card says Ming is "an SI (Super Intelligence) host, not a person" | ✓ VERIFIED | At HEAD f6bf36c: `MingRoom.tsx:1482` stage header `{AGENT} · SI Solutions Architect`, `:1348` and `:1353` visually-hidden variants, `:1643` join disclosure verbatim `{AGENT} is an SI (Super Intelligence) host, not a person.` — all rendered JSX, wired. `grep -n -E '\bAI\b' components/draft/MingRoom.tsx` returns 0 hits |
| 2 | The three blog posts carry the tag SI instead of AI on post pages, post cards and RSS categories, with article bodies unchanged | ✓ VERIFIED | `git diff 4cfbe37 f6bf36c` shows zero changes to all three blog files; frontmatter `tags:` lists `- SI` (e.g. `bots-vs-agents.md:11`); survivor grep `  - AI$` across the three posts exits 1. Bodies untouched incl. industry `seo_title`/`faq` wording (keep-list) |
| 3 | The social card, deck page, account page, members studio, console rig and news desk labels say SI | ✓ VERIFIED | `git diff 4cfbe37 f6bf36c` shows zero changes to `og.tsx`, `deck.ts`, `console.ts`, `account/page.tsx`, `MemberStudio.tsx`, `news/page.tsx`; every SI string present (`SI · WEB3` og:184, `SI and Web3 software` + 3 `SI ·` categories + `cover SI` deck:15/34-36/85, `SI & Web3 Studio` console:22 + account:22, 6 MemberStudio SI strings, `SI desk` news:24 with key `ai` intact). Brand-label survivor grep exits 1 |
| 4 | docs/ming/04-discovery-questions.md says "SI coding agents" and /ming/kb still lists 33 documents | ✓ VERIFIED (override: PASSED) | SI half holds: `:51` reads "teams running SI coding agents for KanbanOS", zero standalone AI in the file, unchanged since prior verification. Count half superseded: D-15 excludes the operator README from `listDocuments` (`lib/ming-kb.ts:33`), README indexes 32 documents under `## Documents (32)`, so /ming/kb now serves 32, not 33 — deliberate, recorded as override above |
| 5 | A scan of the built HTML and RSS for a standalone AI finds only keep-list items; lint, tests and build pass | ✓ VERIFIED | Source-level proof at HEAD, no build re-run per contract: (a) `git diff 4cfbe37 f6bf36c -U0 \| grep -E "^\+" \| grep -E '\bAI\b'` returns ZERO added lines with standalone AI across the whole tree — phase 33 introduced no brand AI anywhere; (b) Task-1 survivor grep across the 8 meeting files exits 1, Task-2 brand-label grep exits 1; (c) `scripts/render-emails.tsx` standalone-AI hits are only the keep-list visitor-voice lines `:73` and `:227` ("AI intake assistant", D-16); the new D-16 newsletter fixtures (bots-vs-agents post, KanbanOS page, dApp post) contain no standalone AI and the KanbanOS summary says "SI coding agents"; (d) `npx vitest run lib/ming-kb.test.ts` 19/19 pass; orchestrator final gate at HEAD (tsc, lint, 1153/1153 tests, Convex type-check, next build, harness 72/72 + 11/11 + 12/12 + 5/5) is green per `/tmp/phase33-final/*.log` |

**Score:** 5/5 truths verified (0 present, behavior-unverified; 1 passed by override)

### Phase 33 New-Copy Brand Check (assignment focus)

| New copy | Standalone "AI"? | Verdict |
|----------|------------------|---------|
| Prompt Overlays sentence (`scripts/tavus-pal.mjs:161-164`, D-11) | None — "Inside your video the visitor sees a whiteboard with the draft diagram, a deck and a call agenda…" | ✓ clean |
| `docs/ming/07-sample-build-plans.md` (D-10 room-only plan) | Only `Vercel AI Gateway` ×2 (third-party keep-list) | ✓ clean |
| `docs/ming/09-tools-slides-and-voice.md` (Overlays paragraph, Hindsight D-14) | None | ✓ clean |
| `docs/ming/27-call-visuals.md` (identity plate, columns, D-06/D-07) | Only `Vercel AI Gateway` (keep-list) + `AI_GATEWAY_API_KEY`/`call-scene-ai.ts` code identifiers (keep-list); new identity plate reads "Ming · SI Solutions Architect" | ✓ clean, and adds SI |
| `scripts/render-emails.tsx` newsletter fixtures (D-16) | None in new items; `SI coding agents` in KanbanOS summary; surviving AI is visitor-voice fixture lines (keep-list) | ✓ clean |
| All other added lines 4cfbe37..HEAD (`BookingFlow`/`meetings/route` D-03 contract removal, etc.) | Zero `\bAI\b` added lines tree-wide | ✓ clean |

Visitor-voice ("AI intake assistant" fixture) and third-party names (`Vercel AI Gateway`, `openai/gpt-4.1-mini`, `AI_GATEWAY_API_KEY`, `call-scene-ai.ts`) are allowed under the phase-30 keep-list and were not counted as regressions.

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Ming's spoken answers pick up the SI KB wording | Owner-run Tavus knowledge recrawl | CONTEXT deferred list; docs change landed, recrawl needs the allocation and is out of phase scope — operator item, not a gap |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `components/draft/MingRoom.tsx` | SI room labels survive phase 33 | ✓ VERIFIED | 3× "SI Solutions Architect" + 1× SI disclosure in rendered JSX, 0× standalone AI |
| `content/blog/bots-vs-agents.md` | frontmatter tag SI | ✓ VERIFIED | Unchanged (no diff 4cfbe37..HEAD) |
| `content/blog/cowork-applications.md` | frontmatter tag SI | ✓ VERIFIED | Unchanged (no diff 4cfbe37..HEAD) |
| `content/blog/typesafe-jev-decision-model.md` | frontmatter tag SI | ✓ VERIFIED | Unchanged (no diff 4cfbe37..HEAD) |
| `docs/ming/04-discovery-questions.md` | SI coding agents line | ✓ VERIFIED | `:51` verbatim, unchanged |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Blog frontmatter tags | post pages, cards, RSS | generic tag rendering in `app/blog/[slug]/page.tsx`, `PostCard.tsx`, `rss.xml/route.ts` | ✓ WIRED | Carried forward — rendering files untouched by drift |
| MingRoom.tsx SI copy | rendered room | JSX at `:1348`, `:1353`, `:1482`, `:1643` | ✓ WIRED | Re-verified at HEAD f6bf36c: rendered JSX (visually-hidden spans, stage header, pre-join fine print) |
| KB manifest | /ming/kb route + Tavus ingest | `listDocuments` in `lib/ming-kb.ts` | ✓ WIRED | D-15 wiring verified: README filter at `:33`, route/manifest consume it, `ming-kb.test.ts` 19/19 pass |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| MingRoom join disclosure | `{AGENT} is an SI …` at `:1643` | `AGENT` from `@/convex/lib/site` + literal | ✓ FLOWING | Rendered in the pre-join fine print |
| MingRoom stage header | `{AGENT} · SI Solutions Architect` at `:1482` | same | ✓ FLOWING | Rendered in the stage header |
| KB listing | `listDocuments()` | `docs/ming/*.md` minus README | ✓ FLOWING | 32 docs served; test pins README exclusion |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Task-1 AI survivors gone | `grep -n <11 AI patterns> <8 meeting files>` | exit 1, zero matches | ✓ PASS |
| Task-1 SI strings present | `grep -oh <SI patterns> <8 files> \| wc -l` | 11 SI hits incl. room ×4 | ✓ PASS |
| Task-2 survivors gone | `grep -n <14 AI patterns> <7 brand files>`; frontmatter `- AI$` ×3 posts | both exit 1 | ✓ PASS |
| Room has no standalone AI | `grep -n -E '\bAI\b' components/draft/MingRoom.tsx` | 0 hits | ✓ PASS |
| No brand AI added tree-wide | `git diff 4cfbe37 f6bf36c -U0 \| grep '^+' \| grep -E '\bAI\b'` | empty (0 added lines) | ✓ PASS |
| KB excludes README, serves manifest | `npx vitest run lib/ming-kb.test.ts` | 19/19 pass | ✓ PASS |

### Probe Execution

Not applicable — no probes declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SIW-01 | aimee-30-01-PLAN.md | Meeting journey says SI | ✓ SATISFIED | Truth 1 re-verified at HEAD |
| SIW-02 | aimee-30-01-PLAN.md | Three posts tagged SI, bodies unchanged | ✓ SATISFIED | Truth 2 carried forward, files untouched |
| SIW-03 | aimee-30-01-PLAN.md | Brand labels say SI | ✓ SATISFIED | Truth 3 carried forward, files untouched |
| SIW-04 | aimee-30-01-PLAN.md | KB says SI, recrawl owner-run | ✓ SATISFIED | Truth 4: SI line holds; count overridden per D-15; recrawl deferred |
| SIW-05 | aimee-30-01-PLAN.md | Keep-list holds; scan clean | ✓ SATISFIED | Truth 5: zero added-AI diff, keep-list-only survivors, gates green |

No orphaned requirements: REQUIREMENTS.md maps exactly SIW-01..SIW-05 to Phase 30, all claimed by the plan.

### Anti-Patterns Found

None relevant to this phase's truths. Phase 33's edits to covered files are contract removals (roomUrl/meetUrl), the D-16 fixture swap, and comment updates — no stubs, no debt markers, no brand regressions.

### Human Verification Required

None for the phase goal. The single operator item (Tavus recrawl) is recorded under Deferred, not as a verification gap.

### Gaps Summary

No gaps. Phase 33's drift touched four phase-30 files plus the KB/docs/prompt surface and introduced zero standalone brand "AI" (proven by the empty added-lines AI diff); every SI string from phase 30 survives verbatim, including the room eyebrow, the not-a-person disclosure, and the KanbanOS fixture's "SI coding agents". The only numeric change — /ming/kb serving 32 documents instead of 33 — is the locked D-15 README exclusion, recorded as an override, not a regression.

---
_Verified: 2026-10-12T23:50:00Z_
_Verifier: Claude (gsd-verifier, Reverify30)_
