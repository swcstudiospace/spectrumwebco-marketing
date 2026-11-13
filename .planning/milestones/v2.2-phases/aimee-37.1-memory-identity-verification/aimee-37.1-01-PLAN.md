---
phase: aimee-37.1-memory-identity-verification
plan: aimee-37.1-01
type: execute
wave: 1
depends_on: []
files_modified:
  - convex/schema.ts
  - convex/meetings.ts
  - convex/room.ts
  - convex/lib/room.ts
  - convex/lib/tavus.ts
  - convex/voice.ts
  - convex/memory.ts
  - convex/draft.ts
  - convex/lib/draft.ts
  - convex/lib/room.test.ts
  - convex/lib/tavus.test.ts
  - convex/lib/draft.test.ts
  - convex/meetings.test.ts
  - convex/memory.test.ts
  - convex/draft.test.ts
autonomous: true
requirements:
  - MEM-01
  - MEM-02
must_haves:
  truths:
    - Booking returns a 32-hex emailKey distinct from cardToken, a repeat returns the same key, and a legacy repeat stays keyless, per D-01 and D-02.
    - Joining with the emailed key sets emailVerifiedAt on the new, rejoin and adopted paths without changing the join result, while a missing, wrong or malformed key joins identically and marks nothing, per D-06.
    - A verified new-path join creates its Tavus conversation with participant_tags, while an unverified join, an unverified summon and an unverified voice follow-up create theirs without the tags field, per D-07 and D-08.
    - The Hindsight writer retains nothing for an unverified meeting and visitorTag resolves null for one, so recall answers its existing no-note line, per D-09 and D-10.
    - Blocked, pending and missing joins never mark, a second verified join keeps the first timestamp, and no log or error body carries the key, per D-06.
    - Public token queries never return emailKey or emailVerifiedAt, per D-02.
  artifacts:
    - convex/schema.ts carries optional emailKey and emailVerifiedAt after cardToken with fail-closed comments.
    - convex/lib/room.ts carries EMAIL_KEY and a boolean emailKeyMatches that shape-checks both sides before the XOR loop and never throws.
    - convex/room.ts carries the emailKey arg on claimRoom and joinRoom, the claim-side mark on open and claimed only, and Brief.verified, with JoinResult byte-identical.
    - convex/meetings.ts mints emailKey at insert only, returns it from book, types both MeetingDoc fields, and passes verified from the fresh summon row.
    - convex/lib/tavus.ts gates both participant_tags spreads on verified === true behind memoryOff, and convex/voice.ts carries verified from claimVoice.
    - convex/memory.ts notes and convex/draft.ts visitorTag return null without a numeric emailVerifiedAt and log nothing new.
    - convex/lib/draft.ts carries emailCardPath beside cardPath with its own shape literal and no import of ./room.
  key_links:
    - emailKeyMatches agreement between the lib unit tests and the claim-side mark.
    - claimRoom mark ordering before startRoom on the new path, so the single Tavus body carries tags.
    - summon verified flag from the fresh row, closing the summon-created conversation gap.
    - emailCardPath consumed by plan 02 for the visitor mail link.
---

<objective>
Build the Convex half of memory identity verification: the per-meeting email key, the claim-side verification mark, and the fail-closed memory gates on Tavus tags, the Hindsight writer and recall. Purpose: close the Greptile P1 so a visitor who books with someone else's email joins an untagged call that retains and recalls nothing, while the emailed-link join verifies the meeting. Output: the schema fields, the key helpers, the gated creators and queries, the keyed-link builder, and the extended convex-test suites.
</objective>

<execution_context>
@~/.claude/gsd-core/workflows/execute-plan.md
@~/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-CONTEXT.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-RESEARCH.md
@.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-PATTERNS.md
@convex/schema.ts
@convex/meetings.ts
@convex/room.ts
@convex/lib/room.ts
@convex/lib/tavus.ts
</context>

<tasks>

<task type="tracer">
  <name>Task 1: Key mint, claim-side mark and tags on the new path</name>
  <files>convex/schema.ts, convex/meetings.ts, convex/lib/room.ts, convex/room.ts, convex/lib/tavus.ts, convex/meetings.test.ts</files>
  <read_first>CONTEXT D-01, D-02 and D-06 lock insert-only raw-key storage, the claim-side idempotent mark and the silent wrong-key join; RESEARCH Q5, Pattern 1 and Pattern 2 give the verbatim insert, book-return and claim shapes; PATTERNS convex/schema.ts, convex/meetings.ts, convex/room.ts and convex/lib/room.ts analogs give the exact anchors, the guard XOR loop to copy as a boolean, and the Brief type copies</read_first>
  <action>Add emailKey as v.optional of v.string and emailVerifiedAt as v.optional of v.number right after cardToken in convex/schema.ts, each with a one-line comment that legacy rows read as unverified and fail closed. In convex/lib/room.ts add the EMAIL_KEY 32-hex literal and a boolean emailKeyMatches of stored and presented that returns false unless both match the shape, then runs the repo XOR loop and returns diff equals zero, never throwing and importing nothing beyond the existing ./draft import. In convex/meetings.ts call newToken a second time for emailKey at the create insert only, never on the repeat branch where a legacy same row stays keyless, return emailKey as final emailKey or empty string from book, and add both optional fields to the hand-written MeetingDoc after cardToken, leaving CreateArgs and the create validator untouched. In convex/room.ts widen claimRoom and joinRoom args with emailKey as v.optional of v.string, forward it through the claimRoom ref type, compute proven once with emailKeyMatches, patch emailVerifiedAt to now on the open branch and fold it into the existing claimed-branch patch only when proven and unset, add verified boolean to Brief as proven or a numeric emailVerifiedAt, pass verified into the new-path startRoom visit, and change no return shape so JoinResult stays byte-identical. In convex/lib/tavus.ts add verified as optional boolean to Visit with a one-line comment that absent means unverified so no tags, and gate only the startRoom spread on memoryOff or verified not strictly true, leaving startConsentedVoice for task 3. In convex/meetings.test.ts add emailKey to the Booked and Doc helper types, delete TAVUS_MEMORY in the suite beforeEach beside the existing HINDSIGHT deletes, and add tracer cases in the browser-room suite proving book returns a 32-hex emailKey distinct from cardToken, a new-path join with the key sets emailVerifiedAt with participant_tags length 1 on the single Tavus body, and a keyless join returns the identical toEqual result with no tags field and emailVerifiedAt unset.</action>
  <acceptance_criteria>A fresh booking mints a key its repeat reuses while a legacy repeat stays keyless; one keyed new-path join verifies the meeting before the single Tavus create carries tags; the keyless join is result-identical and untagged; no touched return shape changes.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/meetings.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>The end-to-end verified join on one path works: key mint, claim-side mark, tags on the created conversation.</done>
</task>

<task type="auto">
  <name>Task 2: Three-path verification, repeat semantics and leak pins</name>
  <files>convex/meetings.test.ts</files>
  <read_first>CONTEXT D-06 locks the rejoin and adopted marks, idempotency, the never-mark paths and the no-log rule; RESEARCH Q2 and Pitfall 5 give the open versus claimed placement and the adopted race shape; PATTERNS convex/meetings.test.ts three-path analog at 1809-1845 plus the flipped 1576 assertion and the log-leak spy style</read_first>
  <action>Extend the browser-room suite with one case per path and rule, following the existing new, rejoin and adopted structure with a second booking on a different email and slot, tavusHangs for the uncertain create, roomList for the marker and fake timers for idempotency. Prove a rejoin with the key after an unverified create marks verified while creating nothing further with the original body tagless; an adopted join with the key marks verified; a second correct join keeps the first emailVerifiedAt; early, over and pending joins with the key never mark; wrong, malformed and missing keys return toEqual-identical results with emailVerifiedAt unset; and a console error spy around a failing create stringified contains no key. Resolve the flipped 1576 tags assertion by passing the key into that join and add the keyless no-tags case beside it. Add repeat cases proving a repeat returns the same emailKey, a stranger's booking gets a different key, and a legacy row seeded without a key stays keyless on repeat and never verifies for any presented key. Add public-query absence cases proving roomInfo and buildPlanForToken results stringified contain neither the key nor emailVerifiedAt.</action>
  <acceptance_criteria>All three successful paths mark idempotently with identical join results; no unsuccessful path marks; repeats reuse, legacy rows stay unverifiable, strangers differ; public queries leak neither field; logs leak nothing.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/meetings.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>Join verification fully pinned including the summon-then-rejoin shape the owner path relies on.</done>
</task>

<task type="auto">
  <name>Task 3: Summon, voice, writer, recall gates and the link builder</name>
  <files>convex/meetings.ts, convex/voice.ts, convex/memory.ts, convex/draft.ts, convex/lib/draft.ts, convex/lib/room.test.ts, convex/lib/tavus.test.ts, convex/lib/draft.test.ts, convex/memory.test.ts, convex/draft.test.ts, convex/meetings.test.ts</files>
  <read_first>CONTEXT D-07, D-08, D-09 and D-10 lock the summon gate with its accepted native-tags consequence, the voice gate, the write-time writer gate and the silent recall null; RESEARCH Q3, Q4, Pattern 4 and Pitfalls 1, 3 and 9 give the three caller sites, the fail-closed verified check, the existing tests that flip, and the no-second-create proof; PATTERNS voice, memory, draft, lib/draft, lib/tavus.test, memory.test and draft.test analogs give the verbatim gate lines, the fixture seeds and the builder placement with its import-cycle warning</read_first>
  <action>In convex/meetings.ts pass verified as a numeric emailVerifiedAt check on the fresh claimSummon row into the summonMeeting startRoom call. In convex/lib/tavus.ts gate the startConsentedVoice spread the same way as startRoom. In convex/voice.ts add verified boolean to the hand-written Meeting brief computed as a numeric emailVerifiedAt check in the claimed return and pass it into startConsentedVoice, never marking from the voice room. In convex/memory.ts notes add a numeric emailVerifiedAt early null after the email check with no new log line. In convex/draft.ts visitorTag widen the email check to also require a numeric emailVerifiedAt, leaving guard order, the recall route and contactForResource untouched so the seven-field contact shape test keeps passing. In convex/lib/draft.ts add emailCardPath of token and emailKey beside cardPath using an inline 32-hex literal, returning the plain cardPath for undefined, empty, uppercase or short keys and never emitting a query string, and do not import ./room. In convex/lib/room.test.ts add emailKeyMatches cases for an identical pair true, one character off false, undefined stored or presented false, uppercase, 31 and 33 character and k-prefixed false, and the same malformed string on both sides false. In convex/lib/tavus.test.ts rename both default-tags cases to verified meetings with verified true in the fixture, add per function an unverified case covering absent and false with no participant_tags key, and keep the memory-off case with verified true. In convex/lib/draft.test.ts add emailCardPath cases for a valid key ending in hash-k, the four invalid shapes returning exactly cardPath, and no question mark in any result. In convex/memory.test.ts add emailVerifiedAt now to the default seedMeeting so existing writer and round-trip cases keep proving the verified path, add an unverified seed case proving notes null with zero Hindsight fetches after tavusEvent plus scheduled drain, and extend the round trip with the impersonation case where an unverified meeting under the victim email retains nothing while the victim verified meeting still recalls its own notes. In convex/draft.test.ts add emailVerifiedAt now to seed and to the two tag-isolation inserts, add an unverified row returning null for both intro and voice ids, and keep the wrong-secret throw first. In convex/meetings.test.ts add the summon-gap pair proving book now mode creates tagless on an unverified row and tagged on a seeded-verified row, the verified rejoin of an untagged conversation creating nothing further, and the voice pair proving startVoice tagless unverified and tagged verified.</action>
  <acceptance_criteria>Every creator gates on an explicit verified flag that defaults to no tags; writer and recall fail closed at run time with no new logs; the builder keys only valid keys; every flipped existing assertion is updated with its unverified counterpart added; contactForResource and JoinResult shapes unchanged.</acceptance_criteria>
  <verify>
    <automated>npx vitest run convex/meetings.test.ts convex/memory.test.ts convex/draft.test.ts convex/lib/room.test.ts convex/lib/tavus.test.ts convex/lib/draft.test.ts</automated>
    <fails_when>non-zero exit, or the summary shows any failed test</fails_when>
  </verify>
  <done>All four memory surfaces gate on verification with the summon gap proven and the builder ready for plan 02.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Booker browser → meetings:book | Anyone can book with anyone else's email address and receive that booking's reply |
| Visitor browser → room:joinRoom | The cardToken link is a bearer capability; the emailKey fragment is the possession proof |
| Stored meetings rows → summon, writer, recall | Legacy keyless rows from QA history sit beside new keyed rows |

## STRIDE Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation Plan |
|-----------|----------|-----------|----------|-------------|-----------------|
| T-37.1-01 | Spoofing | Book with victim email, join from reply link | high | mitigate | Claim-side verification plus tags, writer and recall gates per D-06 to D-10; tasks 1 to 3 pin the untagged, unretained, unrecalled impersonator call |
| T-37.1-02 | Tampering | Impersonator call plants notes under victim tag | high | mitigate | Writer gate reads emailVerifiedAt at write time per D-09; residual mid-call victim verification accepted per Pitfall 4 and documented in plan 03 |
| T-37.1-03 | Elevation | Legacy rows made verifiable by backfill | medium | mitigate | Insert-only key with no repeat backfill per D-02; task 2 pins the keyless legacy repeat |
| T-37.1-04 | Information disclosure | Timing attack on the key compare | low | mitigate | Fixed-length shape pre-validation plus the repo XOR loop in boolean emailKeyMatches; task 3 pins malformed-pair false |
| T-37.1-05 | Tampering | npm installs | high | mitigate | No new dependency in this plan; package-legitimacy gate not triggered |
</threat_model>

<verification>
Targeted tests the executor runs: npx vitest run convex/meetings.test.ts after task 1, npx vitest run convex/meetings.test.ts after task 2, npx vitest run convex/meetings.test.ts convex/memory.test.ts convex/draft.test.ts convex/lib/room.test.ts convex/lib/tavus.test.ts convex/lib/draft.test.ts after task 3. The orchestrator runs tsc, lint, the full suite and build between waves; the executor never runs gates.
</verification>

<success_criteria>
Key minted once and returned for mail; claim-side idempotent mark on every successful path; tags only for verified creates including the summon; writer and recall fail closed; repeats reuse while legacy rows stay unverifiable; public queries and logs leak nothing; all touched convex suites green.
</success_criteria>

<output>
Create `.planning/phases/aimee-37.1-memory-identity-verification/aimee-37.1-01-SUMMARY.md` when done
</output>

## Artifacts this phase produces

- convex/schema.ts (modified): optional emailKey and emailVerifiedAt after cardToken.
- convex/meetings.ts (modified): insert-only key, book return, MeetingDoc fields, summon verified flag.
- convex/room.ts (modified): emailKey args, claim-side mark, Brief.verified, unchanged JoinResult.
- convex/lib/room.ts (modified): EMAIL_KEY plus boolean emailKeyMatches.
- convex/lib/tavus.ts (modified): Visit.verified with both participant_tags spreads gated.
- convex/voice.ts (modified): claimVoice verified brief into startConsentedVoice.
- convex/memory.ts (modified): notes verification gate.
- convex/draft.ts (modified): visitorTag verification gate.
- convex/lib/draft.ts (modified): emailCardPath builder beside cardPath.
- Six convex test suites (modified): key, paths, gates, fixtures, builder and absence coverage.
- Interface consumed downstream: plan 02 imports emailCardPath from @/convex/lib/draft for the visitor mail and EMAIL_KEY from @/convex/lib/room for the fragment helper; no shared edits in the same wave.

## Hard boundaries

- No provider writes of any kind: Tavus, Resend, Hindsight and Daily stay behind the convex-test fetch stub.
- No mail, SMS, ICS or route edits in this plan; plan 02 owns every URL built or sent.
- No MeetingCardLink keying and no contactForResource change per amended D-03.
- No verified or key field on JoinResult, RoomInfo, publicCard or buildPlanForToken.
- No new dependency; no new env name in code or comments.
- No key or verification outcome in any log line, error body or validator echo; keep emailKey as v.optional of v.string.
- No price, date, effort or team size on any surface; the brand says SI never AI.
