# Review 27-CD: Owner BCC on Build Plan PDF (27-03) + Call Agenda & Confirmed Row (27-04)

**Scope:** `lib/email.ts`, `lib/mailers.tsx` (`mailBuildPlanPdf`), `lib/email.test.ts`,
`lib/mail-build-plan-pdf.test.ts`, `lib/resource-email.test.ts` (bcc assertions),
`lib/call-agenda.ts`, `components/draft/CallAgenda.tsx`, `components/draft/MingRoom.tsx`
(card prop + agenda wiring), `components/draft/LiveCompanionDraft.tsx` (CardData/ROWS/card pass-through),
`lib/call-agenda.test.ts`, `lib/call-agenda-view.test.ts`.
**Method:** full diff read against `88d4cd4..HEAD`, caller tracing (`sendAttendeePdf` in
`lib/meetings.ts`, `plan-pdf`/`pdf` kinds in `app/api/tavus/tools/send-resource/route.ts`),
contract check against `27-CONTEXT.md` fixed contracts and invariants. No files edited; no build/tests run (orchestrator-owned).

## Verdict

* **27-03 (bcc): no BLOCKER, no HIGH.** Transport, mailer, owner-equality, idempotency/replay and privacy all check out; two MEDIUM robustness notes below.
* **27-04 (agenda): one BLOCKER** — past-`endsAt` renders a negative (or zero) "About N minutes left" line next to "Call time over". Everything else (time maths core, wrap boundary, hydration of `narrow`, hooks, live-region scoping, layout flow, confirmed row) is sound with minor notes.

---

## BLOCKER

### B1: Past `endsAt` renders "About -N minutes left" (and "About 0 minutes left" at exactly `endsAt`)

**File:** `components/draft/CallAgenda.tsx:35-40`, rendered at `:94-105`
**Issue:** `buildCallAgenda` intentionally returns zero/negative `minutesLeft` past the end
(`lib/call-agenda.ts:24-25`, `Math.ceil((endsAt - now) / 60_000)`), with "phase covers it" as the
plan rationale — but `CallAgenda` renders the minutes line for *every* non-null `minutesLeft`,
including `over` phase. Concrete: `endsAt=NOW`, `now=NOW+60_001` → `phase="over"`,
`minutesLeft=-1` → screen shows "Call time over" **plus** "About -1 minutes left". At exactly
`now === endsAt`, `minutesLeft` is `-0` → "About 0 minutes left" beside "Wrap-up and playback"
(phase is `wrap` there because `lib/call-agenda.ts:28` uses strict `now > endsAt`). User-visible
wrong copy on the live call screen; the existing tests never exercise a past-`endsAt` render
(`call-agenda.test.ts` asserts `phase === "over"` but no test renders `CallAgenda` with an `over`
agenda, and `call-agenda-view.test.ts` has no `over`/negative case).
**Fix:** suppress the minutes line unless it is positive (keep the builder untouched per the plan
contract — the builder's negative value is fine as data):
```tsx
const minutes =
  agenda.minutesLeft === null || agenda.minutesLeft <= 0 || agenda.phase === "over"
    ? null
    : agenda.minutesLeft === 1
      ? "About 1 minute left"
      : `About ${agenda.minutesLeft} minutes left`;
```
Add a view test: `over` agenda with `endsAt < now` renders "Call time over", no "minutes left" /
"minute left" text.

---

## HIGH

**No HIGH findings.** Nothing reviewed risks data loss, auth bypass, privacy leak, or silent
wrong-send. (The closest candidate, B1, is user-visible wrong copy but bounded to the agenda card
and fixed by the one-line guard above, so it is BLOCKER rather than HIGH only in the sense that it
must not ship as-is; no HIGH-tier items remain.)

---

## MEDIUM

### M1: Owner-equality check does not normalise whitespace; whitespace-only owner passes the truthy guard

**File:** `lib/mailers.tsx:168-169`
**Issue:** `owner.toLowerCase() === visitor.email.toLowerCase()` misses
`visitor.email = "Owner@Example.Test "` (trailing space) → sends `to` a padded address *and*
an unnecessary `bcc`. Symmetrically, `CONTACT_TO_EMAIL = " "` is truthy, so `!owner` does not
catch it and Resend receives `bcc: [" "]` (rejected → whole send returns false → post-call
callers take the failure path and log, in-call callers report mail failure). Narrow edge —
owner address is server-controlled env — but the fix is one line.
**Fix:**
```tsx
const owner = ownerEmail().trim();
const skipBcc = !owner || owner.toLowerCase() === visitor.email.trim().toLowerCase();
```

### M2: `useNow(Date.now())` initializer can straddle a minute boundary between SSR and hydration

**File:** `components/draft/MingRoom.tsx:77-83` (pre-existing hook, new consumer: `:262-265`
`buildCallAgenda({ draft: card, endsAt: info?.endsAt ?? null, now })`)
**Issue:** Server HTML embeds minutes text from server clock; the client's first render uses the
client clock. If the two straddle a `Math.ceil` minute boundary (seconds of latency + unlucky
timing), hydration mismatches and React re-renders client-side. Self-heals on the next 20 s tick
and fires rarely, so MEDIUM at most — but this plan made a clock-derived string part of the
rendered tree where none existed before (previously `now` drove no text). Not introduced by this
plan's code per se; flagging so a fix lands with the B1 repair if cheap.
**Fix (optional):** render the minutes line only after mount (`const [mounted, setMounted] =
useState(false); useEffect(() => setMounted(true), []);` and `{mounted && minutes ? …}`), or
accept the rare mismatch — document the choice in the SUMMARY.

### M3: Whitespace-only `confirmed` (and any beat) renders an empty "You confirmed" row

**File:** `components/draft/LiveCompanionDraft.tsx:240-243`
**Issue:** `typeof value === "string" && value` treats `"   "` as present. Stored beats pass
through `cleanBeat` (trims; `convex/lib/draft.ts:101-106`), so whitespace-only values should not
persist in practice — defence-in-depth only. Shared with all pre-existing rows, so fix globally
or not at all.
**Fix:**
```tsx
return typeof value === "string" && value.trim() ? [{ label: row.label, value }] : [];
```

---

## INFO

### I1: Resend idempotency-key replay across the 27-03 rollout (no action)

`bcc` lives in the request body while the provider idempotency keys are unchanged
(`swc-build-plan-${meeting._id}` post-call; `resourceEmailKey(meeting.id, key)` in-call). Within
Resend's retention window a retry replays the *first* version's body, so a send claimed just
before deploy and retried just after could deliver without the owner copy (or vice versa). The
repo's own fetch mock already models same-key/different-body as 409 (`lib/resource-email.test.ts`
retained-body simulation), and the plan contract explicitly keeps idempotency behaviour
unchanged. One-shot per-meeting claims make this a deploy-window transient only. Recorded, not a
defect.

### I2: Agenda `null` (hidden) state is unreachable on the live path

`LiveSubscriber` always passes a defined `card` (`liveCard ?? initialCard`), and `buildCallAgenda`
returns non-null for any defined draft — so a fresh card shows "0 of 8 questions covered" from the
first render and the `agenda === null → null` branch (`CallAgenda.tsx:33`) only serves
`OfflineDraft`-adjacent/loading states. This matches the plan ("0-of-8 is meaningful data") and is
reasonable UX; noting only that the empty-state markup tests cover a branch production rarely hits.

### I3: Progressbar `aria-label` duplicates the live-region sentence

`components/draft/CallAgenda.tsx:45` (`aria-label={count}`) repeats the "N of 8 questions covered"
text also announced by the polite region (`:68-79`). Screen readers may voice the count twice when
focus lands on the progressbar as the count changes. Minor; if touched during B1, consider
`aria-label="Call progress"` or `aria-labelledby` to the eyebrow instead. Not required.

### I4 (checked, no finding): BCC privacy

`bcc` is envelope-hidden by Resend: the attendee's copy carries no owner address, and the owner's
copy seeing the attendee in `To:` is the intended behaviour. Replay-privacy assertions
(`resource-email.test.ts` key/replay loops) are unaffected — bcc assertions use `toMatchObject`
/`not.toHaveProperty`, existing `not.toContain` privacy loops intact. Owner-equals-recipient sends
a single copy (no self-duplicate). `mailMeetingRecap`/`mailMeetingIssue` send *to* the owner with
no bcc — correctly untouched. No attendee↔owner address leakage in either direction.

### I5 (checked, no finding): Replay / once-only / duplicate semantics

Claim-before-send, confirm-on-success, release-on-failure in `sendAttendeePdf` (`lib/meetings.ts`)
and the `resourcesSent` ledger + `pdf:` key in the send-resource route are untouched; plan-pdf
retries send byte-identical bodies (replay test asserts `requests[1] equals requests[0]` *with*
bcc), so the 409-simulation still collapses duplicates to one send. Idempotency keys carry no
PII (regex `swc-resource-[a-f0-9]{64}` asserted).

### I6 (checked, no finding): Wrap boundary and `over` boundary maths

`endsAt - now <= DISCOVERY_MINUTES.wrap * 60_000` enters `wrap` at exactly 8:00 remaining
(test-pinned both sides of the boundary); `now > endsAt` reports `over` only strictly past the
end, matching the CONTEXT contract ("over when now is past endsAt"). Ceiling rounding (14.2→15,
sub-minute remainder→1) verified. `endsAt` unknown → `minutesLeft: null`, phase `discovery` —
correct. `checklistProgress` is reused, not reimplemented; whitespace beats unanswered; shared
`constraints` answering q2+q5 is the pre-existing beat map, out of scope.

### I7 (checked, no finding): Hydration safety of layout hooks, hook correctness

`useNarrow` in `MingRoom` uses `useSyncExternalStore` with server snapshot `false` (wide) —
first client render matches SSR, viewport applies in an update, never a mismatch. `CallAgenda`
itself is pure (no `Date`, no fetch, no timers). Agenda is a per-render pure call on the existing
20 s `useNow` tick — no new `setInterval` (only the pre-existing one at `MingRoom.tsx:80`);
`grep setInterval` shows no addition. No seconds ticker; minute granularity fits the displayed copy.

### I8 (checked, no finding): Live-region noisiness

Exactly one `aria-live="polite"` + `aria-atomic="true"` node, carrying only `{count} — {phase}`;
the minutes line sits outside it, so the 20 s clock tick re-renders identical region text (no
re-announcement) and only count/phase changes announce. Phase-flip announcements (discovery→wrap
at constant count) are desirable, not noise. Room `role="status"` audio/video lines are separate
and pre-existing.

### I9 (checked, no finding): Overlap / layout at 390 px and 1440 px

Agenda is a normal-flow `<section>` first child of the existing `aside` — side-by-side on wide
(`flex: 1 1 240px`, capped 360), stacked full-width below the stage on narrow — never
absolute/fixed (only benign `position: relative` frame). `minWidth: 0` on both narrow containers,
`overflowWrap: anywhere` on text rows, no new width constraints; transcript, call bar,
ChapterStage, GenDeck (floating only on wide, inside the media canvas), whiteboard, resource board
and orbit panels untouched. `data-layout="stacked"|"side"` markers asserted in tests.

### I10 (checked, no finding): "You confirmed" row and BANNED invariants

`confirmed?: string` matches `DraftCard.confirmed` (`convex/lib/draft.ts:46`); ROWS append is
render-only (never written here — 27-01 owns the mutation); the flatMap shows it only when stored
and lifts the `quiet` empty state on its own. Stored confirmations pass `cleanBeat` (BANNED guard)
at write time, and React text rendering escapes at display — no injection path. New copy/fixtures
(`Call agenda`, `Discovery`, `Wrap-up and playback`, `Call time over`, `About N minutes left`,
`Next:`) and test fixtures contain no price/date/effort/team-size strings.

---

## Test coverage assessment (read, not run)

`lib/email.test.ts` (bcc verbatim + omitted/`[]` absence via `"bcc" in body`), the 4-case
`lib/mail-build-plan-pdf.test.ts` matrix (plan-pdf present / others absent / case-insensitive
self-send absent / empty-env falls back to `ove@spectrumweb.co`), and the route-level
`lib/resource-email.test.ts` assertions (per-plan bcc + replay `plan-pdf`-only bcc with PDF-bytes
equality) jointly pin the contract. Gap: no view test renders an `over`/negative agenda (see B1) —
recommend adding it with the fix. `lib/call-agenda.test.ts` boundary coverage (exact wrap edge,
+1 ms above, +1 ms past end, ceiling, 0-of-8, both-missing null) is otherwise thorough.
