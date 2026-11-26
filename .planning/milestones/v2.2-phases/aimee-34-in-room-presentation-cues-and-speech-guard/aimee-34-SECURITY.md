---
phase: "34"
slug: "in-room-presentation-cues-and-speech-guard"
status: draft
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 1
threats_open_note: "T-34-SC OPEN: 11 high / 4 low whole-tree records, no in-range fix, owner decision pending. SEC-OUTBOUND-01/02 MAJOR OPEN (A10 co-review open — source fixes do not close them), tracked separately from the 12-row register."
refreshed: 2026-11-26T00:00:00Z
refreshed_head: c9628b81433d035619d8d82f64481220a3625d81
asvs_level: 1
block_on: high
created: "2026-10-13"
historical_status: verified
historical_threats_open: 0
register_authored_at_plan_time: true
approval: pending current authorized reconciliation
---

# Phase 34 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

## OPEN_THREATS

**Phase:** 34 — In-Room Presentation Cues and Speech Guard (FIX-02, FIX-03, FIX-04)
**Closed:** 7/12 register threats source-supported | **Open (blocking):** 1/12 (T-34-SC high, severity >= block_on high)
**ASVS Level:** 1 (verify mitigation present in cited file; L2/L3 depth not claimed)

### Verdict

`OPEN_THREATS`. Seven declared mitigation controls are source-supported at HEAD `c9628b8`. One high threat blocks ship: `T-34-SC` (whole-tree supply-chain / operator VEX, 11 high / 4 low, no in-range fix, owner decision pending). `SEC-OUTBOUND-01/02` (MAJOR, A10 co-review open) remain formally OPEN — source fixes do not close them — and are tracked separately from the 12-row register; they do not add to the `threats_open: 1` GSD blocking count. Four historical low acceptance records are not renewed. This is a record-only retro verification: no code, dependency, or VEX change was made here.

### Closed — source-supported controls (7)

| Threat ID | Category | Severity | Disposition | Evidence at HEAD c9628b8 |
|-----------|----------|----------|-------------|--------------------------|
| T-34-01 | Tampering | high | mitigate | `lib/camera-deck.ts:119-130` — `deckCue` takes no tool name; `document_id` trimmed/non-empty check; lookup via `Object.prototype.hasOwnProperty.call(docs, id)` (`:128`) and `chapterSlug` allowlist re-check (`:128-130`); `pageNumber` clamp (`:88-107`, `PAGES`/`MAX_PAGE` `:13-14`) floors at 1 and caps at chapter page count |
| T-34-02 | Tampering | medium | mitigate | `convex/lib/room.ts:63-90` — null-prototype slug set from `CHAPTER_SLUGS` (`:68-69`); `DOCUMENT_ID = /^[A-Za-z0-9_-]{1,64}$/` (`:71`); malformed pairs / unknown slugs / bad ids skipped, first occurrence wins (`:84-90`); `Object.create(null)` result (`:79`); try/catch with empty-map fallback (`:78-90`) |
| T-34-03 | Tampering | high | mitigate | `components/draft/MingRoom.tsx:1641,1651` — `src` built only as `` `/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}` `` from `shownChapter(deck)`; every deck write goes through `openChapter`/`pickChapter`/`cueStage` (`lib/camera-deck.ts:40-57,95`) or clear-only `hideStage`/`shareEnded`; no cue or env string reaches `src`. Cue wiring `MingRoom.tsx:1103` via `cueStage(deckCue(...))` |
| T-34-05 | Information disclosure | high | mitigate | `MingRoom.tsx:226-272,507,1745` — single `SpeechText` choke point renders `speechParts` output as React text nodes / `<em>` only; held part renders only `HELD_SPEECH`; all three Ming text sites use it (Live log, TranscriptPanel, caption plate); no HTML rendering of line text |
| T-34-06 | Information disclosure | high | mitigate | `lib/room-events.ts:72-108` — single-sentence Ming line held whole or clean (`:87`); per-sentence `BANNED.test` (`:91`), kept-text re-test with straddle fallback collapsing to one held part (`:101-108`); `BANNED` has only `i` flag (`convex/lib/draft.ts:77`), no `lastIndex` state; sentence regex per-call (`lib/room-events.ts:53-54` region) |
| T-34-08 | Tampering | low | mitigate | `lib/tavus-drift.ts:2,130` — expected env parsed with room `parseChapterDocuments`, map comparison; `scripts/tavus-pal.mjs:1367` — live map built only from `ready` tagged documents on `Object.create(null)` with own-property de-duplication (WR-01, null-prototype live map) |
| T-34-11 | Information disclosure | low | mitigate | Probe amounts appear only in `qa-harness/run.mjs` assertions and `lib/room-events.test.ts` expected records; no product strings or product docs carry them (targeted phrase assessment, exact-phrase only — not a general secret/generated-content scanner) |

### Open (blocking — severity >= block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-34-SC | Tampering (supply chain) | high | Whole-tree supply-chain / operator VEX authority: 11 high / 4 low records with no in-range fix; owner decision required. Record only — no dependency, override, or VEX change in this audit. | `package.json`, `package-lock.json`, `docs/security/dependency-exceptions.md` (historical dated-exception record), `npm audit` origin chain (Reown/WalletConnect relay → zod 3) |

*Only blocking-open threats count toward `threats_open` in SECURITY.md frontmatter (threats_open: 1).*

### Open — formally OPEN, tracked separately (not counted in threats_open)

| Threat ID | Category | Severity | Status | Evidence / limit |
|-----------|----------|----------|--------|------------------|
| SEC-OUTBOUND-01 | Tampering (outbound callback fence) | MAJOR (A10) | **OPEN** — A10 co-review open; source fix does not close | Source remediation present at HEAD (`convex/voice.ts:231-275` `resolveOutboundCallback`, mutations `:413,446,468`) with regression proof, but formal finding stays OPEN until A10 re-review; live claim-header forwarding unverified, two-hour admission is not lifetime exactly-once/cancellation proof |
| SEC-OUTBOUND-02 | Tampering (bridge monotonicity) | MAJOR (A10) | **OPEN** — A10 co-review open; source fix does not close | Source remediated at HEAD (`convex/voice.ts:440-459` `markBridging`), but formal finding stays OPEN until A10 re-review |

### Open (non-blocking — severity below block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-34-04 | Tampering | low | accept — client-side fallback only; historical AR-34-01 not renewed | `lib/camera-deck.ts:116`, `convex/room.ts` (joinRoom), `convex/lib/room.ts` |
| T-34-07 | Information disclosure | low | accept — raw GenUI transport intentional; historical AR-34-02 not renewed | `lib/call-scene-ai.ts:72` (BANNED drop at model boundary: `if (!who \|\| !text \|\| BANNED.test(text)) continue`) |
| T-34-09 | Information disclosure | low | accept — non-secret map value; historical AR-34-03 not renewed | `MEETINGS-SETUP.md`, `.env.example`, `scripts/convex-env.mjs`, `convex/room.ts` |
| T-34-10 | Spoofing | low | accept — harness-only synthesized traffic; historical AR-34-04 not renewed | `.planning/phases/28-.../qa-harness/*`, `qa-harness/README.md` Honest limits |

*Historical acceptance records AR-34-01..AR-34-04 (2026-10-13) are retained as history and are not renewed by this audit.*

### Unregistered Flags

None. SUMMARY.md `## Threat Flags` carries no new attack surface beyond the register; `SEC-OUTBOUND-01/02` map to the separate A10 ledger (see above), not to new phase-34 code.

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Tavus app-message -> cue | Untrusted tool_call arguments cross into stage state | Top-level `document_id` and page arguments; the tool name is never carried |
| Convex env -> joinRoom | Operator-set `TAVUS_CHAPTER_DOCUMENTS` string crosses into the page | Slug-to-document-id map, parsed server-side and re-validated per slug on the client |
| Daily track -> stage | screenVideo track state drives the frame layout | Track presence and state only |
| Tavus speech -> page | Ming's transcribed words cross into DOM text | Transcript sentences, BANNED-matching ones held to the fixed placeholder |
| genui body -> model | Raw transcript lines cross into the scene request | Raw transcript lines; the server drops BANNED lines before the prompt |
| Tavus documents -> check | Live tagged document payload crosses into the drift comparison | Ready tagged chapter document names and ids |
| operator shell -> Convex env | Pasted map value crosses into the deployment config | Non-secret Tavus document ids |
| QA stub -> product | Synthesized Daily and join payloads cross into production code paths | Harness-only synthesized events in real Daily payload shapes |

## Threat Register — Historical Mitigations with Current SC Status

| Threat ID | Category | Component | Severity | Disposition | Status |
|-----------|----------|-----------|----------|-------------|--------|
| T-34-01 | Tampering | deckCue in lib/camera-deck.ts | high | mitigate | closed (source-supported above) |
| T-34-02 | Tampering | parseChapterDocuments in convex/lib/room.ts | medium | mitigate | closed (source-supported above) |
| T-34-03 | Tampering | chapter iframe src in MingRoom.tsx | high | mitigate | closed (source-supported above) |
| T-34-04 | Tampering | joinRoom chapterDocuments | low | accept | open — non-blocking; AR-34-01 historical, not renewed |
| T-34-05 | Information disclosure | SpeechText renderer in MingRoom.tsx | high | mitigate | closed (source-supported above) |
| T-34-06 | Information disclosure | speechParts in lib/room-events.ts | high | mitigate | closed (source-supported above) |
| T-34-07 | Information disclosure | genui request body | low | accept | open — non-blocking; AR-34-02 historical, not renewed |
| T-34-08 | Tampering | chapter documents check row in scripts/tavus-pal.mjs | low | mitigate | closed (source-supported above) |
| T-34-09 | Information disclosure | TAVUS_CHAPTER_DOCUMENTS value | low | accept | open — non-blocking; AR-34-03 historical, not renewed |
| T-34-10 | Spoofing | qa-harness stubs | low | accept | open — non-blocking; AR-34-04 historical, not renewed |
| T-34-11 | Information disclosure | speech probe lines in run.mjs | low | mitigate | closed (source-supported above) |
| T-34-SC | Tampering (supply chain) | Current integrated dependency/runtime accounting | high | mitigate | **open — blocking** (whole-tree VEX, owner decision; record only) |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

Review fix: WR-01 (null-prototype live map with own-property de-duplication in `scripts/tavus-pal.mjs`) landed in 51e3c3b and was confirmed under T-34-08.

---

## Historical Accepted Risks Log — Not Renewed

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-34-01 | T-34-04 | A tampered joinRoom `chapterDocuments` only produces unmapped fallbacks because the client checks every slug again through `chapterSlug` | Plan threat model (aimee-34-01-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |
| AR-34-02 | T-34-07 | The genui request body stays raw on purpose, and the server drops lines that match BANNED before the model | Plan threat model (aimee-34-02-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |
| AR-34-03 | T-34-09 | `TAVUS_CHAPTER_DOCUMENTS` holds non-secret Tavus document ids, documented as non-secret and taking effect without a redeploy | Plan threat model (aimee-34-03-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |
| AR-34-04 | T-34-10 | Harness stubs send real Daily payload shapes only inside the harness; README documents the synthesized-events limit and no product code changed for QA | Plan threat model (aimee-34-04-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |

## Advisories

Disposition: noted, not blocking. Recorded verbatim from the gsd-security-auditor report.

- `deckCue` caps pages at `MAX_PAGE` only for an unknown slug. That path cannot be reached, because the allowlist check runs first.
- The live map built by `--check` does not apply the `DOCUMENT_ID` charset rule to live ids. A malformed live id would compare unequal to the parsed expected map and show as drift, so the check fails safe.
- The probe phrases also appear in phase-34 planning docs as test specifications. These are not product strings or product docs.

## Historical Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 12 | 12 | 0 | gsd-security-auditor (ASVS level 1, block_on high; 8 mitigate verified in code, 4 accept logged above as AR-34-01..04; T-34-SC counted once across four plans; review fix WR-01 confirmed; three non-blocking advisories) |

## Historical Sign-Off — Not Current Approval

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [ ] `threats_open: 0` confirmed — **superseded: threats_open is 1 at HEAD (see above)**
- [ ] `status: verified` set in frontmatter — **superseded: status is draft at HEAD**

**Historical approval only:** verified 2026-10-13. Current status is draft, open 1 (blocking), approval pending.

## Final Claim 3 — Current A10 Mitigation Input and Blocking Register (Refreshed 2026-11-26, HEAD c9628b8)

Task `Tphase34-evidence`, correlation `ut-mvvqwxsa-84f89805`. Actual configuration is ASVS **1**, block **high**, enforcement enabled. At level 1 the authored-register short circuit requires **zero** blocking OPEN threats; it cannot close while T-34-SC remains open. No secure-phase short circuit, GSD SECURED, fresh audit identity, risk acceptance or native security approval was executed here.

| Existing threat | Current source-supported assessment / proof | Limit and current disposition |
|-----------------|--------------------------------------------|-------------------------------|
| T-34-01 high | Trimmed document_id, own-property lookup, allowlist and page clamp | Mitigation present; no live Tavus mapping |
| T-34-02 medium | Null-prototype env parser, charset/first-duplicate/junk handling | Mitigation present; no live env read/write |
| T-34-03 high | Both frame paths allowlist/clamp; cue/pick separation | Mitigation present; real track/cue priority remains CALL-04 (phase 40) |
| T-34-04 low | Client invalid-map fallback is independently source/unit supported | AR-34-01 historical only, not renewed acceptance |
| T-34-05 high | React text/em choke point at all three Ming render sites | Mitigation present; raw state/GenUI transport/audio not a confidentiality guarantee |
| T-34-06 high | Kept-text BANNED defense, stream/invariant/echo cases | Mitigation present within existing regex, not semantic detection of every price/date |
| T-34-07 low | Raw GenUI transport intentional; `lib/call-scene-ai.ts` removes banned lines at model boundary | AR-34-02 historical only; no claim raw text never leaves browser/storage |
| T-34-08 low | Null-prototype live map/own properties, map comparison/order/unknown | Mitigation present; no live provider `--check`; live-ID charset mismatch remains drift as historically advised |
| T-34-09 low | Non-secret blank map example, KEYS wiring and per-action join read | AR-34-03 historical only; no refreshed production IDs/env/licence approval |
| T-34-10 low | Harness-only hooks/fixtures and explicit synthesized-event limits | AR-34-04 historical only; synthetic traffic is not live Daily/Tavus |
| T-34-11 low | Targeted phrase assessment found probe strings only in assertions/expected harness records | Source mitigation supported; exact-phrase assessment is not a general secret/generated-content scanner |
| T-34-SC high | Whole-tree record 11 high / 4 low; no in-range fix; owner decision pending (record only) | **OPEN — blocking.** `docs/security/dependency-exceptions.md` (2026-11-19, recheck 2026-12-19) is a dated-exception record, not a closure of whole-tree VEX authority; this audit does not close it. Counts **1** in `threats_open`. |

Current accounting: **seven declared mitigation controls source-supported**, **four historical low acceptance records not renewed**, **one high SC OPEN**. `threats_open: 1` is this GSD blocking-register count, **not** a translation of the two AgentSwarm MAJOR findings, a vulnerability-record count, or a native security verdict. Historical 12/12 closed/zero-open remains historical.

The current immutable security adjudication `local://ut-mvvqwxsa-84f89805-security-adjudication.json` retains **15 package records / 11 high / 4 low**. Artifact-bound VEX recommendations are not recorded formal VEX, installed fixes, or authorization.

**SEC-OUTBOUND-01 and SEC-OUTBOUND-02 remain formally OPEN** despite current source-remediation support and parent regression proof. They are tracked separately from the original 12-row register; no MAJOR-to-high severity remap or formal closure is invented. Live claim-header forwarding remains unverified; ambiguity fails closed, two-hour admission is not lifetime exactly-once/cancellation proof.

Phase status remains `gaps_found` (VERIFICATION 2026-11-26): code truths for FIX-02..04 pass at HEAD with targeted tests, but the formal security gate cannot pass while T-34-SC is open. Do not start phase 35 on a passed claim.

**threats_open:** 1
