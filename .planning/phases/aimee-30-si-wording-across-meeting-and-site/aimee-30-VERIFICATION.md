---
phase: 30-si-wording-across-meeting-and-site
verified: 2026-10-12T12:00:00Z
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
covered_digest: "v3:sha256:8f30e708d43057abb3e1cc2eb04882dc5efd4c8cb0b30e56022c25ab7e8f2274"
behavior_unverified: 0
overrides_applied: 0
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
**Verified:** 2026-10-12
**Status:** passed
**Re-verification:** Yes — after phase 31 in-video room rewrite (drift: `components/draft/MingRoom.tsx` +911/-300, squashed into 65ad200)

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The room eyebrow reads "SI Solutions Architect" and the join card says Ming is "an SI (Super Intelligence) host, not a person" | ✓ VERIFIED | Re-checked at HEAD after the phase 31 rewrite: `MingRoom.tsx:1482` visible stage header `{AGENT} · SI Solutions Architect`, `:1348` and `:1353` visually-hidden variants, `:1643` join disclosure verbatim `{AGENT} is an SI (Super Intelligence) host, not a person.` — all rendered JSX, wired |
| 2 | The three blog posts carry the tag SI instead of AI on post pages, post cards and RSS categories, with article bodies unchanged | ✓ VERIFIED | Unchanged since 2026-10-12T12:00:00Z verification — `git diff 4cfbe37 HEAD` shows zero changes to the three blog files; prior evidence (frontmatter `- SI` ×3, RSS 4× `<category>SI</category>`) stands |
| 3 | The social card, deck page, account page, members studio, console rig and news desk labels say SI | ✓ VERIFIED | Unchanged since 2026-10-12T12:00:00Z verification — `git diff 4cfbe37 HEAD` shows zero changes to `og.tsx`, `deck.ts`, `console.ts`, `account/page.tsx`, `MemberStudio.tsx`, `news/page.tsx`; prior evidence stands |
| 4 | docs/ming/04-discovery-questions.md says "SI coding agents" and /ming/kb still lists 33 documents | ✓ VERIFIED | Unchanged since 2026-10-12T12:00:00Z verification — `git diff 4cfbe37 HEAD` shows zero changes to `docs/ming/04-discovery-questions.md`; prior evidence stands |
| 5 | A scan of the built HTML and RSS for a standalone AI finds only keep-list items | ✓ VERIFIED | Re-ran `node /tmp/si-scan.mjs` against the current `.next` build (built from this exact tree): `{"files":192,"keep":19,"articlePages":340,"articleElsewhere":41,"otherHits":0}` — `otherHits` is 0, exit code 0. Source-level `grep -E '\bAI\b' components/draft/MingRoom.tsx` returns 0 hits |

**Score:** 5/5 truths verified (0 present, behavior-unverified)

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | Ming's spoken answers pick up the SI KB wording | Owner-run Tavus knowledge recrawl | CONTEXT deferred list; docs change landed, recrawl needs the allocation and is out of phase scope — operator item, not a gap |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `components/draft/MingRoom.tsx` | SI room labels survive the rewrite | ✓ VERIFIED | Rewritten by phase 31 (+911/-300) but all SI copy preserved: 3× "SI Solutions Architect", 1× SI disclosure, 0× standalone AI. Comment at `:1157` references "the SI wording on the stage" |
| `content/blog/bots-vs-agents.md` | frontmatter tag SI | ✓ VERIFIED | Unchanged since prior verification (no diff 4cfbe37..HEAD) |
| `content/blog/cowork-applications.md` | frontmatter tag SI | ✓ VERIFIED | Unchanged since prior verification (no diff 4cfbe37..HEAD) |
| `content/blog/typesafe-jev-decision-model.md` | frontmatter tag SI | ✓ VERIFIED | Unchanged since prior verification (no diff 4cfbe37..HEAD) |
| `docs/ming/04-discovery-questions.md` | SI coding agents line | ✓ VERIFIED | Unchanged since prior verification (no diff 4cfbe37..HEAD) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Blog frontmatter tags | post pages, cards, RSS | generic tag rendering in `app/blog/[slug]/page.tsx`, `PostCard.tsx`, `rss.xml/route.ts` | ✓ WIRED | Carried forward — rendering files untouched by drift |
| MingRoom.tsx SI copy | rendered room | JSX at `:1348`, `:1353`, `:1482`, `:1643` | ✓ WIRED | Re-verified at HEAD: all four sites are rendered JSX (visually-hidden spans, glass stage header, pre-join fine print), not dead strings |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| MingRoom join disclosure | `{AGENT} is an SI …` at `:1643` | `AGENT` from `@/convex/lib/site` + literal | ✓ FLOWING | Rendered in the pre-join section's fine print |
| MingRoom stage header | `{AGENT} · SI Solutions Architect` at `:1482` | same | ✓ FLOWING | Rendered in the in-video stage header |
| Built-site scan | prerendered HTML/RSS text | `.next/server/app` built from this tree | ✓ FLOWING | `otherHits: 0` — no stray standalone AI in output |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Built-output SI scan clean | `node /tmp/si-scan.mjs` | `{"files":192,"keep":19,"articlePages":340,"articleElsewhere":41,"otherHits":0}`, exit 0 | ✓ PASS |
| Room has no standalone AI brand | `grep -n -E '\bAI\b' components/draft/MingRoom.tsx` | 0 hits | ✓ PASS |
| Non-room covered files untouched | `git diff 4cfbe37 HEAD -- <17 non-room files>` | empty output | ✓ PASS |

### Probe Execution

Not applicable — no probes declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| SIW-01 | aimee-30-01-PLAN.md | Meeting journey says SI | ✓ SATISFIED | Truth 1 re-verified at HEAD |
| SIW-02 | aimee-30-01-PLAN.md | Three posts tagged SI, bodies unchanged | ✓ SATISFIED | Truth 2 carried forward, files untouched |
| SIW-03 | aimee-30-01-PLAN.md | Brand labels say SI | ✓ SATISFIED | Truth 3 carried forward, files untouched |
| SIW-04 | aimee-30-01-PLAN.md | KB says SI, 33 docs, recrawl owner-run | ✓ SATISFIED | Truth 4 carried forward + deferred recrawl |
| SIW-05 | aimee-30-01-PLAN.md | Keep-list holds; built scan clean | ✓ SATISFIED | Truth 5 re-verified: scan `otherHits: 0`, room 0 standalone AI |

No orphaned requirements: REQUIREMENTS.md maps exactly SIW-01..SIW-05 to Phase 30, all claimed by the plan.

### Anti-Patterns Found

None in the drifted file relevant to this phase's truths. The rewrite adds no standalone "AI" brand copy; the only SI-adjacent comment (`:1157` "the SI wording on the stage") is descriptive, not a debt marker.

### Human Verification Required

None for the phase goal. The single operator item (Tavus recrawl) is recorded under Deferred, not as a verification gap.

### Gaps Summary

No gaps. The phase 31 rewrite of `MingRoom.tsx` preserved every SI truth: the room label, the join disclosure, and zero standalone-AI regressions. All other covered files are byte-identical to the previously verified state, and the built-output scan reports `otherHits: 0`.

---
_Verified: 2026-10-12_
_Verifier: Claude (gsd-verifier, reverify-stale-phases-4)_
