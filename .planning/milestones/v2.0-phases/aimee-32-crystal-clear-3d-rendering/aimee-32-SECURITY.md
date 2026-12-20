---
phase: "32"
slug: "crystal-clear-3d-rendering"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-12"
---

# Phase 32 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| browser viewport APIs → renderer | devicePixelRatio, the resolution media query and resize events drive the pixel ratio | Platform-provided numbers only; no markup, URLs or user input |
| throwaway proof scripts → local production build | Puppeteer drives `next start` on 127.0.0.1 | Public pages only; no credentials; nothing committed |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-32-01 | Tampering | lib/engine/viewport.ts density listener | low | accept | Inputs are platform numbers clamped by `Math.min(…, 2)`; no parsing, string evaluation or network use (see Accepted Risks Log AR-32-01) | closed |
| T-32-02 | Denial of service | renderer pinned at up to 2x on weak GPUs | low | accept | Owner requirement 2026-10-12 mandates full density; render-only-when-visible, idle sleep and the reduced-motion still frame stay in place; the 2x cap bounds fill cost on 3x phones (AR-32-02) | closed |
| T-32-03 | Information disclosure | /tmp proof scripts, logs and screenshots | low | mitigate | All proof tooling lives in /tmp and is never committed; `git ls-files` and the untracked list show no proof files in the repo; the committed crops show only the public home page | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-32-01 | T-32-01 | The density listener consumes only browser-provided numbers and clamps them; there is no attacker-controlled input on this path | Plan threat model (aimee-32-01-PLAN.md), confirmed in review | 2026-10-12 |
| AR-32-02 | T-32-02 | The owner requires the stage to stay crystal clear; fill cost is bounded by the 2x cap and the stage renders only while visible and sleeps when idle | Owner requirement 2026-10-12; plan threat model | 2026-10-12 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-12 | 3 | 3 | 0 | orchestrator (secure-phase short-circuit: register authored at plan time, ASVS level 1; accept dispositions logged above; T-32-03 confirmed by git file listing) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-12
