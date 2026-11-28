# Phase 47 (News Stage Parity): Review Disposition

**Review:** `aimee-47-REVIEW.md`, refreshed 2026-11-26 at HEAD `448276c` (the 2026-10-18 review against `cfc753f` was stale; phases 59–63 landed since).
**Scope:** NST-01..08 against the SUMMARY key-files at HEAD. No source file was edited by this review.

| ID | Severity | Finding | Disposition | Evidence / owner |
|----|----------|---------|-------------|------------------|
| WR-01 | WARNING | Plan artifacts stale vs HEAD: `e2e/news.spec.ts` / `e2e/blog.spec.ts` / `e2e-sample-story.md` (PLAN:65,166-167) do not exist (actual: `e2e/stage.spec.ts`, `e2e/hero-clearance.spec.ts`, `e2e-lead-story.md`); `BODY_SCALE` (PLAN:61,107) absent from `lib/rigs/kit.ts:37-42`, replaced by `LANDING_ORBIT`/`LANDING_BODY`; rig names superseded to Rotary Press / Newswire Ground Station (`lib/rigs/meta.ts:45,47`) | **AMEND (docs)** — owner-approved 2026-11-16 (phase 63); record the supersession in the PLAN or move superseded lines to a superseded record; do not change shipped code to match stale plan text | `ls e2e/news.spec.ts` → absent; `grep BODY_SCALE lib/rigs/kit.ts` → absent; `lib/rigs/wire.ts:23,359`, `lib/rigs/paper.ts:183` use `LANDING_*`; 2026-11-18 re-verification records the phase-63 supersession |
| WR-02 | WARNING | Sections >16 silently collapse onto `s15` via `scene()` clamp (`app/news/[slug]/page.tsx:55`) while `ArticleBeats` still emits one chapter per section and `parseStory` imposes no cap; fan stops, no label anchor, no warning | **FIX (code)** — cap sections at parse time or make the clamp loud; add a unit test pinning 16-chapter output; silent >16 rendering is unacceptable | `grep -n "scene(" app/news/[slug]/page.tsx` → line 55 clamp; `PAPER.sections = 16` (`lib/rigs/states/paper.ts`); fixtures are short so latent, not live at current content |
| IN-01 | INFO | `toCategory` coerces unknown frontmatter categories to Tech with no signal (`lib/news.ts`), vs `deskKey` returning `null` (`lib/news-stage.ts`) | **ACCEPT with note** — pin the default with a test or warn at parse; build stays fail-closed | Agreed in practice because `item.category` is already `NewsCategory`; no shipped content exercises it |
| IN-02 | INFO | `NewsCard` silently ignores `compact` when `lead` is also set (`components/news/NewsCard.tsx:24`) | **ACCEPT** — no caller passes both today; consider union-typed props or a dev assert opportunistically | Verified callers: `app/news/page.tsx:59` (`lead` only), paged index + `[slug]/page.tsx:255` (`compact` only) |
| Old WR-01 (wire hero spin deleted) | — | `hero` in `lib/rigs/states/wire.ts` carries no `spin` key | **VERIFIED RESOLVED (not a defect)** — spine applies `spin` only in `for (let c = 1; …)` (`lib/motion/spine.ts:770,786`), so hero (states[0]) never ran it; dish moves via the `sweep` idle. Resolution stands at HEAD | `lib/motion/spine.ts:770,786`; `lib/rigs/wire.ts` sweep formation present |
| Old WR-02 (`channel: "chrome"`) | — | Playwright forced system Chrome | **VERIFIED FIXED** — no `channel` in `playwright.config.ts`; suite runs bundled Chromium 1248 | `grep -n channel playwright.config.ts` → empty |
| Old IN-01 (wire tabs skip intro) | — | Desk tabs not in intro list | **VERIFIED INTENTIONAL** — tabs are board-parented (`k.part(..., board, false)`) so they ride the intro rise; paper tabs are root children | `lib/rigs/wire.ts` tab parentage |
| Old IN-02 (screenshot-only tests) | — | Tests asserted nothing | **VERIFIED FIXED** — layout gates in `e2e/*.spec.ts` plus the geometry `hero copy` + `content stage frame` suites (`lib/rigs/news-stage-geometry.test.ts`, `lib/rigs/news-hero-copy.json`) | Geometry test `hero copy` and `rig surfaces` root-identity guard (`:633-653`) present at HEAD |

## Verified clean at HEAD (re-checked, not re-filed)

- Ping plane: `live.ts` draws at `rig.surface` (`:140,210,225`); `wire.surface` / `paper.surface` equal measured deck tops with untransformed roots (`news-stage-geometry.test.ts:633-653`). Book/library/engine keep surface 0.
- Dark/blueprint: only `post` and `end` are `dark`, `sources` is `blueprint` (`lib/rigs/states/paper.ts:188,197,217`); matches NST-07.
- Scramble hardening: `textContent`, not `innerHTML`, in `live.ts` / `hud.ts` / `spine.ts`.
- `.news-chip` gone; product-card classes in `NewsCard.tsx`; draft text uses `.news-draft__text` (`app/news/news.css:538`).
- Threat mitigations hold: `clampLabel` (code-point safe, `SECTION_LABEL_MAX = 48`), `deskKey` whitelist + `stateFor` fallback, server-only `NEWS_CONTENT_DIR`, dev-only `@playwright/test`, no new `dangerouslySetInnerHTML`, tab `target="_blank"` links carry `rel="noopener noreferrer"` (`[slug]/page.tsx` photo/gallery chapters).
- Unknown slug → `notFound()` with `dynamicParams = false`; empty index tracks the `empty` scene; both pinned in `app/news/news-pages.test.ts`.
- Non-news pages unchanged by this phase's code (subsequent phase-62/63 churn reviewed by its own phase; this review takes no position on it).

## Gates run by this review

None — read-only review. `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` are run by the orchestrator at wave end per assignment constraints.
