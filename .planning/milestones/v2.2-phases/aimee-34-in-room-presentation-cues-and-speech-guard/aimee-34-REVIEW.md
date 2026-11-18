---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
reviewed: 2026-10-13T06:00:00Z
depth: deep
files_reviewed: 22
files_reviewed_list:
  - components/draft/MingRoom.tsx
  - components/draft/OrbitPanels.tsx
  - convex/lib/room.ts
  - convex/meetings.test.ts
  - convex/room.ts
  - lib/camera-deck.test.ts
  - lib/camera-deck.ts
  - lib/room-events.test.ts
  - lib/room-events.ts
  - lib/room-session.test.ts
  - lib/room-session.ts
  - .env.example
  - MEETINGS-SETUP.md
  - lib/tavus-drift.test.ts
  - lib/tavus-drift.ts
  - scripts/convex-env.mjs
  - scripts/tavus-pal.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
findings:
  critical: 0
  warning: 2
  info: 2
  total: 4
status: issues_found
review_scope: historical_2026_10_13
current_review_status: pending_authorized_reviewer
refresh_task: Tphase34-evidence
refresh_correlation: ut-mvvqwxsa-84f89805
---

# Phase 34: Code Review Report

**Reviewed:** 2026-10-13
**Depth:** deep
**Files Reviewed:** 22 (phase diffs `6a8a0d7^..6a8a0d7`, `da06166^..da06166`, `a0000ea^..a0000ea`, plus the uncommitted plan-04 harness diff under `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`; the three `aimee-34-*-SUMMARY.md` planning files in the commits are excluded as non-source)
**Status:** issues_found (0 CRITICAL, 2 WARNING, 2 INFO)

**Scope:** FIX-02 stage cutover, FIX-03 `document_id` cues, FIX-04 speech guard, `TAVUS_CHAPTER_DOCUMENTS` provisioning, and the plan-04 QA harness — read in full with cross-module tracing (`parseChapterDocuments` → `joinRoom` → `BrowserRoom` → `deckCue` → `cueStage`/`shareEnded` → frame `src`; `applyRoomMessage` → `TranscriptLine` identity → `speechCache` → `SpeechText` × 3; `formatChapterDocuments` → script print → `--check` row → docs). Cross-referenced but out of count: `lib/call-scene.ts`, `app/api/meetings/genui/route.ts`, `convex/lib/draft.ts` (`BANNED`), `app/ming/presentations/[slug]/`.

## Summary

Reviewed against the six assignment dimensions. Verified clean (no findings) in five:

**FIX-02, stage.** `applyDeckCue` is gone with zero remnants — grepped `applyDeckCue|DeckDecision|slugFromArgs|slugFromUrl` across `lib components convex scripts app`: no hits (the only `canvas_show_page`/`canvas_stop` strings left are the intentional legacy-ignored test and harness cell proving those names are no-ops). The `screenVideo` track is the sole share signal; the two-slot `StageDeck` (`cue ?? pick`) keeps the cue apart from the visitor pick; `pickChapter` clears the cue, `cueStage` never touches the pick, `hideStage` clears both, `shareEnded` clears only the cue. `sharedSlideLabel` appends the title only when `cue?.mapped === true`. No stage Hide chapter renders while sharing — both the regular frame (`frameShown`, `:1225`) and the compact floating button (`compactFrameShown`, `:1226`) require `!sharing`, and the Chapters-panel Hide button that remains during a share is spec-compliant (UI-SPEC: "the Chapters sheet holds the only one"). Focus rescue on share start and the layout-effect cue clear on share end match the spec rows; the `[chapter, deck]` / `[deck]` memo deps are redundant-but-harmless (identity-preserving no-op returns mean no extra effect fires beyond real transitions, and every early-return guard was traced). The cue path never sets `manualRef`/`frameFocusPending` and never calls `setOpenTab`, so a cue clearing back to a pick correctly does not report.

**FIX-03, document_id cues.** `parseChapterDocuments` trims, splits on commas then the first `=`, allowlists slugs against a null-prototype set, validates ids against `/^[A-Za-z0-9_-]{1,64}$/`, first-occurrence-wins on both axes, builds on `Object.create(null)`, and never throws (junk inputs return `{}`; pinned by test). All three `joinRoom` ok paths (rejoin, adopted, new) spread `chapterDocuments` only when the map is non-empty, so the six pre-existing exact assertions stay exact (`beforeEach` deletes the env var). `deckCue` resolves only through an own-property map lookup re-validated by `chapterSlug`, ignores the tool name and all slug/URL/name arguments, falls through shown → notes plan → `undefined`, and clamps the page (`page`, then `page_number`) to the resolved chapter's own PDF. No untrusted value can reach a frame: both iframes build `src` solely from the allowlisted `chapter.slug` plus the clamped integer page (`MingRoom.tsx:1476,1486`), and the PDF route rejects traversal (tested). `CHAPTER_SLUGS` and the script's `CHAPTERS` are both `["how-we-build", ...PLAN_IDS]` — same source, can't drift.

**FIX-04, speech guard — cache staleness checked carefully, clean.** `applyRoomMessage` never mutates a `TranscriptLine` in place: streaming growth (`next[at] = { ...current, ... }`), utterance close, and appends all allocate fresh objects, and `cap()` preserves retained identities (verified `lib/room-events.ts:168-203`; zero `.text =` writes anywhere in `components`/`lib`). A growing line therefore always presents a new `WeakMap` identity, so the per-line cache cannot serve stale parts and a banned sentence appended mid-stream recomputes — the unit test "flips a growing streaming line to held exactly when the banned word arrives" proves the transition. Sentence splitting (`/[.!?]+(?=\s|$)/`, lookahead-only, per-call regex) is fail-safe in both directions: over-splits (abbreviations) test each fragment, under-splits are impossible for `BANNED` content since no alternative contains sentence punctuation, and the kept-join straddle hold covers the widening-guard invariant. `BANNED` carries only the `i` flag, so `.test` has no `lastIndex` state. Adjacent holds merge, visitor lines pass verbatim, all three render sites (Transcript, TranscriptPanel, caption) go through the single `SpeechText` choke point as text nodes plus `<em>` — no `dangerouslySetInnerHTML`/`innerHTML` anywhere. Other Ming-word surfaces: the generative overlay, board, and "What we heard" slide all render `sceneStrings` gated by `sceneIsSafe` (model refinements fall back to the deterministic scene and cache only if safe); the live question copy is static; caption labels/suffixes are static. The one unguarded flow is the outbound genui request body (IN-01).

**Provisioning.** Dry-run prints `TAVUS_CHAPTER_DOCUMENTS=<map>` plus the `Next:` convex-env line on the meet profile only, when pairs exist. `--check` compares as a map (`sameChapterMap`, order-insensitive) and is silent for the voice profile (expectation omitted, live `null` → row skipped). `scripts/convex-env.mjs` and `.env.example` (blank) agree with the scanned literal forms (`process.env.NAME` in `convex/room.ts`, `env("NAME")` in the script — both match the `env-example` scan). MEETINGS-SETUP rows match the code (create print → set → check → cutover, Sydney deployment target, not-set-yet status row).

**Tests.** Behavioural throughout: pure-function assertions, convex-test action round trips, stub-hook browser proofs with real Daily payload shapes (`conversation.tool_call` with JSON-string args, `conversation.utterance` per inference id). Exact-equality appears only on locked contract strings (slide labels, placeholder, iframe `src`), which the UI-SPEC requires. No source-text scans (the named `tavus-pal-script.test.ts` script-scan guards belong to another phase and were not touched by these commits).

The 4 findings below are 2 WARNING and 2 INFO — no ship-blocking defect was found.

## Warnings

### WR-01: `--check` builds its live chapter map on a plain `{}` while the room parser uses null-prototype

**File:** `scripts/tavus-pal.mjs:1334-1344`
**Issue:** `checkDrift` accumulates `chapterMap = {}` and writes `chapterMap[id] = name`. For the (Tavus-generated, so practically impossible) id `__proto__`, the assignment hits the prototype setter instead of creating an own property: the entry vanishes from `Object.entries`/`Object.keys`, so `showChapterMap` renders without it and `sameChapterMap` ignores it — `--check` could report `ok` against a live map it never actually compared. The room-side parser (`convex/lib/room.ts`) does this correctly on `Object.create(null)` with a `hasOwnProperty` read; the drift side claims parity ("the live map comes from the ready tagged chapter documents only") but is one prototype away from it. `constructor` as an id is harmless (own property, enumerated); only `__proto__` is special.
**Fix:** Build the live map the way the parser does:
```js
const chapterMap = Object.create(null);
```

### WR-02: Untracked harness artifacts (`dist/`, `results/`, `shell.html`) sit in the working tree and break lint

**File:** `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/dist/`, `results/`, `shell.html` (untracked, `git status`)
**Issue:** The phase CONTEXT and MEETINGS-SETUP both require these generated files deleted before lint ("they break lint"). They exist right now — presumably from the plan-04 proof runs that produced the cue/speech counts. Any `npm run lint` / preflight gate run from this tree will trip on them. This is hygiene, not a code defect, but it blocks the gates the orchestrator owns.
**Fix:** `rm -rf .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/dist .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/results .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/shell.html` before lint (do not commit them).

## Info

### IN-01: Raw Ming transcript (including banned words) leaves the page in the genui POST body; only the gated response renders

**File:** `components/draft/MingRoom.tsx:1088`, `app/api/meetings/genui/route.ts:145-160`
**Issue:** Every 900 ms the client POSTs the last 8 final lines as `{ who, text }` with Ming's words unguarded — banned sentences included. Nothing on the page renders this body (it is model context, not display), and everything that does render from the response is gated: `sceneIsSafe(refined) ? refined : scene` with cache-only-if-safe, and the deterministic fallback is itself `cleanBeat`/`BANNED`-gated at build. So the display invariant holds; the unguarded flow is transport to the model, by design (the model needs the real transcript to order the scene). Outside FIX-04's transcript-and-captions scope, reported per the assignment.
**Fix (optional):** None required. If a future policy wants the model blind to banned words too, strip `ming` lines failing a `BANNED` pre-check from `finals` before fetch — but that changes scene quality, so treat as a product decision, not a fix.

### IN-02: Working tree holds out-of-scope uncommitted work that was not reviewed

**Files:** `MEETINGS-SETUP.md`, `lib/tavus-pal-script.test.ts`, `package.json`, `lib/preflight.ts`, `scripts/preflight.mjs` (uncommitted/modified or untracked; preflight gate, next phase)
**Issue:** Beyond the plan-04 harness diff, the tree contains an in-progress preflight gate (including a `tavus-pal-script.test.ts` edit that tightens the prompt budget from `<= 5000` to `< 5000` via new `./preflight` helpers). None of it interacts with phase-34 code paths (no prompt, cue, stage, or guard overlap), and it was excluded from this review's file scope — flagging only so no consumer mistakes the tree state for the reviewed commits.
**Fix:** No action for phase 34. Review the preflight work under its own phase.

---

_Reviewed: 2026-10-13_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
_Scope: phase-34 diffs `6a8a0d7`, `da06166`, `a0000ea` (each `<c>^..<c>`, inter-phase commits excluded) plus the uncommitted plan-04 harness diff_

## Current Audit Disposition and Gap-Closure Review Addendum

Task `Tphase34-evidence`; correlation `ut-mvvqwxsa-84f89805`. This is provenance/disposition bookkeeping, **not a fresh code-review verdict**. Historical findings above retain their original scope/date. The existing CONTEXT addendum and plan-04 acceptance addendum now bind the nine authorized current audit identities to real cross-phase surfaces and ready/held exact cohorts before further source dispatch. REQUIREMENTS contains the preservation anchors; none are fabricated new requirement IDs or nine original phase-34 FIX requirements.

### Full historical-ledger reconciliation

The parent independently loaded the four complete artifacts and reconciled 89 unique `(lens,id)` rows against 89 input rows: missing 0, extra 0, duplicate 0. This writer preserves that as parent-reported reconciliation, not runtime verification:

| Disposition | Rows | Meaning |
|-------------|------|---------|
| Already shipped | 4 | Existing implementation/coverage recorded; no duplicate fix task |
| Concrete in-milestone defect | 9 | Authorized repair findings, not all implemented or verified |
| Duplicate/refuted | 26 | Historical proof duplicates another finding or is not supported by current evidence; not universal runtime certification |
| Optional unrelated refactor | 49 | Deferred; no competing roadmap or new milestone |
| External provider blocker | 1 | Query-key migration remains provider-blocked; no unsupported local replacement or live provider action |

Artifacts of record:

- `local://ut-mvvqwxsa-84f89805-audit-security-reliability.json`: 22 rows; lens1/F2/F3/F6/F7 and lens2/EH-1/EH-2/EH-3 are the seven concrete rows.
- `local://ut-mvvqwxsa-84f89805-audit-contracts-env.json`: 21 rows; lens3/T1 and lens4/E5 are concrete. Its separate current npm appendix records 16 vulnerable package records (12 high, 4 low), comprising propagated severities and 10 advisory objects, not 16 independent advisories or added historical rows. Supported remediation/security review remains open; do not dismiss it because historical dependency-removal suggestions were refuted.
- `local://ut-mvvqwxsa-84f89805-audit-tests-seo.json`: 24 rows, no newly established mandatory defect; preserve already-shipped newsletter authorization/delivery behavior rather than repeat lens6/T1.
- `local://ut-mvvqwxsa-84f89805-audit-ux-maintainability.json`: 22 rows, no newly established mandatory defect; read-only disposition is not rendered accessibility/device certification.

### Current dispatch/review boundary

EH-1 (`components/MotionRuntime.tsx`, `e2e/motion-recovery.spec.ts`), EH-3 (`components/booking/BookingFlow.tsx`, `e2e/booking-conflict.spec.ts`) and E5 (`.env.example`, `README.md`) now have exact ready provenance and observable acceptance in the existing CONTEXT/plan-04 addenda. F2 (`lib/auth/core/rate-limit.ts`, `lib/auth/core/rate-limit.test.ts`) and lens3/T1 (`app/api/meetings/notify/route.ts`, `app/api/meetings/notify/route.test.ts`) are parent-reported isolated implementations; they still need integrated verification.

A03's complete `local://ut-mvvqwxsa-84f89805-boundary-contract.json` revision 1 now supersedes the earlier HTTP mapping hold: CONTEXT names exact C00..C11 source/test paths and dependencies; plan-04 records observable acceptance. C00 has one helper owner, route cohorts follow, and C10/C11 are two serial portions of ONE EH-2 owner with no intermediate deployment. Parent reports the C09 KB test handback integrated and no current writer. Preserve canonical public URLs separately from unchanged `origin(request)` local/allowlisted-preview PKCE and all protocol-specific status/signature ordering. EH-2 uses durable non-expiring pending/fenced settlement across the old deadline; proposed 202/internal-mutation design and A10 co-review remain pending review responsibilities, not a gate approval from this mapping.

Primary implementation and eleven exact repair verification tasks remain open according to the parent. The baseline `46c2519` types/preflight/browser results belong in VERIFICATION; they are not post-repair motion/booking UI proof or a signed review approval. Active Nyquist/security/code/UI lifecycle dispositions, genuine integration PR review/quality gate accounting and the final covered-input fingerprint remain pending. Phase 35 refresh stays held, as do CALL-04, DEV/live and owner acceptance. No live conversation, provisioning, message or room allocation was used here.


### Additional metadata disposition — outside the audit counts

Parent task `Tmeta31-og` separately accepts a `/docs`-specific social-image gap; do not add it to the original 89 rows or nine repair identities. Source inspection finds existing Documentation copy/metadata (`app/docs/page.tsx:11-14`), an image-free shared page metadata builder (`lib/seo.ts:77-104`) and a generic root card (`app/opengraph-image.tsx:1-10`), but no docs-local image route in the current directory listing. Root fallback therefore exists; the accepted improvement is section specificity, not absence of any OG image. Exact ready source scope and Main's observable acceptance are appended to CONTEXT/plan-04. Only new `app/docs/opengraph-image.tsx` may be edited by that future owner; preserve absolute home/article title contracts and existing helper/copy. No runtime pass or public release is recorded here.


### Superseding F3 coverage correction — revision 2 pending

A01 rejects the revision-1 representative pace-only restriction as narrower than original F3's all-Tavus-tools authorization. Parent source search found twelve tool routes parsing `request.json()` before passing unknown to `readToolBody`; a downstream parser-only change does not bound those readers. GenUI and Tavus webhook require explicit additional cohorts and long-call transcript budgets. Therefore revision-1 C00..C11 is not a complete F3 reader inventory or completion claim. C00 byte/http four and C10 backend four remain separately ready, but shared tool reader/all twelve migrations plus GenUI/webhook dispatch is held for A03 revision 2 exact scopes/statuses/budgets. No tool/source runtime result, F3 closure or current phase pass is inferred. The prior handover/draft predates this correction and is not the final accepted result.

### Later parent KB evidence

Parent reports actual focused KB repair checks: 279-page build without overtrace warnings; NFT KB/presentation counts 167/165 versus 1001/999, all 49 corpus paths present and no `.env`/`.planning`/`.swarm`; actual served 37 Markdown files with README 404; outside-cwd isolated script probe exit 0; 113 selected tests and TypeScript exit 0. Record as later focused parent evidence, not a new review verdict or final UI/HTTP union proof. Baseline warning history remains authentic; no full-union pass or source fingerprint is inferred.

### Exhaustive revision-2 provenance now recorded — F3 still open

Read A03 successor's `local://ut-mvvqwxsa-84f89805-boundary-contract-v2.json` revision 2 and recorded the full canonical C00..C19 exact-path/dependency table in CONTEXT and observable acceptance in plan-04. C06 is now the three-path tool helper/helper-test/shared-auth-matrix cohort, followed by all twelve routes in six four-path pairs C12..C17; C18 GenUI route/test and C19 webhook route/test are explicit. Revision-1 pace-only scope is retired, not completed. C00/C10 accepted core is unchanged; C09 latest KB handback remains parent-reported satisfied; C10/C11 remain one serial owner/no intermediate deployment.

The design covers 23 affected readers and six source-backed existing-cap exclusions. Preserve native JSON regardless of headers for tool/GenUI/webhook/outbound, source-specific malformed outcomes and auth/signature ordering; use 32 KiB tools, 256 KiB GenUI actual eight-line payload and separate 1 MiB webhook long-call fixture, not a tiny generic cap. Blueprint/read-only source coverage is not runtime proof or a security verdict. Full F3 stays open until all affected consumers land and Main verifies the full union; final hooks, review, fingerprint, phase-35 and external acceptance holds remain.

### C11 scope correction before dispatch

Parent corrects C11 from three to four assigned paths: outbound route, its route test, `MEETINGS-SETUP.md` and `convex/voice.ts`. The backend path is necessary for final obsolete `markDialed` export removal after sole-caller migration. C10/C11 intentionally overlap that path only **serially with the same EH-2 owner**, never parallel; no intermediate deployment or final alias/shim. The canonical CONTEXT table and plan acceptance now record this correction, and A03 successor was asked for its authoritative scope addendum. This is scope/ownership provenance, not clean-cutover verification.

Authoritative `local://ut-mvvqwxsa-84f89805-boundary-contract-v2-addendum-1.json` is now read and bound to the C11 correction. It overrides only the old C11 paths/global non-overlap assertion: C11's backend write is restricted to obsolete `markDialed` export removal, preserving C10 settlement/claim/callback behavior after explicit completion/handback to the same owner/worktree. All other cohorts remain disjoint. This closes the scope-mapping gap, not code review, full F3 or final phase verification.

## Security Callback Amendment Review Provenance — Tcb31-provenance

Correlation `ut-mvvqwxsa-84f89805`; new canonical interim docs task depends on actual DONE `Tcb31-design`, leaving `Tphase34-evidence` BLOCKED/reserved. Read the actual A10 result/assessment and `local://ut-mvvqwxsa-84f89805-callback-amendment.json` (`EH2-CALLBACK-CORRELATION@1.0.0`, design-v2 addendum 2). These source-derived findings predate the proposed repair; this is not a formal security gate or a claim of newly reproduced production exploitation.

| A10 finding | Severity / source location | Current disposition and required proof |
|-------------|----------------------------|----------------------------------------|
| SEC-OUTBOUND-01 | MAJOR; `convex/voice.ts:259-307` in A10's inspected snapshot | **CLOSED 2026-11-18 (bb70a9a)**: fixed by `resolveOutboundCallback` (`convex/voice.ts:231-275`), CB10 tests in `convex/outbound.test.ts` 42/42; see the 2026-11-18 addendum. Original finding: OPEN. Route settlement does not fence latest-meeting callbacks/old cleanup; stale A can mutate/release B. Require exact claim/provider-history resolution, no known-old→latest fallback, ambiguous multiattempt fail-closed and real Convex/signed-route B-state/phone ownership/scheduler isolation. |
| SEC-OUTBOUND-02 | MAJOR; `convex/voice.ts:284-307` in A10's inspected snapshot | **CLOSED 2026-11-18 (bb70a9a)**: fixed by monotone `markBridging` (`convex/voice.ts:440-459`), CB10 :377/:401 in `convex/outbound.test.ts` 42/42; see the 2026-11-18 addendum. Original finding: OPEN. Repeated bridge can regress live to indefinitely pending bridging and permit rebinding. Require monotone/idempotent transitions, no clock refresh/second session or terminal revival, real duplicate/reorder/concurrency proof. |

Latest CONTEXT/plan-04 record exact **CB10 five → CB11 five → amended C11 four** paths, dependencies and observable acceptance before code. Same reserved `ImplementOutboundCore` owner, ONE stable fresh post-C05 worktree from parent seed `6fd88a6`, exclusive C00/C10/C05 handbacks and serial completion handbacks; preserve C05 bounds/signature/ACK/XML and genuine legacy/SMS/fallback fixtures. Deliberate overlap is serial, never a second writer or intermediate deploy. CB10 owns callback changes; C11 backend scope remains obsolete export removal only.

Parent reports 34 post-C05 signed tests/types/lint passed; supplied post-C05 navigation artifact contains 22 successful stored requests. That is seed/regression/navigation evidence, not execution of this amendment. A10's two MAJOR findings stay open until actual remediation evidence/re-review. Existing two-hour admission is not lifetime exactly-once/provider cancellation proof; live identity-header forwarding remains unknown. Original 89 disposition counts/nine concrete-open findings, final union/hook/fingerprint requirements, phase-35 and external acceptance holds are unchanged.

## Runtime / Stage Scope Review Provenance — Tpolicy31-provenance

Correlation `ut-mvvqwxsa-84f89805`; new canonical interim assignment follows parent-reported DONE `Tcb31-provenance`, not resumption of blocked `Tphase34-evidence`. Read actual runtime inspection, portable binary proof and stage diagnosis; latest CONTEXT/plan-04 bind exact Node five existing paths and stage two existing spec paths before source dispatch. This is scope/acceptance provenance, not a fresh code/security/release verdict.

Runtime evidence corrects “patched 24 is unavailable”: latest inspected historical CI run `41099593228`/job `124214137075` selected cached `/opt/hostedtoolcache/node/24.22.1/x64` and Node v24.22.1. That log did not print bundled Undici; official security release/source establishes the version, and parent portable 24.22.2 proof separately observes bundled 7.30.1. Upstream 24.22.2 availability does not prove Omega cache presence. Preserve major-24/pinned actions/Omega read-only policy; `^24.22.1` metadata plus actual Node/bundle guards must precede install/build-deploy/preflight children. No global-fetch patch, host change, dependency override or forced uncached patch. Vercel deployed build/function patches remain unknown; userland Undici does not fix the bundled/native runtime.

Stage diagnosis identifies immediate-scroll and initial-telemetry readiness defects plus a nullable hit-test bug; it does not prove a production HUD/XSS/rendering defect or the historical ping cause. Restrict edits to two spec helpers/readiness: native intent, retained later scroll samples and valid satisfying orbit observations. Keep all original HUD/DOM/opacity/reticle/layout/camera/pixel assertions, four shares/five distinct angles, timeout values, ping 1250 ms and reduced-motion behavior. No hud/spine/live production change or assertion relaxation; persistent ping failure requires actual causal instrumentation before a new source proposal.

All prior coverage/evidence distinctions remain: prior parent CI/portable proof is not current union verification, login SSR keys/phone Soon are surface-only, no global SEO hard-60 policy, no phase freshness inherited from old manager/digests. Two A10 callback MAJORs and nine concrete audit findings remain open; no security waiver or phase-35/external acceptance advancement.


## Final Claim 3 — Current Evidence, Historical Findings and Pending Review

Task `Tphase34-evidence`, correlation `ut-mvvqwxsa-84f89805`. This addendum supersedes earlier future-software-proof annotations, not the actual historical review: `reviewed`, 22 reviewed paths and **0 critical / 2 warning / 2 info** remain the 2026-10-13 scope. **No current review was executed**, no new clean score/date/PR/Greptile result is claimed and `issues_found` is retained.

| Historical finding / current obligation | Source/proof now available | Current disposition |
|-----------------------------------------|----------------------------|---------------------|
| WR-01 null-prototype live map | Current `scripts/tavus-pal.mjs:1348` builder/own-property handling; P1 drift 35/script 2; A10 R1 T-34-08 source assessment. | Source remediation supported, not a freshly executed provider check or Reviewer closure. |
| WR-02 generated harness lint output | Main P1 lint 0 errors / 2 unchanged warnings; current f56 browser runs use disposable staging outside the lint tree. | Current proof avoids the old artifact collision; no user dist/results/shell deletion, no claim historical warning never existed. |
| IN-01 raw GenUI body | Raw transport is intentional; model-boundary filtering/source and supporting call-scene-ai 16 tests remain. | Historical informational scope retained, not a new confidentiality claim. |
| IN-02 old preflight outside review | Current P1/full source proof identifies preflight support and normal keyless build. | Tested is not reviewed; actual current code review remains pending. |
| SEC-OUTBOUND-01/02 | Current parent regression proof plus actual A10 `...-security-phase34-hook-r1.json` source-remediation support. | **Closed 2026-11-18 (bb70a9a)**: code and CB10 tests cited in the 2026-11-18 addendum. Earlier disposition: both formally OPEN. |

The application snapshot is `f56f7f9a7e1c9667e801c18bc307ec2c19c0c37b`: full **196/4027 PASS**, targeted **33/1243 PASS**, types/Convex/normal keyless build exit 0, lint 0 errors / 2 unchanged warnings; local HTTP **68 PASS**; fresh room **9/4/12/11/72 PASS** with integer errors 0. Main actually viewed **144 captures** in 12 sheets plus 3 originals without a new layout defect. Exact P1–P4 artifacts and all 36 truth/19 validation classifications are in VERIFICATION/VALIDATION. These do not manufacture a Reviewer execution or pass.

### Explicit future review scope — proposal, not files reviewed

Authority is `local://ut-mvvqwxsa-84f89805-phase34-controller-dispositions.json`, `code_review`. A01 actually inspected `git diff --name-status c25a75b f56f7f9`: its exact `integrated_paths` are current **A/M only, no deletions**. The full integration review's base is `c25a75b9b696fb5f5b7e4db166f3a695841743cc`, code head `f56f7f9a7e1c9667e801c18bc307ec2c19c0c37b`. A genuine authorized current Reviewer/actual integration PR/Greptile result remains required; no discovery-only PR is invented.

The historical prior-review SHA `302895c` and four unchanged summaries cause the canonical resolver to fall back to `no-task-commit-rows`, **582 historical range files**, naming `lib/auth-methods.ts`, `lib/motion/detent.test.ts`, `lib/motion/detent.ts` and `lib/motion/sticky.ts` missing on disk. That is **not** the current integration range, permission to review 582 files, an empty-scope skip or proof those deleted paths were reviewed.

The **61 candidate phase-core input paths** and per-group rationale are in immutable `...-phase34-coverage-input-r2.json` (`exact_proposed_covered_files`), SHA `83879b2968c0aa4138ba562ba4265ddb089b7149cc226cc0d04a22688349b1ae`. They include contracts, test/harness and gate source, not 61 reviewed files. For a future authorized phase-core workflow, the exact non-planning subset is proposed below; **not executed here**, no `--auto` or `--fix`:

```text
gsd-code-review 34 --files=.env.example,MEETINGS-SETUP.md,app/api/meetings/genui/route.test.ts,app/api/meetings/genui/route.ts,app/cyber.css,app/globals.css,app/layout.tsx,app/members.css,components/draft/BuildPlanBoard.tsx,components/draft/MingRoom.tsx,components/draft/OrbitPanels.tsx,components/draft/glass.ts,convex/lib/draft.ts,convex/lib/room.ts,convex/lib/site.ts,convex/meetings.test.ts,convex/room.ts,lib/call-scene-ai.test.ts,lib/call-scene-ai.ts,lib/camera-deck.test.ts,lib/camera-deck.ts,lib/env-example.test.ts,lib/ming-plans.ts,lib/preflight.test.ts,lib/preflight.ts,lib/room-events.test.ts,lib/room-events.ts,lib/room-session.test.ts,lib/room-session.ts,lib/tavus-drift.test.ts,lib/tavus-drift.ts,lib/tavus-pal-script.test.ts,package-lock.json,package.json,scripts/build.mjs,scripts/convex-env.mjs,scripts/preflight.mjs,scripts/tavus-pal.mjs,vitest.config.mts
```

This **39-path** proposal pins the source snapshot above; it does not replace the separate whole-integration A/M diff. Explicit `--files` prevents historical resolver widening. Actual post-processing at `code-review.md:350–365` excludes `.planning`, **not lockfiles**; `package-lock.json` is not silently dropped. The resolver's own lockfile exclusion is a different scope path.

For actual native A09 review, the mapped supplemental harness source root is `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`, exact 12 relative paths: `README.md`, `build.mjs`, `checks.mjs`, `entry.tsx`, `fixtures/cards.ts`, `run.mjs`, `shell.mjs`, `stubs/convex-provider.tsx`, `stubs/convex-react.ts`, `stubs/daily-js.ts`, `stubs/next-link.tsx`, `stubs/next-navigation.ts`. An authorized reviewer must explicitly read those f56 bytes and the original eight plans/summaries plus CONTEXT/UI-SPEC as contract context; a GSD `--files` invocation alone filters all 22 planning inputs and cannot honestly claim their review. No filter/config bypass, unsigned GSD agent or source fixer is authorized.

### Actual workflow disposition and stop condition

A01 ordinary autonomous coordination explicitly selected **VIEW**, actually read the existing UI-REVIEW header/scores/scope, and closed the documented View route (`ui-review.md:66–74`). Outcome: **`viewed_existing_closed`**; UI-REVIEW/UI-SPEC stay **untouched**, with historical 2026-10-13/cb7a15d/21-of-24 scope. No fabricated human interaction, added `--auto`, new six-pillar score or mandatory new A04 audit. Main's current image inspection is separate application evidence, not live/device/brand/owner approval.

Current code review remains **PENDING**, not an empty-scope pass. SECURITY is draft/open 1 for unresolved whole-tree supply-chain/operator VEX authority; four historical low risk acceptances are not renewed. Formal QA/runtime adapter E-CONTRACT, operator-only isolated-runtime prerequisite, separate security/VEX authority and original CALL-04/DEV/live acceptance stay open. Existing GSD code-review hook is advisory, but this does not waive native gate requirements. No `--auto` (which can imply a fixer), no audit/PR/gate execution, no phase approval/35 advance.

The **89 audit dispositions** remain 4 shipped / 9 concrete / 26 duplicate-refuted / 49 optional deferred / 1 external provider-blocked query-key migration, not 89 fixes. All nine authorized repair source behaviors now have parent software proof in the joined snapshot; this is not formal security/review/external closure. Preserve historical 16-package appendix separately from current immutable **15/11-high/4-low** adjudication; no new milestone, title hard-60 policy or waived owner-deferred intake.


### Reachable Current Review Dispatch — Result Pending

A01 now records actual registered **`Treviewf56-review` / A09 / `review.code` / IN_PROGRESS**, canonically dispatched at the marketing root with signer/assignment enforcement. Its exact current scope is **93 A/M paths**, `c25a75b..f56f7f9`, plus the parent-integrated README R2 docs-only overlay; product docs and lockfile included, `.planning` excluded. The strict prompt is `local://ut-mvvqwxsa-84f89805-current-review-canonical-prompt.md` (parent dispatch 08:53:05). This authorized read-only, non-gate capability **does not require a PR to be reachable** and is not the historical 582-file fallback.

**Current result: PENDING.** Dispatch is not a completed review, reviewed-files count, native gate PASS or approval. No tests/scans/fixer/`--auto`/`--fix` are authorized. This docs rollup may finish with the exact pending task rather than idle awaiting it; A01 will consume the genuine A09 result and route a bounded later docs update if necessary. Formal QA/runtime, structured Sec/VEX and original live/device/owner barriers remain distinct. Phase 34 gaps/phase35 HOLD remain.

## Addendum 2026-11-18 (HEAD bb70a9a): SEC-OUTBOUND closure and current fixes

This addendum records code evidence on bb70a9a. It is not a fresh full code review, so `status: issues_found` and the 2026-10-13 counts stay as they were.

| Finding | Disposition on bb70a9a | Evidence |
|---------|------------------------|----------|
| SEC-OUTBOUND-01 | **Closed** | `resolveOutboundCallback` (`convex/voice.ts:231-275`) resolves against the full attempt history. Duplicate stored ids return `ambiguous` (:252, :256), an unmatched multi-attempt history returns `ambiguous` (:265), and a non-latest match returns `stale` (:271), with no known-old→latest fallback. It is used by every bridge/bind/finish mutation (:413, :446, :468) after MAC and nonce checks. CB10 tests in `convex/outbound.test.ts` (:349, :420, :438, :461, :478, :492) pass 42/42. |
| SEC-OUTBOUND-02 | **Closed** | `markBridging` (`convex/voice.ts:440-459`) moves only dialing→bridging, refuses terminal states, never regresses `live` or refreshes its clock, and only fills a missing SID. CB10 :377 and :401 pass. |
| WR-01 | Fixed in code | `scripts/tavus-pal.mjs:1367` uses `Object.create(null)`, with the own-property duplicate guard at :1372. |

The room-level behaviour this review traced (`deckCue` → frame, `SpeechText` × 3) now has production-shell harness proof: cues 9/9, speech 4/4, keyboard 12/12, resize 11/11, errors 0. See the update section in `aimee-34-VERIFICATION.md`.
