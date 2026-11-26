---
phase: aimee-49-case-study-reading-layout
status: SECURED
threats_open: 0
asvs_level: 1
block_on: high
audited: 2026-11-26
---

# Phase 49 Security Audit: Case Study Reading Layout

**Verdict:** SECURED
**ASVS level:** 1. **block_on:** high. **threats_open:** 0
**Closed:** 2/2 threats (T-49-01, T-49-02 from `aimee-49-01-PLAN.md` `<threat_model>`). 2 mitigated, 0 accepted, 0 transferred.
**Scope:** Fresh audit at HEAD `448276c`. Threat mitigations verified live in code. No implementation files were modified; this is the single-writer SECURITY.md.

## Trust boundaries

| Boundary | Description |
|----------|-------------|
| Study markdown → section HTML → cards | Section HTML comes from the repository's own markdown pipeline and is split, never rewritten |
| Source `url` → link href | Frontmatter `url` values are validated as https by the loader (phase 50) before they reach a link |

## Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence |
|-----------|----------|----------|-------------|--------|----------|
| T-49-01 | Tampering | medium | mitigate | CLOSED | Splitter only partitions existing section HTML at block boundaries and adds no markup: `splitBlocks` returns `html.slice` blocks (`lib/case-study-reading.ts:289`), joined with `"\n"` (`lib/case-study-reading.ts:357`); no `dangerouslySetInnerHTML`, `innerHTML` or sanitizer in `lib/case-study-reading.ts`. Render sink is the single pre-existing `dangerouslySetInnerHTML` feeding `item.html` from `planReading` through the existing `Chapter` path (`app/case-studies/[slug]/page.tsx:111`) — no new source. `lib/case-study-reading.ts` contains no new `innerHTML` assignment. |
| T-49-02 | Tampering | low | mitigate | CLOSED | `planReading` derives continuation ids that avoid every other section id and rejects duplicates: duplicate section ids throw (`lib/case-study-reading.ts:449`), and continuation ids are bumped on clash (`-part-N` then `-part-N-<bump>`) against the `taken` set of all section ids (`lib/case-study-reading.ts:460-461`). |

## Unregistered Flags

None. `aimee-49-01-SUMMARY.md` has no `## Threat Flags` section; no unregistered attack surface was introduced.

## History

| Date | Pass | Result |
|------|------|--------|
| 2026-11-26 | Secure-phase apply at HEAD `448276c` (ASVS level 1, block_on high) | SECURED, `threats_open: 0` |

**threats_open:** 0
