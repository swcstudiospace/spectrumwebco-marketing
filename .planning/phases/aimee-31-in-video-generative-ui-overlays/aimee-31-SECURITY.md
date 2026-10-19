---
phase: "31"
slug: "in-video-generative-ui-overlays"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-12"
---

# Phase 31 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| visitor and Ming speech → caption plate and transcript log | Transcript lines arrive from the Daily room events and render on the stage | Untrusted text (visitor and model speech) rendered as text nodes only |
| room events and chips → chapter iframe | A chapter cue or a visitor pick puts a chapter deck in the stage | Allowlisted chapter slug and a page number |
| static stylesheet → stage | `GLASS_CSS` is mounted once at the room root | Module constants only |
| QA harness → evidence folder | Screenshots and JSON from the phase-28 harness are committed as evidence | Fixture tokens and a labelled stand-in video only |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-31-01 | Tampering | npm installs | high | mitigate | No dependency added: `git diff 0789789 -- package.json package-lock.json` is empty; the harness uses the existing global puppeteer-core | closed |
| T-31-02 | Information disclosure | `GLASS_CSS` string (components/draft/glass.ts) | low | accept | Interpolates only `GLASS_*` module constants (verified by listing every `${...}` in the template); no user, transcript or model data (AR-31-01) | closed |
| T-31-03 | Cross-site scripting | Caption plate, transcript log, deck slides, board and whiteboard text | high | mitigate | Text-node rendering only: no `dangerouslySetInnerHTML`, `innerHTML` or `insertAdjacentHTML` in components/draft; the caption is `aria-hidden` with the `role="log"` transcript as the accessible text; the BANNED guard on canvas text is unchanged | closed |
| T-31-04 | Tampering | Chapter iframe and PiP video elements | medium | mitigate | The iframe src is `/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}` where `chapter` only comes from `openChapter(slug)` / `applyDeckCue(...)` over the CAMERA_CHAPTERS allowlist (lib/camera-deck.ts); tracks are re-attached, never re-fetched; the only network call in the room is the pre-existing `/api/meetings/genui` fetch | closed |
| T-31-05 | Information disclosure | QA evidence (screenshots and JSON) | low | accept | Synthetic 32-hex fixture tokens, fixture cards and a labelled STAND-IN canvas video; no real visitor data, tokens or secrets (AR-31-02) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-31-01 | T-31-02 | The stylesheet is a static string built from constants; nothing a visitor or the model controls can reach it | Plan threat model (aimee-31-01-PLAN.md), confirmed by inspection | 2026-10-12 |
| AR-31-02 | T-31-05 | Evidence is generated from fixtures and a stand-in video; it shows the public room UI only | Plan threat model (aimee-31-04-PLAN.md), confirmed by inspection | 2026-10-12 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-12 | 5 | 5 | 0 | orchestrator (secure-phase short-circuit: register authored at plan time, ASVS level 1, mitigations confirmed by L1 grep of a116cae; the phase-31 code review also found the transcript, caption, alert and iframe-src paths clean) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-12
