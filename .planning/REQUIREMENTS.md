# Requirements: Ming Chen, Solutions-Architect PAL on Tavus (milestone v2.3 Code Quality SOTA)

**Defined:** 2026-12-19 (recorded at milestone close from the seven delivered ROADMAP phases and their merged PRs; v2.3 ran PR-first and did not carry a separate requirements file during execution)
**Core Value:** Ming runs a realistic, well-guarded intro call that leaves Ove with a qualified lead and a draft architecture, without ever quoting prices, dates or binding scope.

The v2.2 Live Launch requirements are preserved in `.planning/milestones/v2.2-REQUIREMENTS.md`.

## v2.3 Requirements

### Code quality and production readiness (CQ)

- [x] **CQ-01** [code]: Phase 64 restores the ESLint gate in CI, eliminates all rslint warnings (20 -> 0), adds `npm run typecheck`, and enables `noImplicitReturns` (SPE-52316; PR #296, merge `bcbe6af`; main CI green).
- [x] **CQ-02** [code]: Phase 65 establishes the supply-chain and repo-health baseline: org security-standard caller (base-trusted dependency audit gate, gitleaks secret scan, CodeQL; fork-safe audit/secret-scan split from CodeQL), dependabot configuration, CODEOWNERS, SECURITY.md, public `security.txt`, and lockfile advisory fixes for convex/ws/viem/semver (SPE-52317; PR #297, merge `f08086a`; audit-gate helper PR #309, merge `6c2f614`; main Security green).
- [x] **CQ-03** [code]: Phase 66 adds report-only istanbul coverage, hermetic route tests for `/ming/kb/[slug]` and `/news/feed.json`, and the nightly Playwright e2e workflow with browser caching (SPE-52318; PR #298, merge `7e9648d`; main CI green).
- [x] **CQ-04** [code]: Phase 67 memoizes case-study PDF rendering once per instance in production with no caching of failures (SPE-52319; PR #299, merge `5b3dd82`; main CI green).
- [x] **CQ-05** [code]: Phase 68 adds enforced object/base CSP and report-only allow-list, the bounded CSP report collector with origin-only logging, and raw-HTML escaping in rendered markdown (SPE-52320; PR #300, merge `1dd657d`; main CI green).
- [x] **CQ-06** [code]: Phase 69 standardizes `@/` imports in `lib/auth`, removes tracked swarm state, refreshes README guidance, adds root error boundaries, and extracts the shared `pad` helper (SPE-52321; PRs #301 `6b71066` and #302 `7776afa`; main CI green).
- [x] **CQ-07** [code]: Phase 70 wires the Rsbuild parity build as `npm run build:rsbuild` and a non-blocking CI step (`continue-on-error`) while keeping Next.js as the production build (SPE-52461; PR #303, merge `0dd451d`; main CI green).

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| CQ-01 | Phase 64 | Complete |
| CQ-02 | Phase 65 | Complete |
| CQ-03 | Phase 66 | Complete |
| CQ-04 | Phase 67 | Complete |
| CQ-05 | Phase 68 | Complete |
| CQ-06 | Phase 69 | Complete |
| CQ-07 | Phase 70 | Complete |

**Coverage:**
- v2.3 requirements: 7 total (CQ 7)
- All 7 requirements Complete; mapped to phases 64-70; unmapped: 0
- Unchecked: none

## Deliberately left (evidence in PR bodies)

- Typechecking `convex/**/*.test.ts`
- Retiring the `vitest` package
- `rspress build` in CI (did not exit within 150 s)
- Honeypot, `useNarrow` and `MingRoom.tsx` extraction (needs a browser check)
- `noUncheckedIndexedAccess` (unmeasured)
- `lib/` restructure and `convex/lib` to `shared/` extraction (about 72 importers)

## Known non-requirement deferrals

- Five-bot review hardening and branch protection are tracked in GitHub issue #308; PR #305 was an explicit owner exception at review 4/5.
- The legacy `Vercel – spectrum-web-co` check is out of scope per the owner HITL answer.

---
*Requirements recorded: 2026-12-20 at v2.3 close*
