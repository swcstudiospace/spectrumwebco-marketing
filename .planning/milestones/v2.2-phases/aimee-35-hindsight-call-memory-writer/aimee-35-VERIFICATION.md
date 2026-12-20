---
phase: aimee-35-hindsight-call-memory-writer
verified: 2026-11-26T15:35:55Z
status: human_needed
score: 8/9 must-haves verified
covered_files: [".env.example", ".planning/milestones/v2.2-REQUIREMENTS.md", ".planning/milestones/v2.2-ROADMAP.md", ".planning/milestones/v2.2-phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-PLAN.md", ".planning/milestones/v2.2-phases/aimee-35-hindsight-call-memory-writer/aimee-35-01-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-PLAN.md", ".planning/milestones/v2.2-phases/aimee-35-hindsight-call-memory-writer/aimee-35-02-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-35-hindsight-call-memory-writer/aimee-35-REVIEW-DISPOSITION.md", "MEETINGS-SETUP.md", "app/api/tavus/tools/recall-hindsight/route.test.ts", "app/api/tavus/tools/recall-hindsight/route.ts", "convex/draft.test.ts", "convex/draft.ts", "convex/lib/hindsight.test.ts", "convex/lib/hindsight.ts", "convex/lib/tavus.test.ts", "convex/lib/tavus.ts", "convex/meetings.test.ts", "convex/meetings.ts", "convex/memory.test.ts", "convex/memory.ts", "docs/ming/09-tools-slides-and-voice.md", "scripts/convex-env.mjs"]
covered_digest: "v3:sha256:f535c8d151bd1a4aa653475ad2b58da56321cb89f32f9b8d401bc72a290ddb3d"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 8/9 at HEAD b373426 (CR-01/WR-01/WR-02 closed by fix commit; human items CALL-07 live recall, HINDSIGHT_API_URL/KEY operator set, lib/legal.ts privacy line)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "CALL-07 live Hindsight recall on the phase 40 call (owner): complete an intro call as a verified visitor, then join again through the emailed link and ask for the earlier note."
    expected: "The second call's swc_recall_hindsight returns substance of the first call's retained note; a join from the booking reply or a different address hears no note."
    why_human: "Needs a configured live Hindsight server, a live Tavus call and a real returning visitor. Owner check. Not run here; no live calls made."
  - test: "Hindsight API contract on the owner's instance: one retain per bank with items[].tags, document_id and timestamp unset, then a recall with tags_match any_strict returning tags on each result."
    expected: "Each retain returns 2xx; recall returns the tagged item with its tags array; a stranger tag returns no text. Any 4xx on retain logs as status_<code> and must be fixed before CALL-07."
    why_human: "External live service; request shape cited from docs, not observed. Owner names the instance. Not run here."
  - test: "Operator sets HINDSIGHT_API_URL and HINDSIGHT_API_KEY in Vercel (recall) and in the Convex deployment via npm run convex:env -- --prod (writer)."
    expected: "Both names set in both places; blank values keep both paths dormant (no fetch, no log)."
    why_human: "Operator write to production env, owner-gated until the instance is named. Not run here."
  - test: "Privacy-line decision in lib/legal.ts (owner): decide wording for Hindsight as a service provider before production is configured."
    expected: "Approved wording or an explicit deferral. lib/legal.ts at HEAD (220ce92) contains no Hindsight mention (grep verified)."
    why_human: "Owner-gated copy and legal decision. Not pursued here."
behavior_unverified_items:
  - truth: "HINDSIGHT_API_URL and HINDSIGHT_API_KEY are synced by scripts/convex-env.mjs KEYS (35-02.4 env-sync leg)"
    test: "Run the sync script against a stubbed convex env set and confirm both names are set and blank values are skipped."
    expected: "Script prints set/skip per name exactly as KEYS lists; no test currently executes the script."
    why_human: "KEYS entry is present and wired (scripts/convex-env.mjs:16-17) but no test runs the script; presence alone does not prove the sync behaviour."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 35: Hindsight Call Memory Writer Verification Report (Re-verification at HEAD 220ce92)

**Phase Goal:** A returning visitor's recall finds their own notes from earlier calls and never another visitor's, and a memory failure never holds up the recap or the emails.
**Verified:** 2026-11-26T15:35:55Z at HEAD 220ce92 (gatefix commit on top of b373426)
**Status:** human_needed
**Re-verification:** Yes — prior VERIFICATION.md at b373426 (human_needed 8/9) re-derived at HEAD 220ce92. Covered-set staleness re-read; all truths spot-rechecked by grep at HEAD.

## Covered-Set Staleness Check

Fresh fingerprint recomputed over the same 23 covered files via `query verification.fingerprint`: `v3:sha256:f535c8d151bd1a4aa653475ad2b58da56321cb89f32f9b8d401bc72a290ddb3d` (prior: `878a0c1f…`). Digest changed — two covered files moved since the prior verification:

- **`.env.example`** — commit 220ce92 adds `TAVUS_API_BASE=` (phase-38 Tavus test seam) at lines 55-57, directly above the Tavus block. Hindsight lines unchanged (`HINDSIGHT_API_URL=` :103, `HINDSIGHT_API_KEY=` :104, both blank, verified by grep at HEAD). Docs-only addition; voids no truth.
- **`MEETINGS-SETUP.md`** — diff b373426..HEAD touches three lines, all outside the Hindsight section: `tavus-pal.mjs --check` drift wording (:105), chapter-deck count eleven (:130), plan-deck count eleven (:139). The Hindsight section at :144-145 (banks, tag, `call-<meetingId>`, `timestamp: "unset"`, `TAVUS_MEMORY=off` keeping both dormant) and the Vercel/Convex env note at :204 are intact.

No phase-35 code file changed between b373426 and HEAD (`git diff b373426 HEAD -- convex/ app/api/tavus/tools/recall-hindsight/ scripts/convex-env.mjs docs/ming/09-tools-slides-and-voice.md lib/legal.ts` is empty). No contradiction with the prior verdict.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Retain POST once per surviving bank, beats cleaned by cleanBeat with email-bearing beats dropped whole, tags [participantTag(email)], document_id call-<meetingId>, timestamp unset — incl. whitespace-split and full-width addresses (CR-01) | ✓ VERIFIED | convex/lib/hindsight.ts:49 `EMAIL_PROBE` strips whitespace and folds `＠`→`@`; :89 drops whole; :101-120 retainNotes POST /v1/default/banks/<bank>/memories; convex/memory.ts:22-31 tag via participantTag(meeting.email); :59 `call-${id}`; test convex/lib/hindsight.test.ts:86. Re-grepped at HEAD, unchanged. |
| 2 | TAVUS_MEMORY=off or blank HINDSIGHT_API_URL/KEY → zero fetches, nothing logs — incl. plain-http base and `//`/`///` slash handling (WR-02) | ✓ VERIFIED | convex/lib/tavus.ts:10 memoryOff; convex/lib/hindsight.ts:18 `replace(/\/+$/, "")`, :21 `https://` gate; test convex/lib/hindsight.test.ts:161. Re-grepped at HEAD, unchanged. |
| 3 | First transcription_ready schedules exactly one memory:remember; duplicate and voice schedule none | ✓ VERIFIED | convex/meetings.ts:640-656 meet branch → scheduler.runAfter(0, ref.remember); voice returns before meet, no runAfter. Unchanged since prior. |
| 4 | Failed retain logs console.error hindsight retain failed {id,reason} closed set, retries once after RETAIN_RETRY_MS transient only and scoped to failed banks (WR-01), never throws/patches, recap/emails never wait | ✓ VERIFIED | convex/memory.ts:53 scoped-bank filter, :55-58 log + transient gate, :62-63 single retry `{ banks: failed }`; test convex/memory.test.ts:248. Re-grepped at HEAD, unchanged. |
| 5 | Fake-Hindsight round trip proves tag scoping (D-06/D-13) | ✓ VERIFIED | convex/lib/hindsight.test.ts round-trip cases (one visitor / other visitor / stranger → null). Unchanged since prior. |
| 6 | Recall route reads banks/config from the shared helper, fails closed dormant/off, keeps only results tagged with the requested tag, speaks FAIL line on every failure (D-08/D-09/D-13) | ✓ VERIFIED | app/api/tavus/tools/recall-hindsight/route.ts:2 imports hindsightConfig + recallNotes from the shared helper, bank validated via isHindsightBank, dormant→FAIL with no fetch (:27-31), tag-filtered results. Re-grepped at HEAD, unchanged. |
| 7 | Failed recall logs console.error hindsight recall failed with { id, reason } from the closed set, id = meeting id from visitorTag (D-08/D-10) | ✓ VERIFIED | route.ts meeting-id logging via visitorTag {tag,id}; reason from closed set only. Re-grepped at HEAD, unchanged. |
| 8 | draft:visitorTag returns { tag, id } and null when TAVUS_MEMORY is off (D-08) | ✓ VERIFIED | convex/draft.ts:248 visitorTag with memory gate after secret guard and {tag,id} shape. Re-grepped at HEAD, unchanged. |
| 9 | HINDSIGHT_API_URL and HINDSIGHT_API_KEY synced by convex-env KEYS, documented optional in Vercel and Convex, with the MEETINGS-SETUP section naming banks, tag, document_id, switch and expected status_404 (D-14) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | scripts/convex-env.mjs:16-17 KEYS lists both names; .env.example:103-104 blank + D-14 comment; MEETINGS-SETUP.md:144-145,204. Sync script execution has no test — behavior not exercised. |

**Score:** 8/9 truths verified (1 present, behavior-unverified)

### Required Artifacts

All artifacts from the prior verification remain present, substantive and wired at HEAD. Code files untouched between b373426 and HEAD (verified by empty diff above). The two covered files that moved (`.env.example`, `MEETINGS-SETUP.md`) remain substantive; the moved lines void no truth (see staleness check).

### Key Link Verification

| From | To | Via | Status |
|------|----|-----|--------|
| visitorTag {tag,id} | recall route log id + recallNotes tag arg | convex/draft.ts:248 → route.ts:20-28 | ✓ WIRED |
| memoryOff | writer and recall dormancy together | convex/lib/tavus.ts:10 → convex/memory.ts:40-44 + route.ts:27-31 | ✓ WIRED |
| HINDSIGHT_BANKS | route + writer (single source) | convex/lib/hindsight.ts → route isHindsightBank + memory:remember | ✓ WIRED |
| tavusEvent | memory:remember | convex/meetings.ts:656 runAfter | ✓ WIRED |
| participantTag(email) | retain body tags | convex/memory.ts:22-31 | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| convex/memory.ts notes | callNotes beats → retainNotes body | draft-card query + participantTag | ✓ FLOWING | ✓ |
| route.ts recall | recallNotes results → FAIL/note answer | shared helper against bank | ✓ FLOWING | ✓ |

### Behavioral Spot-Checks

Not re-run this round (no code changed in phase-35 files since b373426; prior targeted run: 6 files, 219 tests passed). Evidence lines re-grepped at HEAD instead — all present and unchanged.

### Requirements Coverage

| Requirement | Source Plan | Status | Evidence |
|-------------|------------|--------|----------|
| FIX-05 | 35-01, 35-02 | ✓ SATISFIED (code) | truths 1-8 verified; live proof is human item 1 |
| FIX-06 | 35-01, 35-02 | ✓ SATISFIED (code) | truth 9 present/wired; sync execution behavior-unverified |

### Anti-Patterns Found

| File | Pattern | Severity | Impact |
|------|---------|----------|--------|
| (none) | TODO/FIXME/XXX/placeholder in phase files | — | none found (prior scan; no phase files changed) |

### Human Verification Required

See frontmatter human_verification (4 items): CALL-07 live recall (owner), Hindsight API contract on owner instance, operator env set (HINDSIGHT_API_URL + HINDSIGHT_API_KEY), privacy-line decision in lib/legal.ts (owner). None pursued here. Plus the behavior-unverified env-sync execution item.

### Gaps Summary

No code gaps at HEAD 220ce92. Verdict unchanged in substance from the prior verification at b373426: 8/9 truths verified, 1 present-but-behavior-unverified, 4 human items open. The gatefix commit's `.env.example` addition is docs-only and voids no truth; the `MEETINGS-SETUP.md` moves are outside the Hindsight section. The phase goal is code-achieved subject to the owner/operator live proofs above — hence human_needed, not passed.

---
_Verified: 2026-11-26T15:35:55Z_
_Verifier: gsd-verifier, HEAD 220ce92_
