---
phase: "34"
slug: "in-room-presentation-cues-and-speech-guard"
status: draft
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
threats_open_note: "T-34-SC closed 2026-11-19 by the owner-accepted dated exception docs/security/dependency-exceptions.md, merged in PR #264 (35dd8bc); Next 16.4.6 merged in PR #262 (a7f9337). Recheck by 2026-12-19."
refreshed: 2026-11-19T00:00:00Z
refreshed_head: bb70a9a
asvs_level: 1
created: "2026-10-13"
historical_status: verified
historical_threats_open: 0
register_authored_at_plan_time: true
approval: pending current authorized reconciliation
refresh_task: Tphase34-evidence
refresh_correlation: ut-mvvqwxsa-84f89805
---

# Phase 34 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Update 2026-11-18 (HEAD bb70a9a)

`threats_open: 0` since 2026-11-19. T-34-SC is closed by the owner-accepted dated exception, merged in PR #264 (35dd8bc).

| Item | Status | Evidence |
|------|--------|----------|
| SEC-OUTBOUND-01: a stale attempt A could mutate or release attempt B | **closed** | `resolveOutboundCallback` (`convex/voice.ts:231-275`) resolves the callback against the meeting's full attempt history. Duplicate stored provider ids return `ambiguous` (:252, :256), and a multi-attempt history without an explicit match is `ambiguous` (:265). A match that is not the latest attempt returns `stale` (:271), with no known-old→latest fallback. Every bridge/bind/finish mutation goes through it (:413, :446, :468) after `verifyOutboundOp` MAC and `consumeOpNonce`. Tests: `convex/outbound.test.ts` CB10 cases at :349 (all delayed A callbacks fenced after B), :420, :438, :461, :478 and :492. 42/42 pass on bb70a9a. |
| SEC-OUTBOUND-02: a repeat bridge regresses live or rebinds | **closed** | `markBridging` (`convex/voice.ts:440-459`) refuses `failed`/`ended`, moves only `dialing`→`bridging`, never patches a `live` row's state or clock, and only fills a missing `callSid` after `callSidFree`. Tests: CB10 :377 (reordered/concurrent bridge and bind stay monotone) and :401 (a SID fill on live changes no state or clock). 42/42 pass on bb70a9a. |
| T-34-SC (high, supply chain) | **closed 2026-11-19: owner-accepted dated exception** | Owner decision 2026-11-18: upgrade every dependency that has an advisory fix and accept the rest with a dated exception. Next 16.4.6 merged in PR #262 (a7f9337); the upgrades and `docs/security/dependency-exceptions.md` merged in PR #264 (35dd8bc). `npm audit` on main after #264: 11 packages flagged, all high, all through one advisory (zod 3, GHSA-mrhx-c7xc-m3w5, inside the Reown/WalletConnect relay chain that loads only when `NEXT_PUBLIC_REOWN_PROJECT_ID` is set); GitHub withdrew the picomatch advisory GHSA-fc5q-39xc-vjpf on 2026-11-18. Recheck by 2026-12-19. |

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| Tavus app-message → cue | Untrusted tool_call arguments cross into stage state | Top-level `document_id` and page arguments; the tool name is never carried |
| Convex env → joinRoom | Operator-set `TAVUS_CHAPTER_DOCUMENTS` string crosses into the page | Slug-to-document-id map, parsed server-side and re-validated per slug on the client |
| Daily track → stage | screenVideo track state drives the frame layout | Track presence and state only |
| Tavus speech → page | Ming's transcribed words cross into DOM text | Transcript sentences, BANNED-matching ones held to the fixed placeholder |
| genui body → model | Raw transcript lines cross into the scene request | Raw transcript lines; the server drops BANNED lines before the prompt |
| Tavus documents → check | Live tagged document payload crosses into the drift comparison | Ready tagged chapter document names and ids |
| operator shell → Convex env | Pasted map value crosses into the deployment config | Non-secret Tavus document ids |
| QA stub → product | Synthesized Daily and join payloads cross into production code paths | Harness-only synthesized events in real Daily payload shapes |

---

## Threat Register — Historical Mitigations with Current SC Status

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-34-01 | Tampering | deckCue in lib/camera-deck.ts | high | mitigate | A cue is made only when the top-level `document_id` is a non-empty string after trim (`lib/camera-deck.ts:113-114`); `deckCue` takes no tool name (`:107-112`) and `lib/room-events.ts:146-150` uses the name only to recognise the event; the id is looked up with `Object.prototype.hasOwnProperty.call(docs, id)` (`:116`) and re-checked by `chapterSlug` against the allowlist (`:66-70`), as are the fallbacks (`:118`); `pageNumber` (`:88-96`) rounds down, floors at 1 and caps at `PAGES[slug]` | closed |
| T-34-02 | Tampering | parseChapterDocuments in convex/lib/room.ts | medium | mitigate | Slug set built on a null-prototype object from `CHAPTER_SLUGS` (`convex/lib/room.ts:55-59`); `DOCUMENT_ID = /^[A-Za-z0-9_-]{1,64}$/` (`:59`); malformed pairs, unknown slugs and bad ids skipped, first occurrence of a slug or id wins (`:76-80`); result is `Object.create(null)` (`:67`); whole body in try/catch and a non-string input returns the empty map (`:68,84-86`) | closed |
| T-34-03 | Tampering | chapter iframe src in MingRoom.tsx | high | mitigate | `src` is `/ming/presentations/${chapter.slug}.pdf#page=${chapter.page}` (`components/draft/MingRoom.tsx:1476,1486`) with `chapter = shownChapter(deck)` (`:660`); every deck write goes through the allowlist and page clamp: `pickChapter`/`openChapter` (`:816,825` → `camera-deck.ts:35-40,83-86`), `cueStage(deckCue(...))` (`:1004`), and `hideStage`/`shareEnded` (`:695,848,975`) only clear slots; no cue or env string reaches `src` | closed |
| T-34-04 | Tampering | joinRoom chapterDocuments | low | accept | The client re-checks every slug from the map through `chapterSlug` (`camera-deck.ts:116`), so a tampered map only produces unmapped fallbacks; the map comes from the env and is parsed by the server (`convex/room.ts:145-146`) (see Accepted Risks Log AR-34-01) | closed |
| T-34-05 | Information disclosure | SpeechText renderer in MingRoom.tsx | high | mitigate | `SpeechText` renders `speechParts` output as React text nodes and `<em>`, never HTML, and a held part renders only `HELD_SPEECH` (`MingRoom.tsx:200-212`); all three Ming text sites use it: the Live log (`role="log"`, `:246`), the side TranscriptPanel (`:474`) and the caption plate (`:1575`); the only other `.text` use is the raw genui body (`:1088`, accepted as T-34-07); no title, aria or data attribute carries line text | closed |
| T-34-06 | Information disclosure | speechParts in lib/room-events.ts | high | mitigate | A single-sentence Ming line is held whole or clean (`lib/room-events.ts:77-81`); each sentence is tested against BANNED (`:84-90`); the non-held parts are joined and tested again, and a match collapses the line to one held part (straddle fallback, `:97-101`); BANNED has only the `i` flag (`convex/lib/draft.ts:26-37`), so `.test` keeps no `lastIndex` state; the sentence regex is created per call (`room-events.ts:53-54`) | closed |
| T-34-07 | Information disclosure | genui request body | low | accept | `lib/call-scene-ai.ts:71-72` drops every transcript line that matches BANNED before the model prompt is built (see Accepted Risks Log AR-34-02) | closed |
| T-34-08 | Tampering | chapter documents check row in scripts/tavus-pal.mjs | low | mitigate | The expected env string is parsed with the room's `parseChapterDocuments` and compared as a map with own-property checks (`lib/tavus-drift.ts:115-130`); with no env value the row is `unknown`, never drift (`:125-127`); `scripts/tavus-pal.mjs:1337-1347` builds the live map only from `ready` tagged documents whose names are in `CHAPTERS`, on `Object.create(null)` with own-property de-duplication (review fix WR-01, null-prototype live map, in 51e3c3b) | closed |
| T-34-09 | Information disclosure | TAVUS_CHAPTER_DOCUMENTS value | low | accept | `MEETINGS-SETUP.md:102` documents the value as non-secret; it is in `.env.example:49` and `scripts/convex-env.mjs:15`; `joinRoom` reads `process.env` on every call (`convex/room.ts:145`), so a change applies without a redeploy (see Accepted Risks Log AR-34-03) | closed |
| T-34-10 | Spoofing | qa-harness stubs | low | accept | 93b0539 touches only `.planning/phases/28-.../qa-harness/*` and the 04-SUMMARY (`git show --name-only`), so no product code changed; the README's Honest limits section says stub traffic is synthesized (`qa-harness/README.md:300,308-309`) (see Accepted Risks Log AR-34-04) | closed |
| T-34-11 | Information disclosure | speech probe lines in run.mjs | low | mitigate | The probe amounts appear in `qa-harness/run.mjs:1335,1345,1356`; a grep for `$40k`, `$50k` and `about two weeks` across app, components, lib, convex, docs, public, scripts, README and MEETINGS-SETUP finds them only in assertions in `lib/room-events.test.ts`, not in product strings or product docs | closed |
| T-34-SC | Tampering (supply chain) | Current integrated dependency/runtime accounting | high | mitigate | Original phase-34 no-new-install rationale remains narrow historical evidence, not whole-tree approval. Current immutable adjudication has 15 package records / 11 high / 4 low and artifact-bound recommendations; formal structured VEX/operator authorization remains unresolved. No installed-fix, risk-waiver or ordinary new unfixed code finding is inferred. A10 R1 requires current OPEN while this condition remains. **2026-11-18:** owner-accepted dated exception, PR #264 pending merge (see the update section). | open (owner-accepted dated exception, PR #264 pending merge) |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

Review fix: WR-01 (null-prototype live map with own-property de-duplication in `scripts/tavus-pal.mjs`) landed in 51e3c3b and was confirmed by the auditor under T-34-08.

---

## Historical Accepted Risks Log — Not Renewed

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-34-01 | T-34-04 | A tampered joinRoom `chapterDocuments` only produces unmapped fallbacks because the client checks every slug again through `chapterSlug` (`camera-deck.ts:116`) | Plan threat model (aimee-34-01-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |
| AR-34-02 | T-34-07 | The genui request body stays raw on purpose, and the server drops lines that match BANNED before the model (`lib/call-scene-ai.ts:72`) | Plan threat model (aimee-34-02-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |
| AR-34-03 | T-34-09 | `TAVUS_CHAPTER_DOCUMENTS` holds non-secret Tavus document ids, is documented as non-secret (`MEETINGS-SETUP.md:102`) and takes effect without a redeploy (`convex/room.ts:145`) | Plan threat model (aimee-34-03-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |
| AR-34-04 | T-34-10 | Harness stubs send real Daily payload shapes only inside the harness; the README documents the synthesized-events limit (`qa-harness/README.md:300,308-309`), and no product code was changed for QA | Plan threat model (aimee-34-04-PLAN.md), confirmed in code by gsd-security-auditor | 2026-10-13 |

---

## Advisories

Disposition: noted, not blocking. Recorded verbatim from the gsd-security-auditor report.

- `deckCue` caps pages at `MAX_PAGE` only for an unknown slug. That path cannot be reached, because the allowlist check runs first (`camera-deck.ts:95`).
- The live map built by `--check` does not apply the `DOCUMENT_ID` charset rule to live ids. A malformed live id would compare unequal to the parsed expected map and show as drift, so the check fails safe.
- The probe phrases also appear in phase-34 planning docs (CONTEXT, RESEARCH, UI-SPEC, VALIDATION, 04-PLAN) as test specifications. These are not product strings or product docs.

---

## Historical Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 12 | 12 | 0 | gsd-security-auditor (ASVS level 1, block_on high; phase commits 6a8a0d7, da06166, a0000ea, 93b0539 and 51e3c3b; 8 mitigate verified in code, 4 accept logged above as AR-34-01..04; T-34-SC counted once across four plans; review fix WR-01 from 51e3c3b confirmed; three non-blocking advisories) |

---

## Historical Sign-Off — Not Current Approval

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Historical approval only:** verified 2026-10-13. The historical checkboxes above do not assert current `verified` or `threats_open: 0`; current status is draft, open 1, approval pending.

## Final Claim 3 — Current A10 Mitigation Input and Blocking Register

Task `Tphase34-evidence`, correlation `ut-mvvqwxsa-84f89805`. Actual expert input is `local://ut-mvvqwxsa-84f89805-security-phase34-hook-r1.json`, SHA `2a2a0188189acd3bce04804ec0658ce9e2eed7854a4320ea2de4bfb5cfb3605c`, with `...-security-phase34-hook-result-r1.json`: native **IN_REVIEW**, not Sec PASS. The controller enforced/verified the assignment at dispatch; A10 did not claim an independent signature verification or signed verdict, which does not establish an invalid assignment/signing deficit.

The authored four PLAN threat models deduplicate to **12 unique IDs**, not repeated SC rows. Actual configuration is ASVS **1**, block **high**, enforcement enabled. At level 1 the authored-register short circuit requires **zero** blocking OPEN threats; it cannot close while T-34-SC remains open. No secure-phase short circuit, GSD SECURED, fresh audit identity, risk acceptance or native security approval was executed here.

| Existing threat | Current source-supported assessment / proof | Limit and current disposition |
|-----------------|--------------------------------------------|-------------------------------|
| T-34-01 high | Trimmed document_id, own-property lookup, allowlist and page clamp; P1 camera-deck cases and P3 mapped/unmapped/clamp/legacy cues. | Mitigation present; no live Tavus mapping. |
| T-34-02 medium | Null-prototype env parser, charset/first-duplicate/junk handling; P1 camera-deck and Convex join tests. | Mitigation present; no live env read/write. |
| T-34-03 high | Both frame paths allowlist/clamp; track-only share start/stop, cue/pick separation; P1 plus P3 same-session joinCount 1/destroyCount 0. | Mitigation present; real track/cue priority remains CALL-04. |
| T-34-04 low | Client invalid-map fallback is independently source/unit supported. | AR-34-01 historical only, not renewed acceptance. |
| T-34-05 high | React text/em choke point at all three Ming render sites; P1 room-events and four P3 speech cells. | Mitigation present; third/post-call site is source-backed; raw state/GenUI transport/audio not a confidentiality guarantee. |
| T-34-06 high | Kept-text BANNED defense, immutable-line WeakMap cache, stream/invariant/echo cases; P1 room-events 29/P3 speech. | Mitigation present within existing regex, not semantic detection of every price/date or live/screen-reader/held-interruption proof. |
| T-34-07 low | Raw GenUI transport is intentional; `lib/call-scene-ai.ts` removes banned lines at model boundary; supporting suite 16 tests. | AR-34-02 historical only; no claim raw text never leaves browser/storage. |
| T-34-08 low | Null-prototype live map/own properties, map comparison/order/unknown and outbound omission; P1 drift 35/script 2, source WR-01 builder. | Mitigation present; no live provider `--check`; live-ID charset mismatch remains drift as historically advised. |
| T-34-09 low | Non-secret blank map example, KEYS wiring and per-action join read; P1 env-example 3 and established docs. | AR-34-03 historical only; no refreshed production IDs/env/licence approval. |
| T-34-10 low | Harness-only hooks/fixtures and explicit synthesized-event limits; P3 pins f56 production paths. | AR-34-04 historical only; synthetic traffic is not live Daily/Tavus. |
| T-34-11 low | A10 targeted phrase assessment found specific probe strings only in assertions/expected harness records. | Source mitigation supported; exact-phrase assessment is not a general secret/generated-content scanner. |
| T-34-SC high | Narrow original no-install rationale retained. 2026-11-18: owner decision to upgrade where a fix exists and record a dated exception for the rest; record at `docs/security/dependency-exceptions.md` on PR #264 (de1e6b7). | **Owner-accepted dated exception, PR #264 pending merge.** Still counts **1** in `threats_open` until the record is on this branch. |

Current accounting: **seven declared mitigation controls source-supported**, **four historical low acceptance records not renewed**, **one high SC OPEN**. `threats_open: 1` is this GSD blocking-register count, **not** a translation of two AgentSwarm MAJOR findings, a vulnerability-record count or native security verdict. Historical 12/12 closed/zero-open remains historical.

The current immutable security adjudication `local://ut-mvvqwxsa-84f89805-security-adjudication.json`, SHA `c1a639eeb298a49782b59377ccc136d341e9205be94a62c0a509e40c560b2f58`, retains **15 package records / 11 high / 4 low**. Earlier audit appendix 16/12/4 is a prior inventory, not silently rewritten. Artifact-bound VEX recommendations are not recorded formal VEX, installed fixes or authorization.

**Superseded 2026-11-18 (bb70a9a): SEC-OUTBOUND-01 and SEC-OUTBOUND-02 are closed; see the update section at the top.** Earlier text: `SEC-OUTBOUND-01` and `SEC-OUTBOUND-02` remain **formally OPEN** despite current source-remediation support and parent regression proof. They are tracked separately from the original 12-row register; no MAJOR→high severity remap or formal closure is invented. Live claim-header forwarding remains unverified; ambiguity fails closed, two-hour admission is not lifetime exactly-once/cancellation proof.

Current application P1/P2/P3/P4 proof is in VERIFICATION: 196/4027 full suite, 68 local HTTP and fresh 9/4/12/11/72 room proof, with Main's actual 144 images. Those passes do not authorize VEX, close native QA/runtime E-CONTRACT, execute a current Reviewer/PR or approve original CALL-04/DEV/device/provider/owner acceptance. UI is the documented historical VIEW reuse, not a fresh security/UI audit. No new sign-off boxes, provider call, scanner or reserved allocation use; phase 34 remains gaps_found and phase 35 HOLD.

