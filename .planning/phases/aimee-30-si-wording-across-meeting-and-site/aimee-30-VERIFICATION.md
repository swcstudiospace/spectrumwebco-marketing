---
phase: 30-si-wording-across-meeting-and-site
verified: 2026-10-12T12:00:00Z
status: passed
score: 5/5 must-haves verified
covered_files: [".planning/phases/aimee-30-si-wording-across-meeting-and-site/aimee-30-01-PLAN.md", ".planning/phases/aimee-30-si-wording-across-meeting-and-site/aimee-30-01-SUMMARY.md", "app/account/page.tsx", "app/api/meetings/route.ts", "app/book/page.tsx", "app/news/page.tsx", "components/account/MemberStudio.tsx", "components/booking/BookingFlow.tsx", "components/draft/MingRoom.tsx", "content/blog/bots-vs-agents.md", "content/blog/cowork-applications.md", "content/blog/typesafe-jev-decision-model.md", "docs/ming/04-discovery-questions.md", "lib/deck.ts", "lib/discovery-prompts.ts", "lib/ming-plan-flows.ts", "lib/og.tsx", "lib/rigs/states/booth.ts", "lib/rigs/states/console.ts", "scripts/render-emails.tsx"]
covered_digest: "v3:sha256:163dc201576efc9222c7a6513b8cbd8232e705f22b4609eba9168f59d05b4edc"
behavior_unverified: 0
overrides_applied: 0
deferred:
  - truth: "Ming's spoken answers use the SI wording from the updated knowledge base"
    addressed_in: "Owner-run Tavus knowledge recrawl (out of phase scope per CONTEXT)"
    evidence: "CONTEXT deferred list: Tavus recrawl carries the KB change into calls; docs change landed, recrawl is owner-run"
---

# Phase 30: SI Wording Across Meeting and Site Verification Report

**Phase Goal:** Everywhere Spectrum Web Co describes its own host, services or products, the site says SI (Super Intelligence), not AI: in the meeting journey, on the blog tags, in the remaining brand labels and in Ming's knowledge base.
**Verified:** 2026-10-12
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The room eyebrow reads "SI Solutions Architect" and the join card says Ming is "an SI (Super Intelligence) host, not a person" | ✓ VERIFIED | `MingRoom.tsx:764` eyebrow, `:1035` disclosure with verbatim not-a-person statement; committed in c04b185 |
| 2 | The three blog posts carry the tag SI instead of AI on post pages, post cards and RSS categories, with article bodies unchanged | ✓ VERIFIED | Frontmatter `- SI` ×3; live tag chips `SI` on all three slugs; RSS 4× `<category>SI</category>`, 0× AI; body AI hits are industry discussion (keep-list) |
| 3 | The social card, deck page, account page, members studio, console rig and news desk labels say SI | ✓ VERIFIED | Source: `og.tsx:184`, `deck.ts:15,34-36,85`, `console.ts:22`, `account/page.tsx:22`, `MemberStudio.tsx` ×6, `news/page.tsx:24`; live `/news` shows "SI desk" ×6 |
| 4 | docs/ming/04-discovery-questions.md says "SI coding agents" and /ming/kb still lists 33 documents | ✓ VERIFIED | Source line 51; live `/ming/kb` returns 33 documents |
| 5 | A scan of the built HTML and RSS for a standalone AI finds only keep-list items; lint, tests and build pass | ✓ VERIFIED | Built `.next/server/app/book.html`: 0 standalone AI, 8× "SI host". Built RSS: 4 standalone AI, all inside the two AI-themed articles' own titles/descriptions (keep-list). No TBD/FIXME/XXX in touched files. Gates per orchestrator run in SUMMARY: tsc 0 errors, lint 0 errors, 1044 tests passed, build 91 pages |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Ming's spoken answers pick up the SI KB wording | Owner-run Tavus knowledge recrawl | CONTEXT deferred list; docs change landed, recrawl needs the allocation and is out of phase scope — operator item, not a gap |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `components/draft/MingRoom.tsx` | two SI lines | ✓ VERIFIED | Both lines present, wired (rendered JSX), landed before Phase 31 |
| `content/blog/bots-vs-agents.md` | frontmatter tag SI | ✓ VERIFIED | Tag SI; body/FAQ untouched |
| `content/blog/cowork-applications.md` | frontmatter tag SI | ✓ VERIFIED | Tag SI; body/FAQ untouched |
| `content/blog/typesafe-jev-decision-model.md` | frontmatter tag SI | ✓ VERIFIED | Tag SI; body untouched |
| `docs/ming/04-discovery-questions.md` | SI coding agents line | ✓ VERIFIED | Line 51; matches `lib/content.ts:216` |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Blog frontmatter tags | post pages, cards, RSS | generic tag rendering in `app/blog/[slug]/page.tsx`, `PostCard.tsx`, `rss.xml/route.ts` | ✓ WIRED | Live chips + RSS categories confirm flow; no tag routes exist |
| MingRoom.tsx SI copy | Phase 31 start | committed first in c04b185 | ✓ WIRED | Both lines in tree before Phase 31 restructure |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `/book` stage label | `labels` in `app/book/page.tsx:14` | inline literal | ✓ FLOWING | Live `/book` renders "SI host · Embedded video room" ×2 |
| `/blog/<slug>` tag chips | frontmatter `tags` | markdown frontmatter → generic render | ✓ FLOWING | Live chips show SI on all three posts |
| `/blog/rss.xml` categories | frontmatter `tags` | same | ✓ FLOWING | 4× SI, 0× AI categories |
| `/ming/kb` manifest | `docs/ming/*` | filesystem manifest | ✓ FLOWING | 33 documents served |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `/book` stage label reads SI | `curl /book \| grep` | "SI host · Embedded video room" ×2 | ✓ PASS |
| `/ming/kb` lists 33 docs | `curl /ming/kb \| python3 count` | 33 | ✓ PASS |
| RSS categories SI, no AI | `curl /blog/rss.xml \| grep category` | 4× SI, 0× AI | ✓ PASS |
| Tag chips SI on 3 posts | `curl /blog/<slug> \| grep tag-list` | SI first chip ×3 | ✓ PASS |
| `/news` desk label SI | `curl /news \| grep` | "SI desk" ×6 | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SIW-01 | aimee-30-01-PLAN.md | Meeting journey says SI | ✓ SATISFIED | Truth 1 + 11 SI strings across 8 files, 0 AI survivors |
| SIW-02 | aimee-30-01-PLAN.md | Three posts tagged SI, bodies unchanged | ✓ SATISFIED | Truth 2 |
| SIW-03 | aimee-30-01-PLAN.md | Brand labels say SI | ✓ SATISFIED | Truth 3 |
| SIW-04 | aimee-30-01-PLAN.md | KB says SI, 33 docs, recrawl owner-run | ✓ SATISFIED | Truth 4 + deferred recrawl |
| SIW-05 | aimee-30-01-PLAN.md | Keep-list holds; built scan clean | ✓ SATISFIED | Truth 5; `Vercel AI Gateway` ×2 intact, news key `ai` intact, guide slug kept, ban list kept |

No orphaned requirements: REQUIREMENTS.md maps exactly SIW-01..SIW-05 to Phase 30, all claimed by the plan.

### Keep-List Integrity (SIW-05 spot-checks)

- `Vercel AI Gateway` intact in `lib/ming-plan-flows.ts:23` and `MemberStudio.tsx:35`
- News key stays `ai` (`app/news/page.tsx:24`, text-only change)
- Guide slug `ai-hosted-intro-call` kept; vendor-category line ("third-party AI video provider") kept alongside the SI disclosure
- Ban list "As an AI language model" kept (`scripts/tavus-pal.mjs:184`)
- Visitor-word fixture lines untouched; only the 1-line self-introduction fixture changed
- Live "AI</a>" hits on blog pages resolve to "OpenAI</a>" (third-party name, keep-list)

### Anti-Patterns Found

None. No TODO/FIXME/XXX/TBD, no placeholder, stub, or empty-handler patterns in the 18 touched files. Review (aimee-30-REVIEW.md) is clean with one INFO naming note (internal `ai*` identifiers under the "SI Primitives" heading), deliberately deferred — not a gap.

### Human Verification Required

None for the phase goal. The single operator item (Tavus recrawl) is recorded under Deferred, not as a verification gap.

### Gaps Summary

No gaps. All five must-have truths verified against source and the running production server at 127.0.0.1:3107. Commit c04b185 contains exactly the 18 plan files (plus SUMMARY). Phase goal achieved.

---
_Verified: 2026-10-12_
_Verifier: Claude (gsd-verifier, VerifyPhase30)_
