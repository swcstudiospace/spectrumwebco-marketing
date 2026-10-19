---
phase: 06-mid-call-tools-and-draft-card
verified: 2026-10-08T18:35:00Z
status: human_needed
score: 6/6 must-haves verified
covered_files:
  - .planning/phases/06-mid-call-tools-and-draft-card/06-01-PLAN.md
  - .planning/phases/06-mid-call-tools-and-draft-card/06-01-SUMMARY.md
  - MEETINGS-SETUP.md
  - app/api/meetings/notify/route.ts
  - app/api/meetings/route.ts
  - app/api/tavus/tools/build-plan/route.ts
  - app/api/tavus/tools/capture-beat/route.ts
  - app/api/tavus/tools/compare-shapes/route.ts
  - app/api/tavus/tools/note-split/route.ts
  - app/api/tavus/tools/pace/route.ts
  - app/api/tavus/tools/readback/route.ts
  - app/api/tavus/tools/voice-followup/route.ts
  - app/meetings/[token]/page.tsx
  - app/robots.ts
  - components/draft/RefreshDraft.tsx
  - convex/draft.ts
  - convex/lib/draft.ts
  - convex/meetings.ts
  - convex/schema.ts
  - docs/aimee/08-speech-and-edge-cases.md
  - docs/aimee/09-tools-slides-and-voice.md
  - emails/MeetingConfirmed.tsx
  - lib/tavus-tool-body.test.ts
  - lib/tavus-tool-body.ts
  - scripts/tavus-pal.mjs
covered_digest: "v3:sha256:fa1ae9195c55e6bef5f9040e4ec56efaa75be83a992f3a2b07cc910244c280b0"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Run node scripts/tavus-pal.mjs with TAVUS_API_KEY, TAVUS_PAL_ID and SITE_SERVER_SECRET and confirm the seven tools attach to the PAL"
    expected: "Script prints tool ids including 'Meeting tools: ...' and the PAL shows swc_lookup_build_plan plus the six swc_* mid-call tools"
    why_human: "No live Tavus credentials exist here; dry-run only proves registration code paths, not a PAL field on Tavus"
  - test: "Book a meeting and open /meetings/<cardToken> from the confirmation email"
    expected: "Card renders only stored beats, labelled 'This is a draft, not agreed scope. Ove confirms it in writing.'"
    why_human: "Requires a live booking/Convex round-trip; code path verified statically only"
audit_acknowledged:
  milestone: v2.0
  at: 2026-10-13
  status: human_needed
---

# Phase 6: Mid-call Tools and Draft Card Verification Report

**Phase Goal:** Aimee has seven allowlisted mid-call tools backed by Next.js routes and Convex, and every meeting has a token-addressed draft card the visitor can open; nothing she stores carries a price, date, effort or team size.
**Verified:** 2026-10-08T18:35:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Seven POST tool routes exist, require the Tavus query key, non-build-plan outcomes return `say`, build-plan returns plan JSON or 404 | ✓ VERIFIED | `lib/tavus-tool-body.ts:31-33` `authorised` = `sameKey(key, siteKey("tavus")) \|\| sameKey(key, legacyTavusKey())`; build-plan has identical local check (`build-plan/route.ts:7-10`) and returns `{ error: "unknown_plan" }, 404`. All six other routes gate with `unauthorised()` → 401 before any Convex call and every return path uses `speak({ say: ... })` (compare-shapes 6 paths, capture-beat 5, readback 3, pace 4, note-split 5, voice-followup 5 incl. `voiceReady`/`voiceDuplicate`/`voiceFailed`). Voice-followup returns no `url` field (`voice-followup/route.ts:21`). |
| 2 | convex/draft.ts stores beats/shape/splits; cleanBeat rejects price/rate/cost/week/date/team-size; publicCard exposes only PUBLIC_KEYS + voiceUrl | ✓ VERIFIED | `convex/lib/draft.ts:14-15` BANNED regex covers `$`, `price`, `rate`, `cost`, `week`, ISO date, `team of`, `N people/engineers/weeks/days`; `cleanBeat` returns `{ ok:false, reason:"blocked" }`. `convex/draft.ts:31-42` PUBLIC_KEYS (goal, constraints, candidateArchitecture, firstSlice, openQuestion, planId, shapeChoice, askNext, splitA, splitB) + `if (meeting.voiceUrl) card.voiceUrl`. Team-size rejection tested (`convex/draft.test.ts:68-70`); price/week rejection tested (`convex/lib/draft.test.ts:7-8`). |
| 3 | /meetings/[token] renders only stored beats, labelled draft not quote; cardToken created at booking, returned by book | ✓ VERIFIED | `convex/meetings.ts:112` `newToken()` 32-hex; `:201` back-fill on duplicate, `:230` `cardToken: newToken()` on create, `:435` `cardToken: final?.cardToken ?? ""` in book. `app/api/meetings/route.ts:95` builds `cardUrl` from `cardPath(cardToken)` with 32-hex guard; notify route + MeetingConfirmed email link "Open draft notes" with not-a-quote wording. Card page renders `draft:publicCard` result only, line 69: "This is a draft, not agreed scope. Ove confirms it in writing." `app/robots.ts:6` disallows `/meetings/`; page sets `noindex`. |
| 4 | PAL script registers lookup + six mid-call tools with static_filler and upserts by name | ✓ VERIFIED | `scripts/tavus-pal.mjs:427,470` `static_filler: "Let me look into that for you."`; `swc_lookup_build_plan` (lookupTool, `:420`), six `swc_*` via `midCallTool()` (`:488`, `:537` incl. `swc_prepare_voice_followup`), delivery `url: ${siteUrl}/api/tavus/tools/${path}` with query-key auth (`:476-479`); `upsertTool` GETs `name_or_uuid` then PATCH/POST (`:632-637`); loop `:820` upserts all meetingTools; orchestrator dry-runs exit 0 (meet ~4,575 tokens listing five plan ids; outbound ~4,638 tokens, eight swc_* tools). Live attach is a human item (no TAVUS_API_KEY here). |
| 5 | Docs 08/09 document holding lines, each tool, draft card, skills-off; MEETINGS-SETUP describes them | ✓ VERIFIED | `08:3` `## The holding line` with both holding lines (`:7,9`); `09:63` `## Skills that stay off` (memory, internet_search, magic_canvas); per-tool sections (`:9` lookup, `:17` shapes, `:21` beats/readback + card, `:31` pace, `:35` split, voice-followup section); `MEETINGS-SETUP.md:125` Build-plan tool, `:129` "Draft card and mid-call tools", `:142` Voice follow-up. |
| 6 | Vitest covers every tool route, tavus-tool-body helpers, convex/lib/draft helpers | ✓ VERIFIED | Ran `npx vitest run app/api/tavus/tools convex/lib/draft.test.ts lib/tavus-tool-body.test.ts`: **9 files, 23 tests, all passed**. Every route dir has `route.test.ts`; build-plan covers auth/404/happy; capture-beat covers 401/blocked/legacy key; compare-shapes, note-split, pace, readback, voice-followup each covered. Orchestrator full suite: 178 tests passed; `npm run lint` clean. |

**Score:** 6/6 truths verified (0 present-but-behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/tavus-tool-body.ts` | readToolBody, authorised, speak, loadTool | ✓ VERIFIED | All exports present; `authorised` uses sameKey(siteKey)+legacy |
| `app/api/tavus/tools/*/route.ts` (×7) | POST, 401 gate, say/plan JSON | ✓ VERIFIED | All seven exist, substantive, gated; six say-bearing, build-plan JSON/404 |
| `convex/draft.ts` | captureBeat, readCard, chooseShape, noteSplit, meetingForVoice, publicCard | ✓ VERIFIED | Secret-guarded, by_conversation lookup, PUBLIC_KEYS whitelist |
| `convex/lib/draft.ts` | BANNED, cleanBeat, SAY, readbackSay, paceLine, fillFromDraft, cardPath | ✓ VERIFIED | Regex + helpers + tests all present |
| `convex/schema.ts` | cardToken, draft, by_card index | ✓ VERIFIED | `:50-52,85` — voiceUrl, cardToken, draft, `.index("by_card", ["cardToken"])` |
| `convex/meetings.ts` | cardToken mint + book return | ✓ VERIFIED | newToken, back-fill, book return |
| `app/meetings/[token]/page.tsx` | Stored-beats-only draft card | ✓ VERIFIED | publicCard call, draft wording, noindex, 8 s RefreshDraft |
| `scripts/tavus-pal.mjs` | 7 tools, upsert by name | ✓ VERIFIED | lookupTool + midCallTool + upsert loop + PAL attach |
| `docs/aimee/08`, `09`, `MEETINGS-SETUP.md` | Holding lines, tools, card, skills-off | ✓ VERIFIED | All sections present (see Truth 5) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `tools/*/route.ts` | `lib/tavus-tool-body.ts` | authorised/readToolBody/speak/loadTool | ✓ WIRED | All routes import from `@/lib/tavus-tool-body`; build-plan uses local copy of same expression |
| capture-beat | `draft:captureBeat` → cleanBeat | loadTool mutation | ✓ WIRED | Reasons missing/empty/blocked/beat mapped to SAY |
| readback/pace | `draft:readCard` → readbackSay/paceLine | loadTool query | ✓ WIRED | Both call readCard then format |
| compare-shapes/note-split | `draft:chooseShape`/`draft:noteSplit` | loadTool mutation | ✓ WIRED | Choice a/b stored; both positions stored |
| voice-followup | `draft:meetingForVoice` → voice:startVoice | loadTool action | ✓ WIRED | Returns say only, no URL |
| build-plan | `lib/aimee-plans.ts` lookupPlan | direct import | ✓ WIRED | 404 unknown_plan on miss |
| card page | `draft:publicCard` → PUBLIC_KEYS+voiceUrl | convexCall query + by_card index | ✓ WIRED | Token-shape validated both sides |
| book → email | cardToken → cardUrl → MeetingConfirmed | cardPath | ✓ WIRED | route.ts:95, notify:27, email link |
| tavusEvent | fillFromDraft(recap, draft) | convex/lib/draft.ts | ✓ VERIFIED (import present) | Merge fills gaps, never overwrites |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| capture-beat route | `loaded.value.text` | `draft:captureBeat` mutation → meeting.draft | ✓ FLOWING | Returns stored beat text |
| readback/pace routes | `loaded.value.draft` | `draft:readCard` query → meeting row | ✓ FLOWING | readbackSay/paceLine format stored rows |
| card page | `card` | `draft:publicCard` query → PUBLIC_KEYS projection | ✓ FLOWING | Renders only stored rows |
| voice-followup | room link | `voice:startVoice` → card.voiceUrl | ✓ WIRED | URL reaches visitor via card, not tool response (by design) |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Tool routes + helper tests | `npx vitest run app/api/tavus/tools convex/lib/draft.test.ts lib/tavus-tool-body.test.ts` | 9 files, 23 tests passed | ✓ PASS |
| Full suite (orchestrator) | `npm test` | 178 tests passed | ✓ PASS (cited, not re-run) |
| PAL dry-runs (orchestrator) | `node scripts/tavus-pal.mjs --dry-run [--outbound] --skip-documents` | exit 0 both profiles | ✓ PASS (cited, not re-run) |

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| TOOL-01..07 | Seven mid-call tools | ✓ SATISFIED | Seven routes + seven PAL tool definitions + tests |
| CARD-01 | Draft card storage guard | ✓ SATISFIED | BANNED/cleanBeat + PUBLIC_KEYS + tests |
| CARD-02 | Token-addressed draft card | ✓ SATISFIED | cardToken mint/book/email/page chain |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | None found | — | No TODO/FIXME/stub returns/empty handlers in phase files; build-plan's local `authorised` duplicates the lib helper but is the identical expression (noted, not a gap) |

### Human Verification Required

### 1. Live PAL tool attachment

**Test:** Run `node scripts/tavus-pal.mjs` with `TAVUS_API_KEY`, `TAVUS_PAL_ID`, `SITE_SERVER_SECRET` and confirm the seven tools attach
**Expected:** Script prints tool ids including "Meeting tools: ..." and the PAL shows swc_lookup_build_plan plus the six swc_* tools
**Why human:** No live Tavus credentials exist here; dry-run proves code paths only

### 2. Live draft card open

**Test:** Book a meeting and open /meetings/`<cardToken>` from the confirmation email
**Expected:** Card renders only stored beats, labelled "This is a draft, not agreed scope. Ove confirms it in writing."
**Why human:** Requires a live booking/Convex round-trip

### Gaps Summary

No code gaps. All six success criteria verified against the codebase with tests green. Two live-state items (PAL attachment, end-to-end card open) need human confirmation with credentials.

---
_Verified: 2026-10-08T18:35:00Z_
_Verifier: Claude (gsd-verifier, VerifyPhase6)_
