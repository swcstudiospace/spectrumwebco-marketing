---
phase: 30-si-wording-across-meeting-and-site
verified: 2026-10-13T00:10:00Z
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
covered_digest: "v3:sha256:49d845e6f028b4a6dc15b10cc624efdc1536d57333bbe3dd5cd607c05ba65d68"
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
**Verified:** 2026-10-13T00:10:00Z
**Status:** passed
**Re-verification:** Yes — after PR #29 review fixes (HEAD 9dea2bb; delta since f6bf36c: a289061, 17c6ca4, 45bfcc1, 4e94cb1, 9dea2bb)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The room eyebrow reads "SI Solutions Architect" and the join card says Ming is "an SI (Super Intelligence) host, not a person" | ✓ VERIFIED | At HEAD 9dea2bb: 3× "SI Solutions Architect" in `MingRoom.tsx`, `:1643` join disclosure verbatim `{AGENT} is an SI (Super Intelligence) host, not a person.` — rendered JSX, wired. `grep -E -c '\bAI\b' components/draft/MingRoom.tsx` returns 0. Task-1 survivor grep across the 8 meeting files plus `emails/MeetingConfirmed.tsx` exits 1 |
| 2 | The three blog posts carry the tag SI instead of AI on post pages, post cards and RSS categories, with article bodies unchanged | ✓ VERIFIED | Survivor grep `  - AI$` across the three posts exits 1; frontmatter lists `- SI`; no delta changes to any blog file. Bodies untouched incl. industry `seo_title`/`faq` wording (keep-list) |
| 3 | The social card, deck page, account page, members studio, console rig and news desk labels say SI | ✓ VERIFIED | Every SI string present and unchanged (`SI · WEB3` og:184, `SI and Web3 software` + 3 `SI ·` categories + `cover SI` deck, `SI & Web3 Studio` console + account, 6 MemberStudio SI strings, `SI desk` news:24 with key `ai` intact). Brand-label survivor grep exits 1; no delta changes to any of these files |
| 4 | docs/ming/04-discovery-questions.md says "SI coding agents" and /ming/kb still lists 33 documents | ✓ VERIFIED (override: PASSED) | SI half holds: `:51` reads "teams running SI coding agents for KanbanOS", zero standalone AI in the file, unchanged by the delta. Count half superseded: D-15 excludes the operator README from `listDocuments` (`lib/ming-kb.ts:33`), README indexes 32, so /ming/kb serves 32 — deliberate, override carried forward |
| 5 | A scan of the built HTML and RSS for a standalone AI finds only keep-list items; lint, tests and build pass | ✓ VERIFIED | Source-level proof at HEAD, no build re-run per contract: (a) `git diff f6bf36c 9dea2bb -U0 -- . ':!.planning' \| grep '^+' \| grep -E '\bAI\b' \| wc -l` returns 0 — the PR #29 delta adds no standalone-AI line anywhere outside planning; (b) Task-1/Task-2 survivor greps exit 1; (c) `scripts/render-emails.tsx` AI hits are only the keep-list visitor-voice lines `:73` and `:225`; (d) gate evidence `/tmp/phase33-pr29a/*.log` + `/tmp/phase33-pr29b/test.log`: final run 78 files, 1163/1163 tests pass, lint 0 errors (pr29a's single failure was phase 33's own sweep test, fixed in-delta, unrelated to copy) |

**Score:** 5/5 truths verified (0 present, behavior-unverified; 1 passed by override)

### PR #29 Delta Brand Check (assignment focus)

| New/changed copy | Standalone "AI"? | Verdict |
|------------------|------------------|---------|
| `emails/MeetingConfirmed.tsx` new no-cardUrl copy (roomUrl prop + Actions/PrimaryButton/FallbackUrl removed) | None — Host row keeps `${AGENT}, our SI host` (`:53`); new Where value "Video room on this site", new preview/lede/paragraphs contain no AI | ✓ clean, SI retained |
| Restored `docs/ming/27-call-visuals.md` paragraph + new cache sentence (17c6ca4) | None added — changed sentence only adds "replayed only when the card inputs … still match"; file's only AI remains `Vercel AI Gateway` (keep-list) + `AI_GATEWAY_API_KEY`/`call-scene-ai.ts` identifiers | ✓ clean |
| `MEETINGS-SETUP.md` Browser-room paragraph (uncertain-create, ` · m:<id>` marker) and voice paragraph (D-05 arrival reword) | None — `grep -E '\bAI\b' MEETINGS-SETUP.md` returns zero hits in the whole file | ✓ clean |
| Tavus `conversation_name` marker ` · m:<id>` (`convex/lib/tavus.ts:138`, fixtures `Browser call — Ada · m:<id>`) | None — machine reconciliation marker, not brand copy; no AI token | ✓ clean |
| New test fixture strings (`convex/meetings.test.ts` uncertain-create/sweep cases, `genui/route.test.ts` cache cases, `meeting-confirmed-email.test.ts`, `tavus-pal-script.test.ts`) | None — added-lines AI grep over all test diffs returns nothing | ✓ clean |

Visitor-voice ("AI intake assistant" fixture lines) and third-party names (`Vercel AI Gateway`, `openai/gpt-4.1-mini`, `AI_GATEWAY_API_KEY`, `call-scene-ai.ts`, `TAVUS_*`) stay allowed under the phase-30 keep-list and were not counted as regressions.

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Ming's spoken answers pick up the SI KB wording | Owner-run Tavus knowledge recrawl | CONTEXT deferred list; docs change landed, recrawl needs the allocation and is out of phase scope — operator item, not a gap |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `components/draft/MingRoom.tsx` | SI room labels survive PR #29 | ✓ VERIFIED | 3× "SI Solutions Architect" + 1× SI disclosure in rendered JSX, 0× standalone AI; untouched by delta |
| `content/blog/bots-vs-agents.md` | frontmatter tag SI | ✓ VERIFIED | Untouched by delta |
| `content/blog/cowork-applications.md` | frontmatter tag SI | ✓ VERIFIED | Untouched by delta |
| `content/blog/typesafe-jev-decision-model.md` | frontmatter tag SI | ✓ VERIFIED | Untouched by delta |
| `docs/ming/04-discovery-questions.md` | SI coding agents line | ✓ VERIFIED | `:51` verbatim, untouched by delta |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Blog frontmatter tags | post pages, cards, RSS | generic tag rendering in `app/blog/[slug]/page.tsx`, `PostCard.tsx`, `rss.xml/route.ts` | ✓ WIRED | Carried forward — rendering files untouched by delta |
| MingRoom.tsx SI copy | rendered room | JSX at `:1348`, `:1353`, `:1482`, `:1643` | ✓ WIRED | Re-verified at HEAD 9dea2bb |
| MeetingConfirmed Host row | confirmation email | `${AGENT}, our SI host` at `emails/MeetingConfirmed.tsx:53` | ✓ WIRED | Survives the no-cardUrl rewrite; no roomUrl/Actions branch left |
| KB manifest | /ming/kb route + Tavus ingest | `listDocuments` in `lib/ming-kb.ts` | ✓ WIRED | D-15 wiring stands; untouched by delta |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| MingRoom join disclosure | `{AGENT} is an SI …` at `:1643` | `AGENT` from `@/convex/lib/site` + literal | ✓ FLOWING | Rendered in the pre-join fine print |
| MeetingConfirmed Host row | `${AGENT}, our SI host` at `:53` | `AGENT` import + literal | ✓ FLOWING | Rendered in the Details block for both modes |
| KB listing | `listDocuments()` | `docs/ming/*.md` minus README | ✓ FLOWING | 32 docs served; test pins README exclusion |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Task-1 AI survivors gone | `grep -n <11 AI patterns> <8 meeting files> emails/MeetingConfirmed.tsx` | exit 1, zero matches | ✓ PASS |
| Room has no standalone AI | `grep -E -c '\bAI\b' components/draft/MingRoom.tsx` | 0 | ✓ PASS |
| Task-2 survivors gone | `grep -n <14 AI patterns> <7 brand files>`; frontmatter `- AI$` ×3 posts | both exit 1 | ✓ PASS |
| No brand AI added by delta | `git diff f6bf36c 9dea2bb -U0 -- . ':!.planning' \| grep '^+' \| grep -E '\bAI\b' \| wc -l` | 0 | ✓ PASS |
| Setup doc has no AI | `grep -n -E '\bAI\b' MEETINGS-SETUP.md` | zero hits | ✓ PASS |
| Final gates green | `/tmp/phase33-pr29b/test.log`, `/tmp/phase33-pr29a/{tsc,lint,build}.log` | 1163/1163 tests, tsc clean, lint 0 errors, build ok | ✓ PASS |

### Probe Execution

Not applicable — no probes declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SIW-01 | aimee-30-01-PLAN.md | Meeting journey says SI | ✓ SATISFIED | Truth 1 re-verified at HEAD incl. rewritten MeetingConfirmed |
| SIW-02 | aimee-30-01-PLAN.md | Three posts tagged SI, bodies unchanged | ✓ SATISFIED | Truth 2, files untouched |
| SIW-03 | aimee-30-01-PLAN.md | Brand labels say SI | ✓ SATISFIED | Truth 3, files untouched |
| SIW-04 | aimee-30-01-PLAN.md | KB says SI, recrawl owner-run | ✓ SATISFIED | Truth 4: SI line holds; count overridden per D-15; recrawl deferred |
| SIW-05 | aimee-30-01-PLAN.md | Keep-list holds; scan clean | ✓ SATISFIED | Truth 5: zero added-AI diff, keep-list-only survivors, gates green |

No orphaned requirements: REQUIREMENTS.md maps exactly SIW-01..SIW-05 to Phase 30, all claimed by the plan.

### Anti-Patterns Found

None relevant to this phase's truths. The delta's edits near covered files (MeetingConfirmed no-cardUrl rewrite, doc-27 cache sentence, setup-doc paragraphs, marker plumbing) add no stubs, no debt markers, no brand regressions.

### Human Verification Required

None for the phase goal. The single operator item (Tavus recrawl) is recorded under Deferred, not as a verification gap.

### Gaps Summary

No gaps. The PR #29 delta (a289061, 17c6ca4, 45bfcc1, 4e94cb1, 9dea2bb) adds zero standalone brand "AI" anywhere outside planning docs: the MeetingConfirmed rewrite keeps "our SI host", the restored doc-27 paragraph and cache sentence are AI-free, the setup-doc Browser/voice paragraphs contain no AI at all, the ` · m:<id>` marker is machine text, and no test fixture adds AI. Every phase-30 SI string survives verbatim. The D-15 KB-count override is carried forward unchanged.

---
_Verified: 2026-10-13T00:10:00Z_
_Verifier: Claude (gsd-verifier, Reverify30)_
