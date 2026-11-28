---
phase: aimee-40-live-intro-call-and-email-round-trip
plan: aimee-40-04
name: Voice create/lookup classification and expiry gate (WR-01, WR-04, WR-05)
gap_closure: true
gap_fix_ids:
  - WR-01
  - WR-04
  - WR-05
type: execute
wave: 1
depends_on: []
files_modified:
  - convex/voice.ts
  - convex/voice.test.ts
  - convex/lib/draft.ts
  - lib/tavus-tool-body.ts
  - lib/tavus-tool-body.test.ts
  - app/api/tavus/tools/voice-followup/route.ts
  - app/api/tavus/tools/voice-followup/route.test.ts
files:
  - convex/voice.ts
  - convex/voice.test.ts
  - convex/lib/draft.ts
  - lib/tavus-tool-body.ts
  - lib/tavus-tool-body.test.ts
  - app/api/tavus/tools/voice-followup/route.ts
  - app/api/tavus/tools/voice-followup/route.test.ts
tests:
  - convex/voice.test.ts
  - lib/tavus-tool-body.test.ts
  - app/api/tavus/tools/voice-followup/route.test.ts
autonomous: true
requirements:
  - CALL-05
must_haves:
  truths:
    - A stale-card consent on an expired meeting creates no Tavus room and spends no allocation, per WR-04 pre-live gate and D-01.
    - A Tavus 429 on voice create is retry-safe (lease kept, no uncertain marker) with a peer "try again in a moment" message, not a definitive failure, per WR-01.
    - A Tavus 402 on voice create releases the lease and emits a loud billing log so the owner learns the account cannot create rooms, per WR-01.
    - A definitive lookup failure (401/403/no-url) releases the claim with a loud lookup log instead of pending forever, per WR-05; transport/timeout/truncation stays uncertain.
  artifacts:
    - convex/voice.ts exports the expiry grace and claim state, classifies create 429/402 and lookup definitive vs uncertain, and rethrows typed tavus_rate_limited / tavus_billing.
    - convex/lib/draft.ts SAY carries the rate-limited and expired peer strings; lib/tavus-tool-body.ts forwards only allowlisted typed errors; app/api/tavus/tools/voice-followup/route.ts maps them to the matching say.
    - convex/voice.test.ts, lib/tavus-tool-body.test.ts and app/api/tavus/tools/voice-followup/route.test.ts pin each classification branch.
  key_links:
    - claimVoice expired short-circuit to startVoice no-create: the lease must never be written for an expired meeting, otherwise a later retry still burns allocation.
    - startVoice typed rethrow to loadTool allowlist to voice-followup say mapping: the peer message must follow the typed code, not the raw provider detail.
---

<objective>
Close the three voice-path review WARNINGs (WR-01 create 402/429 classification, WR-04 expired-meeting allocation spend, WR-05 deterministic lookup wedge) as one sequential file-disjoint unit so the owner live session can run without burning reserved allocation on stale cards or mistaking a billing/rate-limit failure for a peer-definitive failure. Purpose: the Tavus voice room is the metered leg of CALL-05; every wrong classification either spends allocation or wedges the feature with success-shaped messaging (aimee-40-REVIEW.md WR-01/WR-04/WR-05, aimee-40-REVIEW-DISPOSITION.md fix-planner-owned rows). Output: typed classification in convex/voice.ts, peer mapping in voice-followup, and targeted mocked tests per branch.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/REQUIREMENTS.md
@.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-CONTEXT.md
@.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-REVIEW.md
@.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-REVIEW-DISPOSITION.md
@convex/voice.ts
@convex/lib/tavus.ts
@lib/tavus-tool-body.ts
@app/api/tavus/tools/voice-followup/route.ts
@convex/lib/draft.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: WR-04 expiry gate before claim (expired meeting creates nothing)</name>
  <files>convex/voice.ts, convex/voice.test.ts, app/api/tavus/tools/voice-followup/route.ts, app/api/tavus/tools/voice-followup/route.test.ts, convex/lib/draft.ts</files>
  <read_first>REVIEW WR-04 (voice.ts maxSeconds 600s floor opens a 10-minute room for ended meetings) and DISPOSITION pre-live gate; CONTEXT D-01 single-session allocation sanction and D-07 no allocation-spending retry without the owner; current claimVoice handler writes voiceClaimedAt before returning claimed and startVoice computes seconds from maxSeconds with a 600s floor; VOICE_LEASE_MS is 90_000 in convex/voice.ts; voice-followup route currently maps consent to voiceConsent and any non-ok value to missing, with no expired branch; SAY in convex/lib/draft.ts has voiceFailed and voicePending but no expired or rate-limited entry.</read_first>
  <action>Define an exported grace constant for the expiry window (10 minutes, named VOICE_EXPIRED_GRACE_MS or equivalent) and extend the Claim type with an expired state. In claimVoice, after the missing and open checks and before the pending and claim writes, return the expired state when the meeting end plus the grace is in the past; never write voiceClaimedAt on that path. In startVoice, return the expired non-ok result before computing seconds, saving, or calling findRoom and startConsentedVoice. Add the expired peer string to SAY (audio-only voice-room framing, meeting already ended, no phone promise, brand-safe per D-06) and map the expired reason in the voice-followup route to that string ahead of the generic missing branch, keeping the consent, timedOut pending, duplicate and ready branches unchanged. Do not lower the 600s floor for live or in-grace meetings; the floor is intentional for the audio-only follow-up once the meeting is still live, and expired meetings never reach maxSeconds after this gate. Extend the voice.test.ts fetch stub with an expired-meeting seed (a meeting whose end is more than the grace in the past) and assert no POST create is made, no lease or uncertain field is written, and the result is the expired reason; extend the voice-followup route test so a startVoice result with the expired reason speaks the new expired string. Follow the existing convex-test seed and stub patterns in voice.test.ts and the existing SAY import pattern in the route test; touch no other voice behavior.</action>
  <acceptance_criteria>An expired meeting returns the expired reason with zero Tavus creates and no claim written; a live meeting still opens the room with the 600s floor; the expired peer string is spoken only for the expired reason.</acceptance_criteria>
  <verify>
    <automated>PATH="$HOME/.local/node24/bin:$PATH" npx vitest run convex/voice.test.ts app/api/tavus/tools/voice-followup/route.test.ts</automated>
    <fails_when>Either file exits non-zero, or the expired-meeting test does not run (create count is not asserted zero).</fails_when>
  </verify>
  <done>WR-04 closed: stale cards cannot spend allocation; live voice rooms are unchanged.</done>
</task>

<task type="auto">
  <name>Task 2: WR-01 create-error classification 429 keep-lease and 402 release-plus-billing-log</name>
  <files>convex/voice.ts, convex/voice.test.ts, lib/tavus-tool-body.ts, lib/tavus-tool-body.test.ts, app/api/tavus/tools/voice-followup/route.ts, app/api/tavus/tools/voice-followup/route.test.ts, convex/lib/draft.ts</files>
  <read_first>REVIEW WR-01 (startConsentedVoice throws tavus_${status} with optional provider detail, and startVoice treats every non-timeout create error as definitive) and DISPOSITION tavus_429 keep-lease plus typed rethrow while tavus_402 releases plus loud billing log; current startVoice catch uses phase lookup flag plus exact tavus_timeout equality for the ambiguous branch and releases otherwise; loadTool in lib/tavus-tool-body.ts currently returns only the timedOut flag while the log carries the error name; SAY has voiceFailed but no rate-limited entry; voice.test.ts stub supports ok, timeout and http 400 create modes with posts counting only POST creates.</read_first>
  <action>Classify by status prefix so the optional provider detail after the colon cannot defeat the match. On a create-phase 429, keep the lease without marking uncertain (no room exists, so the next attempt after the lease may retry) and rethrow a typed rate-limited error. On a create-phase 402, release the claim with the existing compare-and-clear release and rethrow a typed billing error, emitting a loud billing log that carries only the typed code and no provider detail or meeting field. Leave the timeout create path marking uncertain and the other create 4xx definitive release unchanged, except that the definitive branch must not swallow the two new typed codes. Export the two typed code strings as single-source constants from convex/lib/tavus.ts or convex/voice.ts and import them wherever they are matched; do not redefine the strings in multiple files. Extend loadTool to forward an allowlisted typed error only: extract the code token from the error message, and return it only when it exactly matches one of the two typed codes, otherwise omit it, keeping the existing timedOut boolean and the name-only log behavior so other tools are unaffected. Add the rate-limited peer string to SAY (brief busy retry framing, audio-only, no time promise) and map it in the voice-followup route ahead of the generic failure branch so a rate-limited attempt speaks the retry string while a billing attempt keeps the generic failure string (billing detail stays server/log-side only). Extend the voice.test.ts stub with 429 and 402 create modes and assert: 429 keeps the claim, leaves the uncertain field unset, and rejects with the typed rate-limited code; 402 clears the claim, leaves the uncertain field unset, and rejects with the typed billing code. Extend the loadTool test for the allowlist (typed codes pass through, a generic error omits the field, provider detail never appears in the returned object or the log) and the voice-followup route test for the rate-limited speak mapping and the billing generic-failure mapping. Keep all log shapes name/code-only and touch no other tool route.</action>
  <acceptance_criteria>Create 429 is retry-safe with a retry peer message and no uncertain marker; create 402 is released with a billing code log and the generic peer message; other create failures behave as before.</acceptance_criteria>
  <verify>
    <automated>PATH="$HOME/.local/node24/bin:$PATH" npx vitest run convex/voice.test.ts lib/tavus-tool-body.test.ts app/api/tavus/tools/voice-followup/route.test.ts</automated>
    <fails_when>Any file exits non-zero, or the 429 and 402 branch assertions are missing (claim and uncertain-field states are not both asserted).</fails_when>
  </verify>
  <done>WR-01 closed: 429/402 voice classification matches the Twilio-side contract with typed rethrows and peer-safe messages.</done>
</task>

<task type="auto">
  <name>Task 3: WR-05 lookup-error split definitive release vs uncertain transport</name>
  <files>convex/voice.ts, convex/voice.test.ts</files>
  <read_first>REVIEW WR-05 (a deterministic lookup 401 wedges every later attempt behind voiceUncertainAt with success-shaped pending messaging) and DISPOSITION definitive auth/shape versus transport split; current findRoom throws tavus_lookup_timeout, tavus_lookup_truncated, tavus_lookup_${status} and tavus_lookup_no_url, and the lookup-phase catch always marks uncertain; voice.test.ts already has a lookup-failure test with listStatus 500 asserting posts stays 1 and uncertain is set, plus expireLease helper for lease-lapsed retries.</read_first>
  <action>Split only the lookup phase. Treat the 401 lookup status, the 403 lookup status and the no-url shape failure as definitive: release the claim with the existing compare-and-clear release, emit a loud lookup log carrying only the lookup code (no provider detail, address, or meeting field), and rethrow the original lookup error so the caller sees a failure rather than pending. Treat timeout, truncated, 429, 5xx lookup statuses and transport throws as uncertain exactly as today: mark uncertain, keep the claim, and rethrow. Do not change the create-phase classification from Task 2; the lookup split only refines the phase lookup branch so the existing 500 lookup test keeps passing. Extend voice.test.ts with one definitive-lookup test per status class (401, 403, no-url) asserting the claim is cleared, the uncertain field stays unset, no further create is made in that attempt, and the next attempt is not answered pending; extend or keep the existing uncertain test for 500 so both sides of the split are pinned. Reuse the existing listStatus stub and expireLease helper; do not add new provider mocking or env requirements.</action>
  <acceptance_criteria>Definitive lookup failures release and log loudly instead of pending; transport lookup failures stay uncertain; no second paid create is made on any lookup failure.</acceptance_criteria>
  <verify>
    <automated>PATH="$HOME/.local/node24/bin:$PATH" npx vitest run convex/voice.test.ts</automated>
    <fails_when>The file exits non-zero, or either the definitive-release or the uncertain-transport assertion is missing.</fails_when>
  </verify>
  <done>WR-05 closed: deterministic lookup failures no longer wedge voice behind voiceUncertainAt with success-shaped messaging.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Stale card link → Tavus create | An expired meeting consent must not cross into a paid room create |
| Provider error detail → logs / peer say | Provider-shaped detail must stop at the authenticated caller; only typed codes cross |
| Voice claim lease → duplicate create | Keep/release decisions must preserve the one-room invariant |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-40-04-01 | Denial of service | startVoice on expired meeting | high | mitigate | WR-04 expired short-circuit before any claim/write/create; tests assert zero creates and no claim for expired seeds |
| T-40-04-02 | Information disclosure | typed-error forwarding in loadTool | medium | mitigate | Allowlist-only forwarding of the two typed codes; provider detail and meeting fields never returned or logged; tests assert detail absence |
| T-40-04-03 | Denial of service | 429 hammering a rate-limited account | medium | mitigate | WR-01 429 keeps the lease so a retry waits for lease lapse; peer retry string invites a moment's pause, not an immediate hammer |
| T-40-04-04 | Denial of service | deterministic lookup wedge | medium | mitigate | WR-05 definitive lookup releases and logs loudly so the owner learns the key is wrong instead of silent inertness |
| T-40-04-05 | Spoofing | wrong status-prefix match swallowing definitive failures | low | mitigate | Prefix match on the exact status token before the optional detail colon; 429/402 branches sit ahead of the generic definitive branch in Task 2 order |
</threat_model>

<verification>
Executor checks: expired path creates nothing and writes no claim (Task 1); 429 keep-lease without uncertain and 402 release with billing log plus peer mapping (Task 2); definitive lookup release versus uncertain transport (Task 3). Targeted suites only; no live call, no Tavus request, no booking, no email. Owner-gated residuals are not planned here: allocation spend decision, two-email A/B setup, one live session, and inbox checks remain per D-01/D-02/D-04 and resume with /gsd-verify-work 40 after this plan lands (WR-04 must land before that session per DISPOSITION).
</verification>

<success_criteria>
WR-01, WR-04 and WR-05 have passing targeted tests per branch; no other voice behavior changes; peer say stays brand-safe (D-06); zero allocation spent.
</success_criteria>

<output>
Create `.planning/milestones/v2.2-phases/aimee-40-live-intro-call-and-email-round-trip/aimee-40-04-SUMMARY.md` when done
</output>
