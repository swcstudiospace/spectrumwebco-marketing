---
phase: "34"
slug: "in-room-presentation-cues-and-speech-guard"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-13"
---

# Phase 34 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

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

## Threat Register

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
| T-34-SC | Tampering (supply chain) | npm installs | high | mitigate | No phase-34 commit (6a8a0d7, da06166, a0000ea, 93b0539, 51e3c3b) touches `package.json` or the lockfile; `git log 6a8a0d7^..HEAD -- package.json package-lock.json` lists only 1b7e428, a phase-37 commit adding the `preflight` script and no dependency; the only new non-local import is `Fragment` from the existing `react` package (registered in all four plans, counted once) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

Review fix: WR-01 (null-prototype live map with own-property de-duplication in `scripts/tavus-pal.mjs`) landed in 51e3c3b and was confirmed by the auditor under T-34-08.

---

## Accepted Risks Log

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

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 12 | 12 | 0 | gsd-security-auditor (ASVS level 1, block_on high; phase commits 6a8a0d7, da06166, a0000ea, 93b0539 and 51e3c3b; 8 mitigate verified in code, 4 accept logged above as AR-34-01..04; T-34-SC counted once across four plans; review fix WR-01 from 51e3c3b confirmed; three non-blocking advisories) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-13
