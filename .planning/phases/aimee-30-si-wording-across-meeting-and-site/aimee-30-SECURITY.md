---
phase: "30"
slug: "si-wording-across-meeting-and-site"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-12"
---

# Phase 30 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| visitor → meeting join | The join-card disclosure crosses here: it must stay unambiguous that Ming is not a person | Static copy, no personal data |
| site → calendar provider | The calendar invite description crosses here: hosted-copy wording must not misrepresent the host | Static copy plus the existing topic label and draft-notes link; no new data |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-30-01 | Spoofing | components/draft/MingRoom.tsx:1035 join disclosure | low | mitigate | The disclosure reads "{AGENT} is an SI (Super Intelligence) host, not a person." (verified at MingRoom.tsx:1035 after c04b185), keeping the not-human statement next to the brand term | closed |
| T-30-02 | Information Disclosure | app/api/meetings/route.ts:224 calendar description | low | mitigate | The c04b185 diff changes only "our AI video host" to "our SI video host"; the topic label and the draft-notes link interpolations are byte-identical, so no attendee data, token or URL was added | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

No accepted risks.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-12 | 2 | 2 | 0 | orchestrator (secure-phase short-circuit: register authored at plan time, ASVS level 1, both mitigations confirmed by L1 grep of the committed source) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-12
