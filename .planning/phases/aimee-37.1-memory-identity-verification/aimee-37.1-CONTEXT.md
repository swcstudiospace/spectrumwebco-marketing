# Phase 37.1: Memory Identity Verification - Context

**Gathered:** 2026-10-13
**Status:** Ready for planning
**Mode:** Orchestrator-written. Discuss was skipped via `workflow.skip_discuss`. The owner chose "Verify through the emailed link" (2026-10-13) in answer to the Greptile P1 on PR #30 (comment 4255394097, `convex/memory.ts:31`).

<domain>
## Phase Boundary

Call memory identifies a visitor by `participantTag(meeting.email)`. That covers Tavus native memory through `participant_tags`, the Hindsight writer added in phase 35, and the recall tool.

The booking email is typed and never verified. A fresh booking returns its own join link (`cardUrl`) in the JSON reply. So anyone who books with another person's email can join a call that carries that person's memory tag and ask Ming what she remembers.

This phase makes memory trust a meeting only after the visitor proves they own its email, by joining through the link that only that email received.

In scope: code, tests and docs in this repo.
- A per-meeting secret email key.
- The key carried only in visitor emails' meeting links.
- `joinRoom` verification and a persisted verified mark.
- Memory gates on Tavus `participant_tags` (room and consented voice), the Hindsight writer and recall.
- The room page reading and clearing the key.
- MEETINGS-SETUP and Ming's knowledge base.

Out of scope:
- verifying email before a booking is accepted;
- changing who receives `cardUrl`;
- per-visitor Hindsight banks (LATER-04);
- re-keying past memories;
- any provider write or live call.
</domain>

<decisions>
## Implementation Decisions

### The key
- **D-01:** Each meeting gets a random 32-hex `emailKey` when the meeting row is created, generated the same way `cardToken` is. It is never rotated. A repeat booking reuses its meeting's key.
- **D-02:** The meeting row gains `emailKey?: string` and `emailVerifiedAt?: number`. Both are optional, so the schema needs no migration. Legacy rows have neither and stay unverified forever (fail closed). The key is stored raw, like `cardToken`, because the repeat-booking resend must rebuild the same link from `book`'s return without rotating the key, which a hash cannot do (amended after pattern mapping). Comparison is constant-time. The key never reaches a log line, an error body, a validator error, or any client other than through the visitor's invitation email.

### Where the key travels
- **D-03:** The key travels only inside the URL fragment of the meeting link, as `/meeting/<cardToken>#k=<emailKey>`, and only in the visitor's invitation email that the booking route sends to the booking's own address. That covers both the fresh booking and the repeat-booking resend. The in-call `MeetingCardLink` email (`mailCardLink`) stays plain (amended after research, Open Question 2). The fragment never reaches a server, an access log or a referrer.
- **D-04:** The key is NEVER in:
  - the booking JSON reply (`cardUrl` stays plain, so the booking page's Join now opens an unverified call);
  - any SMS text, including the meeting-link text sent after YES (a confirmed phone proves the phone, not the email);
  - the owner's notification or recap emails;
  - calendar invites or ICS attachments;
  - push or webhook payloads;
  - logs;
  - the attendee plan PDF email, which BCCs the owner.
  The plans must enumerate every place a meeting URL is built (the research inventory has 22 rows) and prove each one. In the booking route, the keyed visitor link and the plain `cardUrl` used by the reply and the ICS file are two separate values.

### Verification on join
- **D-05:** The room page reads `k` from `location.hash` and removes the fragment with `history.replaceState` before or at the join, so it is not bookmarked, shared or kept in history. It passes the value to `joinRoom` as `emailKey`. A malformed value is dropped; reading and parsing live in a small pure helper with unit tests.
- **D-06:** On every successful `joinRoom` path (new, rejoin, adopted), a presented key that matches marks `emailVerifiedAt = now` if it is unset. This is idempotent. On the new path, the mark lands before the Tavus conversation is created, so that conversation can carry memory tags. A missing or wrong key never fails or changes the join and never logs anything about the key. The join result does not echo the key.

### Memory gates (all fail closed)
- **D-07:** Room conversations send `participant_tags` only when memory is on (`memoryOff()` false) and the meeting is email-verified when the conversation is created. This applies to every creator: the summon inside `book`, the scheduled summon and its cron sweep, and `joinRoom`'s new and adopted paths. The gate fails closed (`verified !== true`), because `convex/` is not type-checked. A conversation created unverified keeps no tags for its whole life. A later verified rejoin reuses the existing conversation and never re-creates it.
  - Accepted consequence (amended after pattern mapping): the server summons the conversation before the visitor joins, inside `book` for Start now and about 60 s before start for scheduled calls. So native Tavus memory tags apply only when the visitor verified before the summon.
  - Cross-call recall therefore rests on Hindsight (D-09, D-10), which checks verification when it runs. CALL-07 still holds.
  - The owner is told this in the milestone report.
- **D-08:** The consented voice follow-up sends `participant_tags` only when memory is on and its originating meeting is email-verified.
- **D-09:** The Hindsight writer (`memory:notes` / `remember`) retains nothing unless the meeting is email-verified when the write runs. An impersonator's call therefore cannot plant notes under the victim's tag.
- **D-10:** `draft:visitorTag` returns null unless the meeting resolved from the conversation is email-verified. The recall route then answers its existing "no note" line. There is no new spoken copy and no log line.

### Copy and docs
- **D-11:** The booking flow is unchanged and the existing "We've emailed your video room link to {email}" stands. Every claim that memory carries across calls "with the same email" must stay true, so each one is amended to require the emailed link (amended after research, Open Question 3). The rule is: notes carry across calls the visitor joins from the link in their email.
  - **Booking page host copy (`lib/content.ts`):** the body's "keeps notes between calls booked with the same email address" becomes "keeps notes between calls you join from the link in your email". The point "Keeps notes between calls booked with the same email address" becomes "Keeps notes between calls you join from the link in your email".
  - **Confirmation email:** its matching fact says the same. Update the pinned fact in `lib/meeting-confirmed-email.test.ts` to the new wording.
  - **Ming's knowledge base:**
    - `docs/ming/21-privacy-memory-and-data.md` (the scope line and the spoken "Outcome" line) and `docs/ming/09-tools-slides-and-voice.md` (the `memory` paragraph) say notes carry across calls joined from the link in the visitor's email.
    - The spoken line becomes "I remember notes between our calls when you join from the link in your email, and I will say when I am using one."
    - Add one guarded line she may use when recall finds nothing: she keeps notes between calls only when the visitor joins from the link in their email.
    - Do not add a new `docs/ming` file, because the index count is pinned.
  - **PAL prompt and guardrail (`scripts/tavus-pal.mjs`):** "Notes carry across calls with the same email" becomes "Notes carry across calls joined from the emailed link", in both lines and in every profile that carries them. `npm run preflight` must still show both prompts under 5,000 tokens (meet sits at 4,987). If the meet prompt would exceed the budget, keep the guardrail change and report the prompt line to the orchestrator instead of trimming other prompt text.
  - **MEETINGS-SETUP (operator):** explains that memory works only for calls joined through the emailed link, the native-Tavus-tags consequence of D-07, and how CALL-07 is graded.
  - No price, date, effort or team size anywhere, and the brand says SI.
- **D-12:** Past memories are not re-keyed. The product has not launched; production holds only QA history.
- **D-13:** MEM-03 covers third-party page scripts.
  - `<Analytics/>` and `<SpeedInsights/>` in the root layout build event URLs from `location.href`, fragment included. Both get a `beforeSend` that strips the URL fragment from every event, through a small client wrapper, because the server layout cannot pass function props.
  - The key is also read and cleared as early as possible: in `LiveCompanionDraft`'s mount effect, before `MingRoom` mounts, guarded against React Strict Mode's double run.
  - The harness URL has no hash, so the harness only needs a rebuild.

### Claude's Discretion
- The exact helper names and file split. The key is stored raw (D-02).
- How the meeting page hands the key to `MingRoom` and `joinRoom`, following the existing pattern for the card token.
- Whether the harness join fixture needs an `emailKey` pass-through. The scenario counts stay as they are (sweep 72, resize 11, keyboard 12, cue 9, speech 4).
- Test placement, following the existing suites: convex-test for D-06 to D-10, route and lib suites for D-03 and D-04, and a unit suite for the fragment helper.

</decisions>

<code_context>
## Existing Code Insights

### Integration points to map (the researcher confirms exact sites)
- `convex/meetings.ts`: meeting creation in `create`/`book` (the `cardToken` generation pattern) and the repeat-booking branch.
- `convex/room.ts` `joinRoom` and `convex/lib/room.ts`: the new, rejoin and adopted paths, plus `roomAccess`.
- `convex/lib/tavus.ts`: `participantTag`, `memoryOff`, `startRoom` and `startConsentedVoice` (the `participant_tags` branches).
- `convex/memory.ts` (`notes`, `remember`) and `convex/draft.ts` (`visitorTag`).
- `lib/meetings.ts`: every mail builder that renders a meeting link, for the visitor and for the owner, plus the SMS link texts. `app/api/meetings/route.ts` builds the booking reply's `cardUrl`.
- The meeting page under `app/meeting/` and `components/draft/MingRoom.tsx`, which calls `joinRoom`.
- The phase-28 QA harness join fixture (`qa-harness/stubs/convex-react.ts`).

### Established patterns
- Convex code uses `./lib/fn` and `makeFunctionReference`, with no codegen.
- Env reads use the literal form `process.env.NAME?.trim()`.
- Tests prove behaviour, never source text.
- Logs carry ids and reasons only.

</code_context>

<specifics>
## Specific Ideas

- **The threat to close:** someone books with a victim's email, joins from the booking reply's `cardUrl`, and asks Ming what she remembers. After this phase that call has no memory tags, retains nothing and recalls nothing.
- **The owner's path:** the same person, joining through the emailed link of a later booking, gets recall of notes retained from their own earlier verified calls.

</specifics>

<deferred>
## Deferred Ideas

- Email verification before a booking is accepted, or hiding `cardUrl` from the booking reply: a larger product change, not requested.
- Per-visitor Hindsight banks (LATER-04).
- A new memory tag namespace that orphans past QA memories: unnecessary before launch.

</deferred>

---

*Phase: 37.1-memory-identity-verification*
*Context gathered: 2026-10-13*
