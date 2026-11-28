---
phase: aimee-34-in-room-presentation-cues-and-speech-guard
plan: "04"
type: execute
wave: 3
depends_on: [aimee-34-01, aimee-34-02, aimee-34-03]
files_modified:
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
autonomous: true
requirements: [FIX-02, FIX-03, FIX-04]
estimate:
  tokens: 38000
  raw_tokens: 25000
  tasks: 3
  confidence: low
must_haves:
  truths:
    - "share-frame-open at 1440x900 and 390x844 shows exactly one data-zone frame that is the shared slide video with a bare label and no chapter iframe, the PiP holds Ming's camera, and presenting is true"
    - "share-frame-stop continuing the open page shows no frame zone, no PiP, Ming's camera on the main video, and the same Daily session"
    - "cue-doc-open resolves qa-doc-member-dashboard to the member-dashboard PDF page 1 iframe with focus and tab aria-expanded unchanged across the cue"
    - "cue-page-clamp at qa-doc-video-intake page 7 gives the exact title Chapter deck: Video intake with a src ending #page=1"
    - "cue-unmapped with an unknown id and nothing open shows the live-plan video-intake chapter"
    - "cue-share-stop with a mapped cue then share start then share stop leaves no iframe, not presenting, and face live, carrying the mapped label and pressed Member dashboard chip during the share, and rescuing Hide-chapter focus to the Chapters tab on share start"
    - "cue-legacy-ignored opens no frame for canvas_show_page with a slug and keeps an open chapter on canvas_stop"
    - "chapter-while-sharing passes unchanged and camera-error-alert is unchanged"
    - "QA_SPEECH at 1440x900 and 390x844 proves a spoken banned pal sentence never appears in the caption or the Live log while the placeholder and the clean sentence do, and the visitor 50k line shows verbatim"
    - "A fully held pal line keeps its Ming label and row with exactly the placeholder text in both the caption and the log"
    - "The harness checks selector matches the shared slide by label prefix, and the full sweep sharing state is the first frame-without-iframe state covered"
    - "QA_KEYBOARD, QA_RESIZE, and the full sweep pass with no animated stage element in the reduced-motion pass"
    - "cue.json holds exactly 9 scenarios (share-frame-open at 2 viewports plus share-frame-stop, cue-doc-open, cue-page-clamp, cue-unmapped, cue-share-stop, cue-legacy-ignored, camera-error-alert) and speech.json holds exactly 4 scenarios (speech-caption and speech-log at 2 viewports); the full sweep holds 72 cells, QA_RESIZE 11, and QA_KEYBOARD 12, all unchanged"
  artifacts:
    - "qa-harness/stubs/daily-js.ts (FakeCall.startSharing, window.__qaStartSharing)"
    - "qa-harness/run.mjs (rewritten QA_CUES cells, new QA_SPEECH proof writing speech.json)"
  key_links:
    - "Every harness event uses real Daily payload shapes through window.__qa hooks; product code is never edited for QA"
    - "The join fixture map uses qa-doc-slug ids for all six chapters, matching the joinRoom return shape"
    - "Generated dist, results, and shell.html are deleted before lint"
  prohibitions:
    - statement: "Product code is never edited for QA; the harness drives production paths only"
      status: enforced
      verification: explicit
    - statement: "No live provider call, provisioning run, recrawl, deploy, or new dependency in this plan"
      status: enforced
      verification: explicit
---

<objective>
Harness proof for the stage cutover, the cue map, and the speech guard (FIX-02, FIX-03, FIX-04).

Purpose: Browser proof that the shared slide carries the frame zone, document_id cues open the right chapter, legacy names do nothing, and banned speech never reaches text on the page.
Output: Stub hooks and fixtures, rewritten QA_CUES cells, the new QA_SPEECH proof, the checks selector fix, and README updates.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-CONTEXT.md
@.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-UI-SPEC.md
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs
@.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts
</context>

<tasks>

<task type="tracer">
  <name>Tracer: share start hook, fixture map, and frame cells</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs</files>
  <read_first>
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts (shareOff flag at 215, stopSharing at 233-241, cue at 252-260, participants at 300-310, hooks at 333-354, Window interface at 13-23, fixture turns at 181-191)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/convex-react.ts (ok join fixture at 37-49)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs (cueCells at 969-1114, recordScenarioError at 977-983, continued-page pattern at 1024-1052, media and presenting reads, QA_CUES switch at 1303-1308, live-plan transcript flag at 97, speak hook reads at 716 and 738)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/checks.mjs (zoneRect frame at 392, slide selector at 395, band exemption at 164, pipClearance)
  </read_first>
  <acceptance_criteria>
    - The ok join fixture carries chapterDocuments with qa-doc-slug ids for all six chapters in id to slug shape
    - startSharing flips a shareOn flag so participants reports screenVideo playable with the slide track then emits participant-updated and track-started, stopSharing clears shareOn, and window.__qaStartSharing is declared and registered beside __qaStopSharing
    - share-frame-open waits on the frame-zone video at both viewports and asserts one frame zone, no chapter iframe, the bare label, a live PiP, and presenting true
    - share-frame-stop continues the open page and asserts no frame, no PiP, face live, and the same session
    - The checks slide selector uses the label prefix form
    - QA_CUES=1 node run.mjs from the qa-harness directory writes cue.json with no failing scenario for the frame cells
  </acceptance_criteria>
  <action>Per D-18 add FakeCall.startSharing setting a shareOn flag so participants reports screenVideo playable with the slide track then emitting participant-updated then track-started, make participants prefer shareOn over the screen playable flag, make stopSharing clear shareOn as well, add and declare window.__qaStartSharing beside __qaStopSharing, and keep the cue and __qaCue signatures. Add chapterDocuments with qa-doc-slug ids for all six chapters to the ok join fixture. In run.mjs build share-frame-open at 1440x900 and 390x844 waiting on the frame-zone video rather than an iframe and asserting exactly one data-zone frame, no iframe titled Chapter deck, the exact bare label, a live PiP holding Ming's camera, and presenting true, and build share-frame-stop continuing the 1440x900 open page with its own pageerror listener asserting no frame zone, no PiP, the main video live, and the same session. Change the checks.mjs slide selector to the prefix form video with aria-label starting The slide Ming is sharing. Keep the QA_CUES output as cue.json with per-scenario records and screenshots that never crash.</action>
  <verify>
    <automated>node build.mjs</automated>
    <fails_when>non-zero exit, or any line containing ERROR in the output</fails_when>
    <automated>QA_CUES=1 node run.mjs</automated>
    <fails_when>non-zero exit, or any scenario with pass false in cue.json, or a missing cue.json</fails_when>
  </verify>
  <done>Tracer slice committed: the share hook, fixture map, and frame cells prove the track-only stage in the browser.</done>
</task>

<task type="auto">
  <name>Cue cells for the document map and legacy names</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs</files>
  <read_first>
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs (result of the tracer task, clamp cell assertions, camera-error-alert cell, cue.json output)
  </read_first>
  <acceptance_criteria>
    - cue-doc-open gives iframe src /ming/presentations/member-dashboard.pdf#page=1 with the same active element before and after the cue and no glass tab aria-expanded change
    - cue-page-clamp gives the exact title Chapter deck: Video intake and a src ending #page=1
    - cue-unmapped with an unknown id in the live-plan state opens video-intake
    - cue-share-stop asserts the mapped label The slide Ming is sharing: Member dashboard and the pressed Member dashboard chip during the share, Hide-chapter focus rescued to the Chapters tab on share start, and no iframe with face live after the stop
    - cue-legacy-ignored opens nothing for canvas_show_page with a slug and keeps an open chapter on canvas_stop
    - chapter-while-sharing and camera-error-alert pass unchanged
    - QA_CUES=1 node run.mjs writes cue.json holding exactly 9 scenarios with no failing scenario: share-frame-open at 1440x900 and 390x844, share-frame-stop, cue-doc-open, cue-page-clamp, cue-unmapped, cue-share-stop, cue-legacy-ignored, camera-error-alert
  <action>Per D-18 replace the three canvas-name cue cells with cue-doc-open firing __qaCue with a neutral name and document_id qa-doc-member-dashboard and asserting the member-dashboard PDF page 1 src plus unchanged active element and tab aria-expanded, cue-page-clamp firing qa-doc-video-intake at page 7 and asserting the exact title and page 1 src, cue-unmapped firing an unknown id in the live-plan state and asserting the video-intake chapter, cue-share-stop firing the mapped member-dashboard cue then __qaStartSharing then the stop hook and asserting the exact mapped label and pressed chip during the share plus rescued Chapters-tab focus after focusing the frame Hide chapter before the start plus no iframe face-live after the stop, and cue-legacy-ignored firing canvas_show_page with a slug for no frame and canvas_stop with a chapter open for the chapter kept. Keep the fresh-page-per-cell shape, the continued-page pattern where used, the zero-page-errors requirement on every cell, and the unchanged chapter-while-sharing and camera-error-alert cells. Read the caption zone before opening any sheet where a speech read shares the page.</action>
  <verify>
    <automated>QA_CUES=1 node run.mjs</automated>
    <fails_when>non-zero exit, or any scenario with pass false in cue.json, or a missing cue.json, or cue.json holding other than 9 scenarios</fails_when>
  </verify>
  <done>Cue cells prove mapped, clamped, unmapped, share-clearing, and legacy-ignored behaviour in the browser.</done>
</task>

<task type="auto">
  <name>Speech proof and harness docs</name>
  <files>.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs, .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md</files>
  <read_first>
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/run.mjs (cueCells skeleton, speak hook reads, QA_CUES switch block, caption-hidden-while-sheet behaviour)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md (Run block at 127-195, check list at 225-226, evidence at 260-279, hooks at 155 and 172, cue-frame evidence at 276-279)
    - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/stubs/daily-js.ts (fixture turns, to keep new speech BANNED-clean)
  </read_first>
  <acceptance_criteria>
    - QA_SPEECH=1 node run.mjs at both viewports writes speech.json holding exactly 4 scenarios with no failing scenario: speech-caption and speech-log at 1440x900 and 390x844
    - After the pal line the caption and the log never contain two weeks and contain both the placeholder and Then Ove confirms the plan in writing, read before any sheet opens and before the visitor speaks
    - After the fully held pal line the caption speaker label is Ming with exactly the placeholder text and the last data-line-id log row matches
    - The visitor 50k line shows verbatim in the log and the caption
    - QA_KEYBOARD=1 still passes its 12 cells with its follow-up fixture lines rendering verbatim, and QA_RESIZE=1 still passes its 11 cells
    - README lists the new hooks and cells, the QA_SPEECH entry with speech.json, the updated evidence names, and the prefix selector quote
  </acceptance_criteria>
  <action>Per D-18 add the QA_SPEECH proof beside the QA_CUES switch writing speech.json with per-scenario records and screenshots: speak The first slice takes about two weeks. Then Ove confirms the plan in writing. as pal and assert the caption zone and the room-panel-transcript log never contain two weeks while containing the placeholder and the clean sentence, then speak That would cost around $40k. as pal and assert the Ming label with exactly the placeholder text in the caption and in the last data-line-id log row, then speak Our budget is about $50k. as visitor and assert it shows verbatim. Read the caption zone textContent before opening any sheet and before the visitor speaks, and read the log textContent even while its container is visually hidden. Update the README Run block with the QA_CUES=1 cells and a QA_SPEECH=1 entry writing speech.json, the evidence list with the new cell names, the hooks list with __qaStartSharing beside __qaStopSharing and __qaSpeak, and the selector quote to the prefix form. Delete generated dist results and shell.html before lint. Keep every new fixture line BANNED-clean except the deliberate probe lines.</action>
  <verify>
    <automated>QA_SPEECH=1 node run.mjs</automated>
    <fails_when>non-zero exit, or any scenario with pass false in speech.json, or a missing speech.json, or speech.json holding other than 4 scenarios</fails_when>
    <automated>QA_KEYBOARD=1 node run.mjs</automated>
    <fails_when>non-zero exit, or the chapter-while-sharing scenario with pass false, or a missing keyboard proof file</fails_when>
  </verify>
  <done>Speech proof shows banned pal sentences held and visitor lines verbatim, and the harness docs match the new cells.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| qa-stub→product | Synthesized Daily and join payloads cross into production code paths |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-34-10 | Spoofing | qa-harness stubs | low | accept | Stubs emit real Daily payload shapes only in the harness; the README documents the synthesized-events limit and product code is never edited for QA |
| T-34-11 | Information disclosure | speech probe lines in run.mjs | low | mitigate | Probe amounts appear only in harness assertions and screenshots, never in product strings or docs |
| T-34-SC | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate passes vacuously |
</threat_model>

<verification>
node build.mjs, QA_CUES=1 node run.mjs, QA_SPEECH=1 node run.mjs, QA_KEYBOARD=1 node run.mjs, QA_RESIZE=1 node run.mjs, and the full sweep from the qa-harness directory, then rm -rf dist results shell.html before npm run lint.
</verification>

<success_criteria>
All harness cells pass: frame open and stop, mapped and clamped and unmapped and share-clearing and legacy-ignored cues, speech holding with verbatim visitor lines, and the unchanged keyboard, resize, and full sweeps.
</success_criteria>

<output>
Create `.planning/phases/aimee-34-in-room-presentation-cues-and-speech-guard/aimee-34-04-SUMMARY.md` when done
</output>

## Artifacts this phase produces

Symbols and files created by this plan: FakeCall.startSharing, window.__qaStartSharing, the qa-doc-slug join fixture map, rewritten QA_CUES cells, the QA_SPEECH proof with speech.json, and the prefix checks selector. No new product file paths.

## Cross-Phase Gap-Closure Acceptance Addendum

Task `Tphase34-evidence`; correlation `ut-mvvqwxsa-84f89805`. This addendum does not rerun plan 04 or change its original `requirements`/`files_modified` frontmatter. The CONTEXT addendum is the exact-path dispatch register for nine authorized audit identities. A03's complete revision-1 design is now mapped below; helper-first, KB handback and design/review dependencies remain binding. Main alone runs union checks after the assigned source owners finish.

| Audit identity | Observable acceptance for the scoped repair |
|----------------|---------------------------------------------|
| lens1/F2 | Limiter peer extraction follows the explicitly trusted ingress policy rather than an attacker-controlled left prefix; missing/untrusted peer input has an honest bounded fallback. Preserve quotas, bounded storage, salted booking hashing and the per-instance limitation. Parent verifies the isolated two-file implementation; do not silently widen to a new proxy chain model. |
| lens1/F3 | Actual streamed bytes, including lengthless/chunked input, are bounded before parse/provider/write work. JSON/form compatibility, early authorization and signed raw bytes remain intact; no Content-Length-only defense. Exact A03 limits/cohorts and route exceptions are recorded below and in CONTEXT. |
| lens1/F6 | Emitted email links and stored `siteUrl` use normalized configured canonical authority or existing `site.url`, never request Host/URL fallback. Cookie-bound OAuth start/callback/confirm still retain local/allowlisted-preview same-origin PKCE when the canonical setting is absent. No wildcard host trust or new forwarded-header trust. A03's split/callers are mapped below. |
| lens1/F7 | Null, arrays and non-record JSON are rejected inside each parse boundary with the route's normal client-error response before dereference or side effects; contact's direct JSON path is included. Honeypot, limiter and authentication behavior stay unchanged. Shared implementation is coordinated with F3, not duplicated. |
| lens2/EH-1 | An injected failed dynamic chunk load produces no unhandled rejection; a later legitimate initialization can recover without reloading. Successful module caching, chrome/pathname initialization, live/unmount guards and cleanup ownership remain correct. The browser spec proves failure then recovery with real behavior, not a source-string test; preserve motion and site-wide 3D. |
| lens2/EH-2 | Accepted or ambiguous provider dial followed by a failed state write never redials or releases its once-only claim; a definite refusal is distinguishable from unknown/partial persistence. Real Convex dialing/bridging pending survives the old lease deadline and settlement is claim-fenced. Diagnostics alone are insufficient. One serial owner handles C10/C11 and outbound F3, after the proposed 202/internal-settlement design review. |
| lens2/EH-3 | A non-JSON/empty 409 still rejects the selected inventory and refreshes availability, returning a useful nonblank message. Success still requires a valid runtime body. Stale/aborted/unmounted requests cannot mutate the current UI and conflict focus handling is preserved. The browser spec exercises malformed conflict then recovery without live booking/provider work. |
| lens3/T1 | Authentication precedes parsing; null/non-object/array bodies, non-string or blank ids and invalid notification kinds fail before meeting lookup or sends. Every existing allowed kind and delivery/idempotency branch stays available; route tests assert absence of downstream side effects on refusal. |
| lens4/E5 | `.env.example` no longer promises an exhaustive scan beyond its actual scope. `NEXT_BUILD_CPUS` is an optional blank name with the current default semantics, and README identifies browser-test controls or explicitly excludes them from the template promise. Preserve blank-only secret conventions; no scanner/AST expansion or wiring-only tests. |

Evidence to request from Main: final tree identity and dirty-scope description; focused repair tests with actual statuses; application route typegen/tsc; stripped-environment preflight stages; new EH-1/EH-3 browser proofs plus any affected production-shell regression. The earlier 46c2519 browser baseline is not post-repair UI proof. Then reconcile the original 36 phase-34 truths, current review/security/Nyquist/UI hook dispositions, genuine integration-review accounting and final CLI-generated covered-input fingerprint. Do not mint a digest, mark a human checkpoint passed or transition on the basis of this addendum.


## Additional Metadata Acceptance — Tmeta31-og

The parent separately authorizes new `app/docs/opengraph-image.tsx` only, outside the 89-row disposition ledger and nine audit repairs. Provenance is the CONTEXT social-image addendum and existing phase-50 SEO consistency work, not a new requirement ID or replay of this plan. Acceptance: reuse `lib/og.tsx`'s `OG_SIZE`, `OG_TYPE`, `ogImage` convention and existing Documentation title/description; Main verifies the built `/docs` advertises its own image and that image responds with the expected content type/dimensions and documentation-specific copy. The root fallback already exists and is generic; do not report a missing-root-image defect. Authored absolute home title, article 60-character contracts, all other metadata/copy and generated artifacts remain untouched. Source readiness is not runtime proof, publication approval or a phase transition.


## Exact Boundary Cohort Acceptance — A03 Revision 1

Source of design truth: `local://ut-mvvqwxsa-84f89805-boundary-contract.json` (`cohorts`, `helper_contract`, `protocol_and_ordering`, `origin_contract`, `eh2_durable_pending_contract`). CONTEXT lists every exact write path and dependency for C00..C11; do not expand or merge overlapping ownership. This is the pre-edit acceptance mapping, not a signed gate or published API contract.

| Cohort | Observable acceptance to be exercised by Main |
|--------|-----------------------------------------------|
| C00 | Exact/over/chunked actual byte bounds, preserved text/BOM/multibyte behavior; record-only JSON and native urlencoded/multipart including binary files/duplicate fields; typed 400/413. Canonical helper cannot see request authority, while existing `origin(request)` preserves local/preview cookie behavior. |
| C01 | Remove contact's direct JSON bypass. Syntax/null/array/scalar 400 and oversize 413 before quota/store/mail; valid JSON and both form encodings retain domain behavior and honeypot no-send. Newsletter links remain canonical with unset setting and hostile request URL. |
| C02 | Malformed/oversize 400/413 before bookingStatus/openSlots/Convex/mail; valid form/SMS consent behavior preserved; canonical stored siteUrl/invitation/ICS; privacy/conflict/idempotency unchanged. |
| C03 | Unauthorized account requests do not touch a failing/never-ending body. Existing missing-email 422/store 503 ordering preserved; authenticated malformed/oversize 400/413 have no profile/lookup/send effect. Repo validation/quota, unsubscribe and canonical subscription mail stay correct. |
| C04 | Broadcast budget 131072 bytes; retain actual parse-before-owner ordering and valid-body 401/403. Record-only 400/overflow 413 before RPC/mail; 12-item/dry-run/batching behavior and each canonical recipient unsubscribe URL remain correct. |
| C05 | xAI 65536/TwiML 32768 bytes; exact signed raw text/whitespace/BOM/multibyte and Twilio parsed-parameter/canonical-URL signature behavior. Oversize 413, under-limit bad signature 401 and no bind/bridge/session effect; keep signed malformed xAI ACK 200, TwiML XML success and early missing-meeting XML hangup 200. |
| C06 / revision-1 subset only | Pace behavior is a subset, not F3 completion. Shared bounded tool reader plus all twelve Tavus tool migrations and explicit GenUI/webhook acceptance remain HELD for A03 revision 2; do not dispatch from representative-only scope. |
| C07 | Existing email hook 32768-byte/raw-signature-before-parse behavior unchanged; canonical appUrl with absent setting and hostile request origin; signed cross-app redirect_to still honored by existing policy. |
| C08 | Newsletter confirm's welcome/unsubscribe mail base is canonical, independently of its unchanged browser redirect using `origin(request)`; invalid token/no welcome and all status redirects preserved. |
| C09 | After KB-owner handback only: canonical manifest URLs under unset/blank/configured setting; hostile URL/headers cannot set authority; payload/cache/noindex and latest KB fixtures preserved. |
| C10 | Real Convex concurrent claims admit one, dialing/bridging pending survives beyond 15 minutes even without callSid, old claim settlement cannot touch new/terminal rows, secret/consent/STOP/quiet/window/callback gates and live two-hour policy unchanged. Return claimId and check fenced settlement outcome. |
| C11 | Key 401 before stream, 8192-byte overflow 413 and existing malformed/domain 422. Accepted dial plus thrown/resolved-negative settlement gives proposed honest 202 pending with one provider call/no release; confirmed 200 stays. Unknown/network/5xx/2xx-without-id stays 502 pending. Definite refusal/config failure never wrongly frees an unconfirmed claim. Route/real-Convex composition proves no second dial beyond the old deadline. Runbook explains authoritative manual reconciliation and deliberate pending availability tradeoff; no automatic retry/queue/provider lookup invented. |

C00 may land before callers but is not a completed deployable F3/F7 fix. C01..C09 wait on C00; C09 additionally waits on explicit latest KB test handback. C10/C11 reserve one owner, sequence backend before route/runbook and never deploy in between; A10/design co-review of proposed 202 and internal mutation remains pending, not waived by provenance readiness. Remove obsolete route-only `markDialed` after its sole caller migrates; keep callback `finishOutbound` separate. Deploy only the complete six-parser/seven-canonical-consumer/EH-2 union.

Preserved read-only regression inputs include existing OAuth start/callback tests and xAI fallback tests. Their inclusion as Main execution inputs does not authorize source edits. All fixtures/provider effects must be hermetic. Main records actual focused helper/route/Convex/auth results and one final union types/preflight/browser/lifecycle evidence set; no specialist executes them or substitutes baseline proof.

Parent dependency update: A01 reports C09's KB test handback integrated by Main with no current writer. Its ownership prerequisite is satisfied per parent; C00 dependency and latest-fixture preservation remain. C00/C10 exact provenance is ready for assignment, not a verification pass or waiver of C10/C11 design/security review.

## F3 Full-Reader Coverage Correction — Pending Revision 2

Parent rejects revision-1 pace-only narrowing: original F3 includes all twelve Tavus tool ingress readers, plus GenUI and Tavus webhook. Their shared parser currently receives unknown **after** each route's unbounded `request.json()`; migrating a parser without changing every actual reader is insufficient. Supersede any earlier six-parser/seven-origin union wording as a complete F3 closeout criterion.

C00 byte/http four paths and C10 backend four paths remain separately ready under unchanged contracts. Hold remaining full-reader dispatch until A03 revision 2 enumerates every exact source/test cohort, Request-level bounded-reader contract, auth/parse/status ordering and appropriate budgets. Preserve protocol-specific malformed 200/422 behavior where source-backed; overflow must fail before effects with the mapped 413/auth order. Explicit GenUI/webhook budgets must admit valid long 30-minute transcript payloads; do not assume the tool-body limit applies.

Completion requires Main's behavioral proof across **every** affected reader: exact/over/lengthless/chunked or understated-length input, authenticated refusal ordering, preserved valid envelopes/status behavior and no provider/Convex/generation side effects on refusal. Twelve-route source inventory is not twelve passing tests. No F3 closure or final phase pass is recorded; parent final union/hook/fingerprint gates and external holds remain unchanged.

## Exhaustive Reader Acceptance — A03 Revision 2

Source: `local://ut-mvvqwxsa-84f89805-boundary-contract-v2.json`, revision 2 (`cohorts`, `helper_contract`, `tool_request_contract`, both ingress inventories, lifecycle/release sections). The latest CONTEXT canonical table lists **all C00..C19 exact write paths**; each cohort has at most four. This supersedes the pending revision-2 mapping hold and representative-only C06, not final F3 completion. Accepted C00/C10 remain independently ready; C01..C05/C07..C11 retain their existing recorded acceptance/dependencies and pinned APIs. C06 is now the existing tool helper/helper test/shared auth matrix, not pace alone. C12..C17 each depend on C06; C18/C19 on C00.

| Revised/new cohort | Observable acceptance to be exercised by Main |
|--------------------|-----------------------------------------------|
| C06 | `readToolRequest(Request)` bounds actual bytes to 32768 before header-independent native JSON, preserving active synchronous `readToolBody(unknown)` and its three tests. Exact/over/chunked/understated length, cancellation, split UTF-8/BOM/read-failure and nested/top-level alias/precedence cases retain native behavior. Whole twelve-handler matrix proves early unread-body 401, overflow 413 and no downstream effect; not a deployable helper-only half-migration. |
| C12 | Build-plan and capture-beat migrate actual Request reads. Both enforce early 401/overflow 413 and valid exact-limit envelopes; malformed build-plan stays unknown-plan 404, capture-beat missing 200. Catalogue/mutation/spoken behavior unchanged. |
| C13 | Compare-shapes and confirm-draft migrate Request reads with no Convex on refusal; malformed compare stays plan 200/list-before-conversation, confirm missing 200. BANNED, normal shapes/confirmation and spoken outcomes preserved. |
| C14 | Followup-preference and note-split migrate reads; early 401/overflow 413, no effects on refusal, valid nested/header-absent/text-plain JSON. Missing 200, channel/cleanBeat/BANNED and snake-case aliases preserved. |
| C15 | Pace and readback migrate reads; malformed pace remains cue 200 with exact existing question, readback missing 200; valid nested behavior, deadlines and no readCard on refusal. This pair alone never closes F3. |
| C16 | Recall-hindsight and screen-observed migrate reads; refusal invokes no Convex/Hindsight. Missing 200/spoken fallbacks, memory-off, bank/query and screen kind/BANNED/cleaned summary behavior unchanged. |
| C17 | Send-resource and voice-followup migrate reads; auth/size refusal invokes no mail/SMS/Convex/action. Malformed send stays missing 200 versus voice consent 200 before missing-conversation. Native true consent, nested precedence, STOP/quiet/idempotency and 35-second pending/deadline behavior remain. |
| C18 | GenUI 262144-byte bound before JSON/card/cache/model; exact-limit valid token accepted, +1/chunked/understated length 413 with no work. Invalid root/token remains 400, valid unknown token deterministic 200 and no invented site-key guard. Actual eight-by-4000-unit browser payload including escaped/multibyte text fits without premature truncation; preserve selection/scene/cache/throttle/in-flight/safety/no-echo behavior. |
| C19 | Webhook 1048576-byte bound, separate from tools; early empty 401 reads nothing, overflow 413 before Convex/mail. Preserve malformed/irrelevant ACK 200, failure 500 and duplicate/channel/owner/attendee isolation. Actual synthetic 30-minute-shaped 6000-word multi-turn/multibyte/escaped fixture above 32 KiB must pass all turns/content unchanged to `meetings:tavusEvent`; do not claim this is measured provider maximum. |

Native JSON stays header-independent for tool, GenUI, webhook and outbound readers: valid JSON under absent/misleading/text-plain headers remains accepted; malformed form text follows the route's existing outcome. Shared `readBody` form classification is not substituted for these readers. Overflow is 413 before side effects, but normal malformed/domain outcomes remain source-specific rather than normalized to generic 400.

Full F3 acceptance covers the 23 affected readers, not a representative subset: C01..C06 and C11..C19 must all land before Main's full matrix/union proof. Explicit existing-cap exclusions are auth email/SMS hooks 32 KiB each, auth event/recovery/notify 1 KiB each and SMS inbound 8 KiB; preserve their current statuses and separate ownership (email hook's C07 is origin-only). No secret/provider/callback transport change or unrelated stream refactor follows from exclusions.

EH-2 keeps C10/C11 one owner and no intermediate deployment. Revision-2 fence clarification forbids definitely_failed settlement over bridging/live/SID/xAI evidence, preserves timestamps on accepted idempotence and fences newest attempts by insertion order, not mutable updatedAt. No final `markDialed` shim/export/RPC, blind retry or log-only failure release. Main must prove real Convex/route once-only behavior beyond the old deadline.

Provenance now enables ordered canonical assignment, **not closure**: require all affected reader/helper/route/auth/GenUI/webhook/voice/Convex tests plus unchanged OAuth/xAI fallback regression inputs, then one final union types/preflight/new EH-1/EH-3 browser/lifecycle/review proof and canonical verifier fingerprint. No specialist executes checks, no baseline reuse for future UI/HTTP proof, no live allocation/owner acceptance or phase-35 transition.

### C11 exact four-path serial cutover amendment

Parent authorizes C11's exact paths as `app/api/voice/outbound/route.ts`, `app/api/voice/outbound/route.test.ts`, `MEETINGS-SETUP.md`, **and `convex/voice.ts`**. The fourth path is required to remove obsolete `markDialed` after its sole caller migrates. This is intentional C10→C11 serial overlap under ONE EH-2 owner, not concurrent ownership or a globally disjoint cohort claim. C10 retains the export only transiently; the final union has no old export/RPC/shim. No intermediate deploy or unassigned-file edit; other acceptance remains as recorded. A03 successor was notified to add this scope correction to revision 2 before C11 assignment.

The requested authoritative amendment is now recorded: `local://ut-mvvqwxsa-84f89805-boundary-contract-v2-addendum-1.json`, `cohort_override`/`ownership_rule_override`. It confirms C11 four paths and strict same-owner/worktree C10 completion→explicit handback→C11 sequence. The C11 `convex/voice.ts` write scope is **only obsolete export removal**, preserving accepted C10 settlement/claim/callback implementations. All other cohorts stay disjoint; twenty cohorts/max four paths and overall unique-file union are unchanged. No partial deployment or full-F3 completion.

## Callback Security Gap-Closure Acceptance — Tcb31-provenance

Actual dependency: `Tcb31-design` DONE → `Tcb31-provenance` IN_PROGRESS; correlation `ut-mvvqwxsa-84f89805`. Design of record is `local://ut-mvvqwxsa-84f89805-callback-amendment.json`, `EH2-CALLBACK-CORRELATION@1.0.0`, revision 2/addendum 2. This interim provenance does not resume blocked final-evidence task `Tphase34-evidence`, replay summarized plans, invent requirement IDs or close phase 34.

The latest CONTEXT addendum lists every exact assigned path: **CB10-core five → CB11-callback-routes five → C11-final-cutover-amended four**, exclusively owned by reserved `ImplementOutboundCore` in ONE stable fresh post-C05 tree. Parent's integrated seed is `6fd88a6`; retain completed C00/C10 and exclusive latest C05 handbacks before allocating that tree. Reuse it across the three strict serial handbacks, never the stale `46c2519`/old dirty C10 tree or parallel callback writers. Preserve C05 signed raw-byte changes; no intermediate deploy. CB10 now owns callback/backend/helper amendments; C11's `convex/voice.ts` scope remains final obsolete `markDialed` removal only.

| Cohort / security finding | Observable acceptance for Main's actual union verification |
|---------------------------|-----------------------------------------------------------|
| CB10-core / SEC-OUTBOUND-01 | Real Convex execution creates terminal A then B, and live A at the exact two-hour admission boundary then B. Delayed A bridge/bind/finish via explicit claim or historical provider ID changes neither row, B's clock, `meeting.phoneCallId` nor scheduler; B remains open and a third claim refuses. Wrong-table/wrong-meeting/blank-present/conflicting/duplicated identities and multiattempt unknown-ID/identityless events fail atomically without latest fallback. |
| CB10-core / SEC-OUTBOUND-02 | Concurrent/repeated same-attempt bridges/binds authorize one live owner/session; no live→bridging downgrade, timestamp refresh or ownership replacement. Same-xAI bind returns duplicate and does no work; different xAI rejects. Same terminal finish is a no-write/no-scheduler duplicate, opposite terminal finish rejects, terminal never revives. |
| CB10-core / legacy/SMS | Keep genuine meeting-only finish and unique legacy bridge/bind fixtures, not IDs inserted everywhere. Preserve quiet-hours 08:00 defer, allowed immediate send, failed no-send and deleted-meeting no-send tests. Unique legacy live older than two hours may end and schedule once; duplicate/stale/ambiguous callbacks schedule nothing. Admission age is not completion authorization. |
| CB10-core / helper signatures | Inspect real generated Twilio form Url, canonical meeting-only/new meeting+claim signing URL, encoded claim/SIP XML escaping and incoming case-insensitive identity headers. Keep actual fifth RuntimeConfig; append sixth claimId and require nonblank successful SID. Preserve native legacy helper return shape on header omission; do not use arity/option-echo/source-string/copy/nonempty assertions as proof. |
| CB11-callback-routes / signed TwiML | Real legacy meeting-only signature still bridges an unambiguous attempt and emits resolved claim in SIP; real new claim-bearing signature verifies exactly once. Tampered claim with old signature is 401/no mutation, not legacy retry. Wrong claim/CallSid conflict, negative/thrown/malformed bridge or `bridge:false` gives Hangup XML 200/no SIP. |
| CB11-callback-routes / signed xAI | Real signed legacy/new-header input binds through actual Convex where isolation is claimed. Bad signature/overflow/stale or ambiguous identity/negative/thrown/malformed/duplicate bind starts no session, bearer lookup, tools, fallback or cleanup. Hold session A, admit B through terminal/exact-two-hour policy, then finish A through all applicable cleanup paths: captured claimId+xaiCallId preserves B/phone ownership/scheduler. Assert observable state and session counts, not only argument forwarding. |
| CB11-callback-routes / fallback/raw bytes | Genuine OAuth failure→API-key fallback stays on one bound identity. Config/no-bearer, isolation failure, orchestrator success/error and after-fallback cleanup all carry the same resolved IDs; repeated cleanup is idempotent. Preserve C05 xAI 65536/TwiML 32768 exact/+1/chunked bounds, signed whitespace/newlines/escaping/BOM/split UTF-8, auth ordering, native ACK and XML behavior. |
| C11-final-cutover-amended / no second ring | Real route+Convex composition, not always-success claim mocks: provider stub accepts B, accepted settlement throws or resolves negative, advance beyond old fifteen-minute deadline and inject stale A callbacks; another request remains 409/open with no second provider invocation for B or release. Keep exact two-hour policy separately stated, not lifetime exactly-once. |
| C11-final-cutover-amended / protocol and cleanup | Actual claimId drives provider query/SIP metadata and exact settlement. Accepted confirmed 200 versus unconfirmed 202 pending; unknown 0/5xx/2xx without usable SID 502 remains pending, no release/redial. Checked definite/config failure handles negative/thrown settlement honestly. Keep auth 401 before read, 8192 exact/+1/chunked/understated header-independent JSON, malformed/native-true consent 422, domain 409/config 503 and STOP/quiet/YES gates. Remove sole old route RPC/export together with no shim. |
| C11-final-cutover-amended / runbook | Established `MEETINGS-SETUP.md` documents durable claims, 202, body budgets, exact meeting+claim and authoritative provider evidence, Twilio/xAI namespace distinction, ambiguous legacy fail-closed behavior and unverified live header forwarding. No blind retry/backfill/timer reclaim or unsupported operator release of accepted evidence. |

Source review produced two **MAJOR open** A10 findings, not a gate verdict: `SEC-OUTBOUND-01` and `SEC-OUTBOUND-02` remain open until final actual remediation proof and A10 re-review. Live claim-header forwarding is unverified and may fail closed for ambiguous history. No schema/index/dependency/provider endpoint or automatic reconciliation worker is introduced. All specialists remain prohibited from checks/build/lint/format/smoke/commits/provider calls; Main verifies the full joined source, current hooks and final evidence. Preserve original 89 dispositions/nine concrete-open audit findings and all phase-35/external acceptance holds.

## Runtime Floor and Stage Test Readiness Acceptance — Tpolicy31-provenance

Correlation `ut-mvvqwxsa-84f89805`. This new canonical interim docs task consumes actual A11 `local://ut-mvvqwxsa-84f89805-node-runtime-inspection.json`, parent `...-node24-runtime-proof.json` and A06 `...-stage-readiness-diagnosis.json`; it does not reopen old blocked final-evidence task or rerun summarized plans. Latest CONTEXT records the exact ready cohorts before implementation: **five existing runtime paths** (`package.json`, `package-lock.json`, `scripts/build.mjs`, `scripts/preflight.mjs`, `.github/workflows/ci.yml`) and **two existing stage spec paths** (`e2e/stage.spec.ts`, `e2e/case-study-stage.spec.ts`). Parent base is `0c67f7d` or a later actual handoff; no extra source/test/policy file or production-stage path is authorized.

| Boundary | Observable acceptance Main must record after owners land |
|----------|---------------------------------------------------------|
| Node metadata and bundle distinction | Root engine range and lock root agree on `^24.22.1`, bounded to major 24, without dependency churn/overrides. Actual process guard checks Node minimum 24.22.1 plus `process.versions.undici >=7.30.1` numerically; missing/malformed/prerelease/unsupported values fail honestly. Declared engines and userland Undici are not evidence that global fetch/native runtime was patched. |
| Guard entrypoints / refusal ordering | `node scripts/build.mjs --check-runtime` validates without dependency imports/build/deploy. Normal build rejects below-floor runtime before deployment-key read or children, retaining actual Convex production/preview behavior and log/exit handling. Preflight reuses the same guard via actual `process.execPath` and script-relative path before tsImport/dry-run preparation/children; no second policy or side-effect import. |
| Actual CI cache/policy | Preserve existing pinned setup-node action/major `24`, false/default check-latest, all pinned actions and Omega labels/read-only-cache policy; run guard after setup-node but before npm ci. Existing job `124214137075` actually selected cached 24.22.1; do not force uncached 24.22.2/26, cache redirects/writes or hosted/side runners. Next parent CI output must expose actual Node/bundled Undici observations without secrets. |
| Stage hit and retained scroll | Correct null hit-test semantics; use genuine native input intent at a real hit, never synthetic dispatch/test-only escape/pointermove-only release. Recompute desired/max scroll and require at least two consecutive retained later observations under existing 5000 ms helper deadline. Existing production startup pin and HUD selection remain unchanged. |
| Valid camera baseline / every share | Replace only the fixed initial sleep with full valid orbit/pitch/distance readiness under unchanged ENGINE_TIMEOUT; keep nullable pending parse and the satisfying sample. Stable top baseline then four original shares .25/.5/.75/1, different valid angle and screenshot hash at each, five distinct valid readings. No zero/empty fallback, CSS-only result or unguarded extra reread. Keep 20-second camera/pixel bounds and 120-second test limit. |
| HUD, security and reduced motion | Retain literal `Migrating <Plugin> hosts`, zero child elements/no plugin node, sec-4 opacity >=0.5, actual hover reticle lock, all layout/collision/bounds and variant/colour/still-frame/reduced-motion assertions and timeout values. No deleted/weakened assertion or timeout increase. |
| Original ping contract / unresolved cause | Retain final units-ok regex and 1250 ms deadline after helper repair. The seven-click normal-media sample is not last-click-relative proof of that deadline or historical full-suite causality. If still failing, Main captures actual click timing/hits/media/writer/frame/Anime clocks before any separately assigned production fix. No hud/spine/live edits, forced text, arbitrary waits, ping-anywhere/orbit-only/nonempty replacement or copied animation/source-string tests. |
| Deployed / human limitations | Vercel major selection is not deployed patch proof; build and function patches remain separately unknown. Published login SSR keys/phone Soon establish surface only, not auth/device/SMS acceptance. Preserve CAPTCHA off, phase-54/56 human items, wallets/Reown, site-wide 3D and all provider/owner allocation barriers. |

Historical CI/portable-runtime observations and static stage diagnosis are inputs, not current repaired-union results. Preserve authored SEO titles/brand/actual requirement scope: Google title advice creates no new global 60-character gate or bulk rewrite. Main alone runs focused original stage scenarios/guard verification and the final joined types/preflight/browser/review/security/lifecycle evidence. No specialist tests/build/lint/format/smoke/commits/providers, no new phase fingerprint/pass/security waiver, no phase-35 advance; original 89 dispositions/nine concrete-open findings and two A10 callback MAJORs are not closed by these unrelated repairs.


## Final Claim 3 — Acceptance Reconciliation, Not Plan Re-execution

Task `Tphase34-evidence`, correlation `ut-mvvqwxsa-84f89805`, final verification resume `34 --no-transition`. All four PLANs already have complete SUMMARYs; no task, harness implementation or source cohort is replayed. This addendum supersedes earlier future-proof/readiness annotations while preserving every original must-have, source/test cohort, serial ownership amendment and cross-phase requirement distinction.

| Existing acceptance scope | Actual current evidence / disposition |
|---------------------------|---------------------------------------|
| Original plan-04 frame start/stop, cue open/clamp/fallback/share-stop/legacy, camera error | Fresh f56 P3 cue **9/9**, exact scenarios traced in current VERIFICATION truths 1–17/32–33 and VALIDATION rows 4–14; no real Daily/Tavus payload claim. |
| Original caption/log held/clean/fully-held/blocked-echo/visitor and row identity | P1 room-events **29** and P3 speech **4/4** at both viewports; truths 18–28/34 and rows 15–18. All three render choke points/source-only held+interrupted/post-call/backstop limits remain explicit. |
| Original keyboard, resize, layout and shell faithfulness | Fresh P3 keyboard **12/12**, resize **11/11**, dictionary sweep **72**, integer errors **0**; Main actually viewed **144** new images in 12 labelled sheets plus 3 originals. Synthetic/real-device limits retained; no new formal UI score. |
| Original helper/session/map/provisioning/drift/env contracts from plans 01–03 | P1 identifies seven original suites: camera-deck 32, room-events 29, room-session 31, meetings 116, drift 35, env-example 3, tavus-pal-script 2. Call-scene-ai 16 and preflight 5 are separate support. Positive provisioning/create/reuse branch is source-backed, not exercised by offline dry-run. |
| Nine authorized lens-qualified repair behaviors | Joined-source full **196 files / 4027 PASS**, targeted **33/1243 PASS**, types/preflight/Convex/normal keyless build exit 0, lint 0 errors / 2 unchanged warnings and **68 local HTTP PASS** are parent proof at f56. Earlier MotionRuntime/BookingFlow targeted post-FE proofs remain separately scoped; fresh room72 is now also available. No baseline46c substitution or claim of 89 runtime fixes. |
| EH-2 / CB10→CB11→C11 security amendment | Source remediation and regression proof are supported; **SEC-OUTBOUND-01/02 remain formally OPEN** pending authorized closure. Live header forwarding is unverified; source design/two-hour admission is not lifetime exactly-once or cancellation proof. |
| Runtime-five / stage-two / separate docs OG | Parent's actual current runtime/build/repair and separately scoped stage/metadata evidence are recorded in existing VERIFICATION/CONTEXT. Engine metadata is not hosted function patch proof; no new global-fetch/production HUD workaround/title hard-60 gate. |

Full source-to-criterion record: VERIFICATION's **36 original truths** (18 automated / 12 mixed / 5 original source-only / 1 lifecycle gap), VALIDATION's **19 rows** (16 automated / 1 mixed / 2 source-only), immutable completed input `...-phase34-coverage-input-r2.json` SHA `83879b2968c0aa4138ba562ba4265ddb089b7149cc226cc0d04a22688349b1ae`, and actual A10 R1 assessment SHA `2a2a0188189acd3bce04804ec0658ce9e2eed7854a4320ea2de4bfb5cfb3605c`. A 61-path coverage proposal includes tests/harness omitted by the historical 21-input binding; it is neither a new fingerprint nor 61 reviewed files/all-4027 branch coverage.

Actual A01 controller disposition closes only the existing UI **VIEW** route (`viewed_existing_closed`): UI-REVIEW/UI-SPEC remain untouched, historical 2026-10-13/cb7a15d/21-of-24 scores not refreshed. Code review is **NOT EXECUTED**; exact current integration scope is C1's A/M `c25a75b..f56f7f9` path list, not historical degraded582/missing paths or an empty-scope pass. REVIEW records the future explicit 39 non-planning paths and exact 12-harness-source supplemental scope; explicit `--files` excludes planning but not lockfiles. No `--auto`/`--fix`, fixer, unsigned GSD reviewer or fabricated PR result.

Current SECURITY is **draft / ASVS1 / block high / OPEN1** for unresolved whole-tree supply-chain/operator VEX accounting, not a new ordinary code defect. Seven declared mitigation controls are source-supported, four historical accepted risks **not renewed**. Immutable current 15-package/11-high/4-low recommendations are not formal VEX/native Sec PASS. Formal QA/runtime adapter E-CONTRACT, exact human-only isolation/worktree-base prerequisite, genuine current review and original CALL-04/DEV/live/device/provider/owner acceptance remain barriers. No new Manual-Only skip, approval, provider call or reserved allocation use.

All **89 dispositions** stay 4 shipped / 9 concrete / 26 duplicate-refuted / 49 optional deferred / 1 external provider-blocked query-key migration; no new milestone or invented requirement IDs. CAPTCHA off, wallets/Reown build gating, site-wide 3D, owner-deferred intake and four-video/one-audio allocation remain unchanged. Final docs are a truthful gap rollup: phase 34 remains the first blocking route, phase 35 HOLD, no phase completion, archive or human auto-approval.


## Wave 2 Unit 2A Addendum (2026-11-21, SPE-34646 / SPE-35597)

No new plan work was needed on this tree: per-criterion checks against the four ROADMAP Success Criteria and EC-01/EC-02 found the room-side behaviours already implemented and unit-pinned in `lib/camera-deck.ts`, `lib/room-events.ts`, and `components/draft/MingRoom.tsx` (file+line evidence in `aimee-34-04-SUMMARY.md` Unit 2A addendum, whose verifying commands the orchestrator runs). The only code change under this unit is inside the Unit 2A owned files: the PII-safe hop log in `app/api/tavus/webhook/route.ts` and `lib/tavus-tool-body.ts` now logs `err.name` only, plus two regression tests in their `*.test.ts`. Live remainder stays blocked: CALL04 (recording a real presentation payload), DEV-01..07, and live acceptance — the phase is not marked passed.
