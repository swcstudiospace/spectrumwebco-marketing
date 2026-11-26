---
phase: aimee-47-news-stage-parity
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 30
files_reviewed_list:
  - lib/rigs/kit.ts
  - lib/rigs/engine.ts
  - lib/motion/live.ts
  - lib/motion/hud.ts
  - lib/motion/spine.ts
  - lib/rigs/book.ts
  - lib/rigs/library.ts
  - lib/rigs/wire.ts
  - lib/rigs/states/wire.ts
  - lib/rigs/paper.ts
  - lib/rigs/states/paper.ts
  - lib/rigs/meta.ts
  - components/news/NewsCard.tsx
  - components/news/NewsCompactCard.tsx
  - app/news/news.css
  - lib/news-stage.ts
  - app/news/page.tsx
  - app/news/[slug]/page.tsx
  - lib/content.ts
  - lib/news.ts
  - lib/news-stage.test.ts
  - lib/rigs/news-stage-geometry.test.ts
  - lib/rigs/news-rigs.test.ts
  - app/news/news-pages.test.ts
  - lib/rigs/news-hero-copy.json
  - package.json
  - playwright.config.ts
  - e2e/stage.spec.ts
  - e2e/hero-clearance.spec.ts
  - e2e/fixtures/news/e2e-lead-story.md
  - e2e/fixtures/news/e2e-second-story.md
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: issues_found
---

# Phase 47: Code Review Report

**Reviewed:** 2026-11-26
**Depth:** deep
**Files Reviewed:** 30
**Status:** issues_found
**HEAD reviewed:** `448276c` (refreshes the stale 2026-10-18 review against `cfc753f`; phases 59–63 landed since, including the rig redesign and one-page news feed)

## Summary

Deep refresh of the News Stage Parity tree at HEAD: shared-kit surface refactor, both news rigs and their state tables (wire = Newswire Ground Station, paper = Rotary Press, `lib/rigs/meta.ts:45-47`), page bindings, cards/CSS, the `news-stage` derivation module, vitest suites, and the Playwright suite. Cross-file traces: scene keys emitted by both pages against every state-table key, label keys against rig anchors, ping-plane frame agreement (`lib/motion/live.ts:140,210,225` vs the `rig surfaces` root-identity guard in `lib/rigs/news-stage-geometry.test.ts:645-652`), dark/blueprint matrix, and the prior review's four findings re-checked at HEAD.

No blockers. Two warnings (plan-vs-HEAD artifact drift after supersession; >16-section silent scene collapse) and two info items (silent category coercion; compact/lead flag precedence). The four stale findings verified resolved at HEAD — details under "Verified clean" so a fixer does not re-litigate them.

## Warnings

### WR-01: Plan artifacts no longer match HEAD (supersession drift)

**File:** `.planning/milestones/v2.2-phases/aimee-47-news-stage-parity/aimee-47-01-PLAN.md:61,65,107,117,166-167`
**Issue:** The plan still promises artifacts that do not exist at HEAD:
- `e2e/news.spec.ts`, `e2e/blog.spec.ts`, and fixture `e2e-sample-story.md` (plan:65,166-167) — `ls` confirms none exist; the actual suite is `e2e/stage.spec.ts` + `e2e/hero-clearance.spec.ts` with fixtures `e2e-lead-story.md` / `e2e-second-story.md`. A reader following the plan's task list will search for files that were renamed.
- `BODY_SCALE` export from `lib/rigs/kit.ts` (plan:61,107) — absent at HEAD; `lib/rigs/kit.ts:37-42` exports `ORBIT_MOVE`, `BODY_MOVE`, plus `LANDING_ORBIT`/`LANDING_BODY`, which are what `lib/rigs/wire.ts:23,359+` and `lib/rigs/paper.ts:183` actually use. The plan's "scale 1 / 0.72" language (plan:56,117) describes a constant the code no longer carries.
- Rig identities "Edition Stack" / "Newswire Tower" (plan must-haves, D-03) vs HEAD "Rotary Press" / "Newswire Ground Station" (`lib/rigs/meta.ts:45,47`, tests renamed accordingly). The supersession was owner-approved 2026-11-16 (phase 63) and the 2026-11-18 re-verification records it, but the PLAN text itself was never amended, so the plan reads as stale contract rather than history.

Effect: maintainability / audit risk only — nothing in the shipped code is wrong, but the plan is no longer a reliable spec of the phase.

**Fix:** Amend the plan's artifact lines to name the actual files/constants and add one supersession note (Rotary Press / Newswire Ground Station / LANDING_* replacing Edition Stack / Newswire Tower / BODY_SCALE, owner-approved 2026-11-16), or move the superseded lines to a "superseded" record. Do not special-case the code to match the stale plan.

### WR-02: Articles with more than 16 sections silently collapse onto one scene

**File:** `app/news/[slug]/page.tsx:55`
**Issue:** `const scene = (k: number) => \`s${Math.min(k, PAPER.sections - 1)}\`;` clamps every section beyond 16 onto `s15` (`PAPER.sections = 16`, `lib/rigs/states/paper.ts`). `<ArticleBeats rig="paper" sections={item.sections} sceneOf={scene} />` (line 151) still emits one chapter per actual section, so sections 17+ render as separate chapters that all map to the same state key — the fan stops progressing, the label list (`newsArticleLabels` slices to `sectionCount`, `lib/news-stage.ts`) has no `sec-16+` entry to anchor, and nothing warns. `parseStory` (`lib/news.ts`) imposes no section cap, so a single long story can trigger this without any failure signal. The current fixture stories are short, so the shipped content never hits it — the defect is latent, not live.

**Fix:**
```ts
// Either cap sections at parse time, or make the clamp loud:
// lib/news.ts parseStory: sections: splitSections(content).slice(0, 16)
```
plus a unit test in `lib/news-stage.test.ts` / `app/news/news-pages.test.ts` asserting a 20-section story renders exactly 16 section chapters (or a build-time warning). Pick one: silent >16 rendering is the only unacceptable option.

## Info

### IN-01: Unknown frontmatter categories silently become Tech

**File:** `lib/news.ts` (`toCategory`: `NEWS_CATEGORIES.find(...) ?? "Tech"`)
**Issue:** A typo'd `category:` in frontmatter is coerced to Tech with no log or test pinning it, while `deskKey` (`lib/news-stage.ts`) treats unknown as `null` and falls back to the plain scene. In practice `item.category` is already normalized to a `NewsCategory`, so the two agree — but the silent coercion hides content errors. Pinned as info because current content never exercises it.

**Fix:** Keep the build (fail-closed only on parse), but surface the coercion — e.g. `console.warn` in `parseStory` or a test asserting `toCategory("Tceh") === "Tech"` so the default is deliberate, not accidental.

### IN-02: `NewsCard` silently prefers `lead` over `compact`

**File:** `components/news/NewsCard.tsx:24`
**Issue:** `if (compact && !lead) return <NewsCompactCard .../>` — a caller passing both `compact` and `lead` gets the lead card and the `compact` flag is ignored without any signal. Verified today: no caller passes both (`app/news/page.tsx:59` passes `lead` alone; `app/news/page.tsx` paged index and `[slug]/page.tsx:255` pass `compact` alone), so this is a latent API footgun only.

**Fix:** Either type the props as a union (`{ lead } | { compact } | {}`) or assert `!(compact && lead)` in development.

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
