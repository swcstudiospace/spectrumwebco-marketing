# Phase 37.1: Memory Identity Verification - Pattern Map

**Mapped:** 2026-10-13
**Files analyzed:** 27 (2 new, 25 modified or proven unchanged)
**Analogs found:** 27 / 27. Every analog is git-tracked source, checked with `git ls-files` at HEAD `17add15`; none is a mirror. The harness stub lives in `.planning/phases/28-…/qa-harness/`, which is tracked.

No RESEARCH.md existed when this map was written. Line numbers are from HEAD `17add15`, plus the uncommitted working tree for `components/draft/MingRoom.tsx`. That file has a 17-line phase-34 follow-up that is not yet committed, so anchor every edit on code text, not on line numbers.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `convex/schema.ts` (modify: two optional fields) | model | CRUD | itself `:69-70` (`smsOptIn` D-03 optional + comment), `:86-89` (`roomUncertainAt`, `cardToken`) | exact |
| `convex/meetings.ts` (modify: key at create, repeat reuse, `book` return, `MeetingDoc`, summon `verified`) | service (mutation + action) | CRUD | itself `:137-141` (`newToken`), `:223-224` (repeat `cardToken` backfill), `:263-270` (insert), `:532-541` (`book` return), `:459-472` (summon `startRoom`) | exact |
| `convex/room.ts` (modify: `joinRoom`/`claimRoom` `emailKey`, mark, `Brief.verified`) | service (public action + internal mutation) | request-response | itself `:70-108` (`claimRoom` access → open/claimed), `:139-207` (`joinRoom` three paths); `convex/meetings.ts:143-149` (`guard` constant-time loop) | exact |
| `convex/lib/room.ts` (modify: pure key shape + constant-time match) | utility (pure, shared with the page) | transform | itself `:30-37` (`roomAccess` pure rule shared by Convex and the page); `convex/meetings.ts:143-149` (compare loop) | exact |
| `convex/lib/room.test.ts` (modify) | test (unit, pure) | transform | itself `:1-37` | exact |
| `convex/lib/tavus.ts` (modify: `Visit.verified`, both `participant_tags` branches) | utility (provider client) | request-response | itself `:5` (`memoryOff`), `:138` and `:214` (the two `participant_tags` spreads) | exact |
| `convex/lib/tavus.test.ts` (modify) | test (unit, stubbed fetch) | request-response | itself `:79-91`, `:119-128` | exact |
| `convex/voice.ts` (modify: claim carries `verified`) | service (action + mutation) | request-response | itself `:46-70` (`claimVoice` hand-copied `Meeting`), `:117-129` (`startConsentedVoice` call) | exact |
| `convex/memory.ts` (modify: `notes` gate) | service (internalQuery) | event-driven | itself `:23-33` (`memoryOff` and `email` early nulls) | exact |
| `convex/draft.ts` (modify: `visitorTag` gate, `contactForResource` adds `emailKey`) | query | request-response | itself `:228-238` (`visitorTag`), `:149-166` (`contactForResource` explicit object) | exact |
| `convex/lib/draft.ts` (modify: keyed link builder beside `cardPath`) | utility (pure, both runtimes) | transform | itself `:137-139` (`cardPath`) | exact |
| `convex/lib/draft.test.ts` (modify) | test (unit, pure) | transform | itself `:1-2` | exact |
| `app/api/meetings/route.ts` (modify: keyed visitor mail, plain ICS and reply) | route | request-response | itself `:104-130` (`cardUrl` built once, fed to mail, ICS and reply), `:166-177` (reply) | exact |
| `app/api/meetings/route.test.ts` (modify) | test (route, mocked `convexCall`, mocked mailers) | request-response | itself `:28-47` (`installCalls`), `:135-169` (contract and repeat cases) | exact |
| `app/api/tavus/tools/send-resource/route.ts` (modify: the card email only gets the key) | route (Tavus tool) | request-response | itself `:51-54` (`cardUrlFor`), `:150-166` (card branch) | exact |
| `app/api/tavus/tools/send-resource/route.test.ts` (modify) | test (route) | request-response | itself `:21-29` (`contact`), `:170-197` (card case) | exact |
| `lib/mailers.tsx` (no change expected; prove it) | service (mail) | request-response | itself `:72-90` (`mailMeeting`: owner and visitor split), `:113-120` (`mailCardLink`), `:126-176` (`mailBuildPlanPdf` BCCs the owner) | exact |
| `lib/meetings.ts` (no change expected; SMS and attendee PDF stay plain) | service | event-driven | itself `:175-177` (attendee PDF `cardUrl`), `:284-290` (plan SMS), `:507-510` (invite SMS) | exact |
| `lib/meetings-optin.test.ts`, `lib/meetings-attendee.test.ts` (modify: fixture carries a key, assert absence) | test | event-driven | `lib/meetings-optin.test.ts:15-30` (`meeting()` fixture), `:242-256` (invite text case); `lib/meetings-attendee.test.ts:16-31`, `:134` | exact |
| `lib/meeting-confirmed-email.test.ts` / `lib/meeting-invite-email.test.ts` (optional modify) | test (render) | transform | `lib/meeting-confirmed-email.test.ts:57-81`, `lib/meeting-invite-email.test.ts:26-29` | exact |
| `lib/email-key.ts` (new: pure fragment helper) | utility (pure, client-safe) | transform | `lib/room-support.ts:1-13` (client-safe, node-tested, no Daily or Convex runtime) | role-match |
| `lib/email-key.test.ts` (new) | test (unit, pure) | transform | `lib/room-support.test.ts:1-34` | role-match |
| `components/draft/LiveCompanionDraft.tsx` (modify: capture and clear the fragment, hand down a getter) | component (client) | event-driven | itself `:361-399` (`token` prop chain, `useCallback` registrars at `:364-369`) | exact |
| `components/draft/MingRoom.tsx` (modify: `joinRoomRef` args, `emailKey` in `openRoom`) | component (client) | request-response | itself `:59-60` (refs), `:821-834` (ref mirror effect), `:986-990` (`openRoom` → `joinRef.current({ token })`) | exact |
| `.planning/phases/28-…/qa-harness/stubs/convex-react.ts` (optional pass-through) | test fixture | request-response | itself `:37-50` (`useAction` join fixture) | exact |
| `convex/meetings.test.ts`, `convex/memory.test.ts`, `convex/draft.test.ts` (modify) | test (convex-test) | event-driven + request-response | `convex/meetings.test.ts:9-12,85-160,1561-1590,1809-1845,1113-1138`; `convex/memory.test.ts:9-12,107-130`; `convex/draft.test.ts:6-10,47-71,404-447` | exact |
| `MEETINGS-SETUP.md`, `docs/ming/21-privacy-memory-and-data.md` (+ consistency in `docs/ming/09-tools-slides-and-voice.md:146`) | docs | n/a | `MEETINGS-SETUP.md:134-138` (`### TAVUS_MEMORY`, `### Hindsight call memory`), `:278` (QA step 1); `docs/ming/21-privacy-memory-and-data.md` "Boundary phrasing" | exact |

Unchanged on purpose (prove with tests, do not edit):
- `lib/sms.ts` (`smsInviteText`, `smsPlanPdfText`);
- `emails/*` templates, which render whatever URL they receive;
- `app/meeting/[token]/plan.pdf/route.ts`, which needs byte parity with the mailed PDF;
- `app/meetings/[token]/page.tsx`, a server component that never sees a fragment;
- `components/booking/BookingFlow.tsx` and `lib/content.ts` (D-11: no booking copy change);
- `scripts/tavus-pal.mjs`, whose prompt `## Memory` at `:273-274` and guardrail at `:575` stay. The prompt has about 12 tokens of headroom (aimee-37 gotcha 8), and phase 38 provisions;
- `.env.example` (no new env name);
- `convex/_generated/`.

## Pattern Assignments

### `convex/schema.ts` (model, two optional fields)

**Analog (itself):** `convex/schema.ts:67-70` and `:86-89`
```ts
    ipHash: v.optional(v.string()),
    // D-03: this booking's SMS opt-in checkbox. Optional so rows created
    // before the field read as not opted in.
    smsOptIn: v.optional(v.boolean()),
...
    roomUrl: v.optional(v.string()),
    roomClaimedAt: v.optional(v.number()),
    roomUncertainAt: v.optional(v.number()),
    cardToken: v.optional(v.string()),
```
Add `emailKey: v.optional(v.string())` and `emailVerifiedAt: v.optional(v.number())` right after `cardToken` at `:89`. Put a one-line comment above each in the D-03 style: "Optional so legacy rows read as unverified (fail closed)". No index: the lookup is always `by_card` first, then the key is compared on the row.

---

### `convex/meetings.ts` (service: create, repeat, `book`, summon)

**Key generation analog:** `convex/meetings.ts:137-141`
```ts
function newToken() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
```
D-01 says "generated the same way `cardToken` is", so call `newToken()` a second time. Do not copy the function: 16 bytes give 32 hex characters, which matches `/^[a-f0-9]{32}$/`.

**Insert analog:** `convex/meetings.ts:263-270`
```ts
    const id = await ctx.db.insert("meetings", {
      ...args,
      cardToken: newToken(),
      status: "scheduled",
      attempts: 0,
      lastError: "",
      createdAt: now,
    });
```
Add `emailKey: newToken(),` after `cardToken`. `CreateArgs` (`:110-124`) and the `create` validator do NOT gain the field. The key is minted server-side and never accepted as input.

**Repeat-booking analog:** `convex/meetings.ts:223-224`
```ts
    if (same) {
      if (!same.cardToken) await ctx.db.patch(same._id, { cardToken: newToken() });
```
A repeat reuses `same.emailKey` as it is (D-01). For a legacy `same` row with no key, D-02 says "legacy rows ... stay unverified forever". Following D-02, do NOT backfill a key on the repeat branch. The repeat email then carries the plain link (see `app/api/meetings/route.ts`). If the planner decides to backfill instead, it must say so explicitly, because it contradicts D-02.

**`book` return analog:** `convex/meetings.ts:532-541`
```ts
    const final = await ctx.runQuery(ref.get, { id: created.id });
    return {
      ok: true as const,
      id: created.id as string,
      status: final?.status ?? "scheduled",
      cardToken: final?.cardToken ?? "",
      error: final?.lastError ?? "",
      existing: created.existing === true,
    };
```
Add `emailKey: final?.emailKey ?? "",` after `cardToken`. The route is the only caller, it is server-side, and its reply object is built explicitly (see below), so the key never reaches the browser.

**`MeetingDoc` type:** `convex/meetings.ts:50-107` is hand-written (no codegen). Add `emailKey?: string; emailVerifiedAt?: number;` after `cardToken?: string;` at `:80`. Otherwise `meeting.emailVerifiedAt` does not type-check in `summonMeeting`.

**Summon create, for D-07:** `convex/meetings.ts:459-472`
```ts
    const conversation = await startRoom({
      name: meeting.name,
      email: meeting.email,
      ...
      meetingId: String(id),
      callbackUrl: `${base}/api/tavus/webhook?key=${await siteKey("tavus")}`,
      maxSeconds: ...,
    });
```
Add `verified: typeof meeting.emailVerifiedAt === "number",`. `claimSummon` (`:333-347`) returns the full row (`{ ...m, ... }`), so the field is already on `meeting`. See Gotcha 1: this conversation is almost always created before any verified join.

---

### `convex/room.ts` (public action + internal mutation)

**Claim analog (itself):** `convex/room.ts:70-108`
```ts
export const claimRoom = internalMutation({
  args: { token: v.string() },
  handler: async (ctx, args): Promise<Claim> => {
    const meeting = await byToken(ctx, args.token);
    if (!meeting) return { state: "missing" };
    const now = Date.now();
    const access = roomAccess(factsOf(meeting), now);
    if (access.state === "rejoin" && meeting.roomUrl) {
      return { state: "open", url: meeting.roomUrl, name: firstName(meeting.name), conversationId: meeting.tavusConversationId ?? "" };
    }
    if (access.state === "early") return { state: "blocked", reason: "early", opensAt: access.opensAt };
    if (access.state !== "open") return { state: "blocked", reason: "over" };
    if ((meeting.roomClaimedAt ?? 0) > now - ROOM_LEASE_MS) return { state: "pending" };
    await ctx.db.patch(meeting._id, { roomClaimedAt: now });
    return { state: "claimed", meeting: { _id: meeting._id, name: meeting.name, email: meeting.email, ..., claimedAt: now, roomUncertainAt: meeting.roomUncertainAt } };
  },
});
```
Recommended shape (Claude's discretion):
- `claimRoom` args become `{ token: v.string(), emailKey: v.optional(v.string()) }`.
- Compute `const proven = emailKeyMatches(meeting.emailKey, args.emailKey)` once.
- In the `open` branch, and right before the `claimed` return, run `if (proven && meeting.emailVerifiedAt === undefined) await ctx.db.patch(meeting._id, { emailVerifiedAt: now })`. This is idempotent: it never overwrites the first stamp.
- `Brief` (`:33-51`) gains `verified: boolean`, set to `proven || typeof meeting.emailVerifiedAt === "number"`.

Mutations are serialised, so marking inside the claim needs no extra round trip, and it lands before `startRoom` (D-06).
- The `missing`, `blocked` and `pending` returns never mark (D-06 "successful paths").
- Trade-off: a `claimed` join that later fails (`not_configured`, `failed`, `pending` on timeout) has still been marked. A matching key proves ownership, so this is harmless, but the planner should record it. The alternative is a separate `room:markVerified` internal mutation that `joinRoom` calls after `open` and after `claimed` before `startRoom`, at the cost of one more round trip.

**Join analog (itself):** `convex/room.ts:139-150,183-197`
```ts
export const joinRoom = action({
  args: { token: v.string() },
  handler: async (ctx: ActionCtx, args): Promise<JoinResult> => {
    ...
    const claim = await ctx.runMutation(claimRoomRef, { token: args.token });
    if (claim.state === "missing") return { ok: false, reason: "missing" };
    ...
    if (claim.state === "open") return { ok: true, url: claim.url, name: claim.name, conversationId: claim.conversationId, ...chapterMap };
...
      conversation = await startRoom({
        name: meeting.name,
        email: meeting.email,
        ...
        maxSeconds: seconds,
      });
```
Changes:
- `args: { token: v.string(), emailKey: v.optional(v.string()) }`.
- Pass `emailKey: args.emailKey` into `claimRoomRef`, and update its ref type at `:60` to `{ token: string; emailKey?: string }`.
- Add `verified: meeting.verified` to the `startRoom` visit.
- Return values stay byte-identical. Every existing `toEqual` join assertion in `convex/meetings.test.ts` (for example `:1567`, `:1584`, `:1619`, `:1819-1821`, `:1842-1848`) keeps passing, and the result never echoes the key (D-06).
- The adopted path (`:160-166`) runs after a `claimed` claim, so the claim-side mark covers it.

**Validator gotcha:** keep `emailKey` as `v.optional(v.string())`, never a narrower validator. A Convex argument-validation failure echoes the received value in its error. Shape-check inside the handler instead, through `emailKeyMatches`, which returns false for anything malformed.

---

### `convex/lib/room.ts` (pure, shared with the page)

**Analog (itself):** `convex/lib/room.ts:1-3,30-37`. This is the pure module that both Convex and `components/draft/MingRoom.tsx:7` import ("Pure so the Convex claim and the page button apply the same rules").

**Constant-time compare analog:** `convex/meetings.ts:143-149` (also duplicated at `convex/voice.ts:35-41` and `convex/draft.ts:15-21`)
```ts
function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}
```
Add:
- `export const EMAIL_KEY = /^[a-f0-9]{32}$/;`, the same literal as `convex/room.ts:14`, `convex/meetings.ts:295` and `app/api/meetings/route.ts:106`;
- `export function emailKeyMatches(stored: string | undefined, presented: string | undefined): boolean`. It returns false unless both match `EMAIL_KEY`, then runs the XOR loop and returns `diff === 0`. It never throws.

The page imports `EMAIL_KEY` from here for the fragment parser, so the client and server agree on the shape. The module must stay importable in the browser: no `process.env` and no Convex server imports (`convex/lib/room.ts` imports only `./draft`).

**Storage decision (D-02, planner's call):** store the raw key.
- The repeat-booking resend (D-03) and the in-call card email (`mailCardLink`) must re-send the same key, and a hash cannot be re-sent.
- A hash would only work if the key were derived, for example by HMAC over the meeting id with `SITE_SERVER_SECRET` like `convex/lib/keys.ts:6-12`. That contradicts D-01 ("random ... the same way `cardToken` is").

### `convex/lib/room.test.ts` (unit)

**Analog (itself):** `convex/lib/room.test.ts:1-2`
```ts
import { describe, expect, it } from "vitest";
import { ROOM_GRACE_MS, ROOM_LEAD_MS, ROOM_MIN_LEFT_MS, roomAccess, type RoomFacts } from "./room";
```
Cases for `emailKeyMatches`:
- equal keys → true;
- one character off → false;
- `undefined` stored (a legacy row) → false;
- `undefined` presented → false;
- uppercase hex, 31 or 33 characters, or `"k=..."` → false;
- the same malformed string on both sides → false, because shape is checked before equality.

---

### `convex/lib/tavus.ts` (provider client: the D-07 and D-08 gates)

**Analog (itself):** `convex/lib/tavus.ts:5,7-23,138,214`
```ts
export const memoryOff = () => process.env.TAVUS_MEMORY === "off";

export type Visit = {
  name: string;
  email: string;
  ...
  meetingId?: string;
};
...
        ...(memoryOff() ? {} : { participant_tags: [await participantTag(visit.email)] }),   // :138 startRoom
...
      ...(memoryOff() ? {} : { participant_tags: [await participantTag(visit.email)] }),     // :214 startConsentedVoice
```
- Add `verified?: boolean` to `Visit`, documented the same way as `meetingId` at `:18-21`: "The meeting was email-verified when this conversation was created; absent means unverified, so no memory tags."
- Both spreads become `...(memoryOff() || visit.verified !== true ? {} : { participant_tags: [...] })`.
- Keeping the field optional and failing closed means every caller that forgets it sends no tags. There are three callers: `convex/room.ts:183`, `convex/meetings.ts:459` and `convex/voice.ts:117`.

### `convex/lib/tavus.test.ts` (modify)

**Analog (itself):** `:79-91` and `:119-128`
```ts
  it("sends participant_tags by default", async () => {
    const calls = installFetch();
    await startConsentedVoice(voice);
    const body = JSON.parse(String(calls[0]?.init?.body));
    expect(body.participant_tags).toEqual([await participantTag(visit.email)]);
  });

  it("omits participant_tags when TAVUS_MEMORY is off", async () => {
    process.env.TAVUS_MEMORY = "off";
    ...
    expect("participant_tags" in body).toBe(false);
  });
```
- The two "sends ... by default" cases (`:79`, `:119`) now need `verified: true` in the fixture and a new name: "sends participant_tags for a verified meeting".
- Add per function: "omits participant_tags for an unverified meeting", covering both `verified` absent and `verified: false`.
- The memory-off case keeps `verified: true`, so it proves that memory off wins on its own.

---

### `convex/voice.ts` (modify: D-08)

**Analog (itself):** `convex/voice.ts:9-21,46-70,117-129`
```ts
type Meeting = { _id: Id; name: string; email: string; ...; siteUrl: string };
...
    return {
      state: "claimed",
      meeting: { _id: meeting._id, name: meeting.name, email: meeting.email, ..., siteUrl: meeting.siteUrl },
    };
...
      conversation = await startConsentedVoice({ name: meeting.name, email: meeting.email, ..., maxSeconds: seconds });
```
- Add `verified: boolean` to the local `Meeting` type, set to `verified: typeof meeting.emailVerifiedAt === "number"` in the `claimed` return.
- Pass `verified: meeting.verified` into `startConsentedVoice`.
- The voice room never marks verification. It is created by the in-call tool, not by an emailed link.

---

### `convex/memory.ts` (modify: D-09 writer gate)

**Analog (itself):** `convex/memory.ts:23-33`
```ts
export const notes = internalQuery({
  args: { id: v.id("meetings") },
  handler: async (ctx, args) => {
    if (memoryOff()) return null;
    const meeting = await ctx.db.get(args.id);
    if (!meeting?.email) return null;
    const items = callNotes(meeting.draft);
    if (!items.length) return null;
    return { tag: await participantTag(meeting.email), items };
  },
});
```
Add `if (typeof meeting.emailVerifiedAt !== "number") return null;` after the email check. It reads the row when `remember` runs, which is what D-09 means by "at write time". `remember` (`:35-59`) already returns `null` with no log when `notes` is null. D-10 also asks for no new log line, so this gate adds none either.

---

### `convex/draft.ts` (modify: D-10 recall gate, and the key for the card email)

**`visitorTag` analog (itself):** `convex/draft.ts:228-238`
```ts
export const visitorTag = query({
  args: { secret: v.string(), conversationId: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    // D-08: memory off keeps every call stateless, so no tag leaves Convex.
    if (memoryOff()) return null;
    const meeting = await byConversation(ctx, args.conversationId);
    if (!meeting?.email) return null;
    return { tag: await participantTag(meeting.email), id: meeting._id };
  },
});
```
Change: `if (!meeting?.email || typeof meeting.emailVerifiedAt !== "number") return null;`. `byConversation` resolves both the intro and the voice conversation id to the same row (`convex/lib/conversation.ts:5-17`), so the voice room follows its meeting. The recall route already answers FAIL for a `null` value: `app/api/tavus/tools/recall-hindsight/route.ts` speaks `reason: "missing"` and logs nothing. No route change is needed.

**`contactForResource` analog (itself):** `convex/draft.ts:149-166`
```ts
    return {
      id: meeting._id,
      name: meeting.name,
      email: meeting.email,
      phone: meeting.phone,
      cardToken: meeting.cardToken,
      resourcesSent: meeting.resourcesSent ?? [],
      siteUrl: meeting.siteUrl,
      draft: meeting.draft,
    };
```
Add `emailKey: meeting.emailKey,` (the query is secret-guarded and server-to-server). This is only needed if the planner keys the in-call card email (D-03 "the visitor's ... card email"). `convex/draft.test.ts:229` uses `toEqual` on this object. `toEqual` ignores `undefined` properties, so it passes unless the seed gains a key, in which case add the field to the expectation.

---

### `convex/lib/draft.ts` (modify: keyed link builder)

**Analog (itself):** `convex/lib/draft.ts:137-139`
```ts
export function cardPath(token: string) {
  return `/meeting/${token}`;
}
```
Add a sibling, for example `export function emailCardPath(token: string, emailKey: string | undefined) { return EMAIL_KEY_SHAPE.test(emailKey ?? "") ? `${cardPath(token)}#k=${emailKey}` : cardPath(token); }`. Use an inline `/^[a-f0-9]{32}$/` literal here, because `convex/lib/draft.ts` must not import `./room` (`room.ts` already imports `./draft`, which would make a cycle).

Put the builder HERE, not in `lib/meetings.ts` or `lib/mailers.tsx`:
- `app/api/meetings/route.test.ts:7-13` mocks `@/lib/mailers` and `@/lib/meetings` wholesale;
- `app/api/tavus/tools/send-resource/route.test.ts:6-8` mocks `@/lib/mailers`;
- a builder in either mocked module would vanish in those suites.

Both routes already import `cardPath` from `@/convex/lib/draft` (`app/api/meetings/route.ts:1`, `send-resource/route.ts:2`), and that module is never mocked.

### `convex/lib/draft.test.ts` (modify)

**Analog (itself):** `:1-2` (pure imports from `./draft`). Cases:
- a valid key → ends with `#k=<key>`;
- `undefined`, `""`, an uppercase key or a 31-character key → exactly `cardPath(token)`;
- the result never contains `?`, because the key never travels in the query string (D-03).

---

### `app/api/meetings/route.ts` (route: D-03 visitor mail, D-04 reply, ICS, owner)

**Analog (itself):** `app/api/meetings/route.ts:13-15,104-130,166-177`
```ts
type Booked =
  | { ok: false; reason: "slot_taken" | "rate_limited" | "busy" }
  | { ok: true; id: string; status: string; cardToken?: string; cardUrl?: string; existing?: boolean; error: string };
...
  const cardUrl = result.cardToken && /^[a-f0-9]{32}$/.test(result.cardToken) ? `${base}${cardPath(result.cardToken)}` : undefined;
  ...
  const mailed = await mailMeeting(
    {
      name, email, when, timezone: zone, mode, topic: need.label,
      cardUrl,
      ics: {
        filename: "intro-call.ics",
        content: icsInvite({
          ...
          description: `Topic: ... ${cardUrl ? ` Join and follow the draft notes (not a quote): ${cardUrl}` : ""}`,
          ...(cardUrl ? { url: cardUrl } : {}),
          ...
        }),
      },
    },
    { name, email, phone: ..., topic: need.label, notes: ..., when: whenLabel(start, ZONE), mode, issue: ... },
  );
...
  if (result.existing) return reply({ ok: true, message: booking.states.pending });
  return reply({ ok: true, status: result.status, cardUrl, when, message: ... });
```
Changes:
- `Booked` gains `emailKey?: string`.
- Build `const visitorUrl = cardUrl && result.cardToken ? `${base}${emailCardPath(result.cardToken, result.emailKey)}` : undefined;`.
- Pass ONLY `visitorUrl` as the `mailMeeting` visitor `cardUrl`.
- `icsInvite` `description` and `url`, the HTTP reply, and the owner object keep the plain `cardUrl` (D-04).

The visitor address is the request's lowercased `email`, which equals the matched row's email on a repeat (`convex/meetings.ts:220-222` matches `m.email === args.email`). So the key reaches only the booking's own address, on fresh and repeat bookings alike. The repeat path mails before the `existing` early return, which is correct and unchanged.

### `app/api/meetings/route.test.ts` (modify)

**Fixture analog:** `:28-47`
```ts
function installCalls(opts: { existing?: boolean; requestOptinFails?: boolean } = {}) {
  (call as unknown as CallMock).mockImplementation(async (_kind, name: string) => {
    if (name === "meetings:book") {
      return { ok: true, id: "m1", status: "requested", cardToken: CARD_TOKEN, error: "", ...(opts.existing ? { existing: true } : {}) };
    }
```
Add `emailKey: EMAIL_KEY` (a second 32-hex constant, for example `"b".repeat(32)`, distinct from `CARD_TOKEN = "a".repeat(32)`).

**Contract analog:** `:135-169`
```ts
    expect(body).toMatchObject({ ok: true, cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
...
    expect(mail.mock.calls[0][0]).toMatchObject({
      email: "priya@example.com",
      cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}`,
    });
```
- The repeat case's mail expectation (`:159-163`) becomes `.../meeting/${CARD_TOKEN}#k=${EMAIL_KEY}`.
- New D-04 assertions, on fresh and repeat bookings:
  - `JSON.stringify(body)` does not contain `EMAIL_KEY`;
  - `mail.mock.calls[0][0].ics.content` does not contain `EMAIL_KEY`;
  - `mail.mock.calls[0][1]` (owner) stringified does not contain `EMAIL_KEY`;
  - `JSON.stringify(logged.mock.calls)` does not contain it on the `result.error` path (`:166-169` style spy).
- The existing `not.toMatch(/[a-f0-9]{32}/)` on the repeat body already covers the key.
- A legacy result with no `emailKey` mails the plain URL.

---

### `app/api/tavus/tools/send-resource/route.ts` (route: which in-call emails carry the key)

**Analog (itself):** `:51-54` and `:150-166`
```ts
function cardUrlFor(meeting: NonNullable<Contact>, origin: string) {
  if (!meeting.cardToken || !/^[a-f0-9]{32}$/.test(meeting.cardToken)) return undefined;
  return `${origin}${cardPath(meeting.cardToken)}`;
}
...
  sent = await mailCardLink({
    name: meeting.name, email: meeting.email, cardUrl,
    idempotencyKey: resourceEmailKey(meeting.id, CARD_KEY),
  });
```
- D-03 names "the visitor's confirmation or card email". `Contact` (`:33-42`) gains `emailKey?: string`. Only the `mailCardLink` call gets `${origin}${emailCardPath(meeting.cardToken, meeting.emailKey)}`.
- `mailResource`, `mailResourceOverview` and `mailBuildPlanPdf` keep the plain `cardUrl`.
- `mailBuildPlanPdf` MUST stay plain. It BCCs the owner (`lib/mailers.tsx:163-175`), and the PDF it attaches must byte-match the token download (`app/meeting/[token]/plan.pdf/route.ts:31-34`, "Byte parity with the mailed PDF").
- `sendSmsKind` (`:197-208`) keeps the plain URL (D-04: no SMS).
- `speak` bodies never carry URLs today. Keep it that way.

### `app/api/tavus/tools/send-resource/route.test.ts` (modify)

**Analog (itself):** `:21-29` (`contact` fixture) and `:170-197` (card case)
```ts
    expect(mailCard).toHaveBeenCalledTimes(1);
    expect(mailCard.mock.calls[0][0].cardUrl).toContain("/meeting/");
    expect(JSON.stringify(sent)).not.toContain("@");
```
Add `emailKey` to `contact`. Then assert:
- the card email's `cardUrl` ends with `#k=<key>`;
- `mail`, `mailOverview` and `mailPdf` calls' `cardUrl` and the SMS provider body (`:389-393` style) do not contain the key;
- `JSON.stringify(sent)` does not contain the key.

---

### `lib/mailers.tsx`, `lib/meetings.ts`, `lib/sms.ts` (prove unchanged)

**Owner/visitor split analog:** `lib/mailers.tsx:72-90`
```ts
  const meetingUrl = props.cardUrl;
  return Promise.all([
    sendEmail({ to: ownerEmail(), subject: meetingNotificationSubject(owner), react: <MeetingNotification {...owner} />, replyTo: owner.email }),
    sendEmail({
      to: email,
      subject: meetingUrl ? meetingInviteSubject({ startsAt: props.when }) : meetingConfirmedSubject(props),
      react: meetingUrl ? <MeetingInvite name={props.name} meetingUrl={meetingUrl} startsAt={props.when} /> : <MeetingConfirmed {...props} />,
      attachments: props.mode === "scheduled" && ics ? [ics] : undefined,
    }),
  ]);
```
The owner `MeetingNotification` has no URL prop. The visitor's URL is whatever the route passes, so no change is needed here. The ICS `content` is pre-rendered by the route, which is why the route keeps it plain.

**Site-side builders that stay plain (D-04):**
- `lib/meetings.ts:175-177` (attendee Build Plan PDF, owner BCC);
- `:284-290` (`smsPlanPdfText`);
- `:507-510` (`smsInviteText` after YES).

Each reads `m.cardToken` and `cardPath(token)` only. Do not touch them. Prove the absence instead: add `emailKey: "c".repeat(32)` to the `meeting()` fixtures (`lib/meetings-optin.test.ts:15-30`, `lib/meetings-attendee.test.ts:16-31`; `Meeting` in `lib/meetings.ts:28-70` gains `emailKey?: string` so the fixture type-checks), then:
```ts
    expect(body.messages[0].message).toContain(`/meeting/${TOKEN}`);   // lib/meetings-optin.test.ts:253
```
- add `expect(body.messages[0].message).not.toContain("c".repeat(32))`;
- for the attendee PDF, add `expect(mailPdf.mock.calls[0]?.[0].cardUrl).not.toContain("#k=")` next to `lib/meetings-attendee.test.ts:73-77`, plus the plan-SMS provider body at `:205`.

---

### `lib/email-key.ts` (new: pure fragment helper, D-05)

**Analog:** `lib/room-support.ts:1-13`
```ts
// Join-page support: the unsupported-browser capability gate and the headed
// copy for the over/unsupported join states. Client-safe on purpose — no Daily
// import, no Convex runtime — so the node test project can cover it and
// components/draft/MingRoom.tsx can render it verbatim.

export function canJoinInBrowser(): boolean {
  if (typeof window === "undefined") return true;
  ...
}
```
Shape: pure string in, plain data out, so the node project can test it without `window`. For example:
- `export function readEmailKey(hash: string): { key: string | null; strip: boolean }`.
- Parse `hash.replace(/^#/, "")` with `new URLSearchParams(...)`.
- `key` is the `k` value only when it matches `EMAIL_KEY` (import from `@/convex/lib/room`).
- `strip` is true whenever a `k` parameter is present, valid or malformed, so a malformed value is still removed from the address bar (D-05 "A malformed value is dropped").

The DOM side effect (`window.history.replaceState`) stays in the component, as `canJoinInBrowser` keeps its DOM read in one guarded line.

It MUST live under `lib/`, not `components/`. `vitest.config.mts` runs only `convex/**/*.test.ts` (edge-runtime) and `lib/**`/`app/**` tests (node). A `components/**/*.test.ts` file would never run.

### `lib/email-key.test.ts` (new)

**Analog:** `lib/room-support.test.ts:1-34` (`describe`/`it`, `expect(typeof window).toBe("undefined")`). Table cases:
- `"#k=<32hex>"` → key and strip;
- `""` and `"#"` → `{ key: null, strip: false }`;
- `"#k="`, `"#k=XYZ"`, `"#k=<31hex>"`, `"#k=<UPPER32>"` → `{ key: null, strip: true }`;
- `"#other=1"` → no strip;
- `"k=<32hex>"` without `#` → the same as with `#`;
- a duplicated `k` → the first value only, or null; document whichever the helper does.

---

### `components/draft/LiveCompanionDraft.tsx` + `components/draft/MingRoom.tsx` (D-05 hand-off)

**Card-token chain analog:**
- `app/meetings/[token]/page.tsx:30-47`, `const { token } = await params;` → `<LiveCompanionDraft token={token} .../>`;
- `components/draft/LiveCompanionDraft.tsx:394-398` → `:361-385`, `<MingRoom token={token} onAsk={register} onShowChapter={registerShow} ... />`;
- `components/draft/MingRoom.tsx:610-611`, `useQuery(roomInfoRef, { token })`, `useAction(joinRoomRef)`;
- `:987`, `joinRef.current({ token })`.

A URL fragment never reaches the server page, so the key cannot ride the `params` chain. It must be read on the client.

**Where to read it.** Read and clear the fragment in `LiveCompanionDraft` (the exported component at `:394`), before its `useConvexReady()` early return. Do not read it in `MingRoomOwner`.
- `MingRoom` mounts only after the lazy Convex client is ready (`components/ConvexProvider.tsx:19-27` loads it in an effect).
- When the Convex URL is unset, `MingRoom` never mounts and the key would sit in the address bar.

**Ref-plus-getter analog:** `LiveCompanionDraft.tsx:364-369`
```ts
  const [ask, setAsk] = useState<AskMing | null>(null);
  ...
  const registerShow = useCallback((next: ShowChapter | null) => setShowChapter(() => next), []);
```
Pattern:
- `const emailKeyRef = useRef<string | null>(null);`
- `useEffect(() => { const found = readEmailKey(window.location.hash); if (found.key) emailKeyRef.current = found.key; if (found.strip) window.history.replaceState(null, "", window.location.pathname + window.location.search); }, []);`
- `const emailKey = useCallback(() => emailKeyRef.current ?? undefined, []);` passed down `LiveSubscriber` → `MingRoom` as a new prop (`MingRoomProps` at `MingRoom.tsx:49-57`).

Why this shape:
- **No set-state in the effect.** `react-hooks/set-state-in-effect` from `eslint-config-next` rejects it.
- **No ref read during render** (`react-hooks/refs`). A getter called later inside `openRoom` reads the ref outside render.
- **StrictMode-safe.** The second dev mount finds an empty hash and must not overwrite the ref: assign only when `found.key` is set.
- **Next 16.** `node_modules/next/dist/docs/01-app/01-getting-started/04-linking-and-navigating.md:345-347,399-414` documents native `window.history.replaceState(null, '', path)` as integrated with the router.
- **Use the live pathname.** Build the replacement from `window.location.pathname + window.location.search`, never from `cardPath`. `next.config.ts` rewrites `/meeting/:token` → `/meetings/:token`, so the address bar says `/meeting/…` while the route file is `/meetings/…`. Keeping `search` also keeps the phase-28 harness's `?state=` fixtures (`qa-harness/entry.tsx:15`).

**Join call analog:** `MingRoom.tsx:59-60,821-834,986-990`
```ts
const joinRoomRef = makeFunctionReference<"action", { token: string }, JoinResult>("room:joinRoom");
...
  const joinRef = useRef(join);
  ...
  useEffect(() => {
    onAskRef.current = onAsk;
    joinRef.current = join;
    activePlanRef.current = activePlanId;
    onShowChapterRef.current = onShowChapter;
    onChapterRef.current = onChapter;
  }, [activePlanId, onAsk, onShowChapter, onChapter, join]);
...
      openRoom: async () => {
        const result = await joinRef.current({ token }).catch(() => { throw new Error(WHY.failed); });
```
Changes:
- The ref type becomes `{ token: string; emailKey?: string }`.
- Mirror the new getter prop into a ref the same way as `onAskRef` (add it to that effect and its dependency array), because the `openRoom` effect at `:978-1113` depends only on `[token, lifecycle]` and must not re-run on a prop identity change.
- In `openRoom`: `const emailKey = emailKeyRef.current(); joinRef.current({ token, ...(emailKey ? { emailKey } : {}) })`. With no key the call stays `{ token }` exactly, so harness and test expectations on `{ token }` hold.
- Every join (first, retry, rejoin) re-sends the in-memory key. Verification is idempotent server-side, so this is harmless.
- Never put the key in `WHY` copy, thrown errors or `console.*`.

### `.planning/phases/28-…/qa-harness/stubs/convex-react.ts` (optional)

**Analog (itself):** `:37-50`
```ts
export function useAction(ref: unknown): (args: { token: string }) => Promise<unknown> {
  const name = refName(ref);
  return async () => {
    if (name === "room:joinRoom") {
      const w = window as unknown as Record<string, number>;
      w.__JOIN_COUNT__ = (w.__JOIN_COUNT__ ?? 0) + 1;
```
The stub ignores its arguments, so no change is required. If the planner wants a pass-through, widen the parameter type to `{ token: string; emailKey?: string }`. `.planning/**/*.ts` is inside `tsconfig.json` `include` (`**/*.ts`), so `next build` type-checks this stub. Scenario counts stay at sweep 72, resize 11, keyboard 12, cue 9 and speech 4. Harness URLs carry no fragment, so `readEmailKey("")` strips nothing and `replaceState` never runs.

---

### `convex/meetings.test.ts` (convex-test: D-01, D-06, D-07, D-08)

**Glob analog (unchanged; already sufficient):** `convex/meetings.test.ts:9-12`
```ts
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./meetings.ts", "./memory.ts", "./lib/*.ts", "./crons.ts", "./voice.ts", "./room.ts"]),
};
```
Add `delete process.env.TAVUS_MEMORY;` to `beforeEach` (`:150-166`), next to the existing `HINDSIGHT_*` deletes. This suite never resets it today, and the new tag assertions depend on it.

**Booking analog:** `:184-189` (`expect(res.cardToken).toMatch(/^[a-f0-9]{32}$/)`). Assert:
- `res.emailKey` has the same shape and differs from `res.cardToken`;
- a repeat (`:254-266`) returns the same `emailKey`;
- a stranger's booking gets a different key.

The `Booked` type (`:14`) gains `emailKey?: string`. The `Doc` type (`:15-49`) gains `emailKey?: string; emailVerifiedAt?: number`.

**Existing assertion that flips:** `:1576` `expect(body.participant_tags).toHaveLength(1);` joins with no key, so after D-07 the field is absent. Either pass `emailKey: String(res.emailKey)` into that join, or change the assertion to `toBeUndefined()`. The planner must pick one and add the other as a new case.

**Three-path analog (copy this structure for D-06):** `:1809-1845` (new → rejoin → adopted, with a second booking on a different email and slot, `tavusHangs = 1`, `roomList`, `vi.setSystemTime(Date.now() + 91_000)`). Cases:
- new path with the right key: `emailVerifiedAt` is set and `tavusBody().participant_tags` has length 1;
- new path with a wrong, missing or malformed key: identical `toEqual` join result, no tags, `emailVerifiedAt` undefined;
- rejoin with the key after an unverified create: marks verified, creates nothing (`tavusCreates()` stays at 1), and the original conversation had no tags (D-07);
- adopted path with the key: marks verified;
- a second correct join keeps the first `emailVerifiedAt` (fake timers: advance, rejoin, compare);
- `blocked` (`early`) and `pending` with the key do not mark;
- summon then join (`:1615-1621`): the summon conversation carries no tags (Gotcha 1);
- log leak: `vi.spyOn(console, "error")` around a failing create (`tavusFails = 1`, `:1623-1655` style), and `JSON.stringify(logged.mock.calls)` does not contain the key.

**Voice analog (D-08):** `:1113-1138` (`startVoice` → `tavusBody()`). Case pair: an unverified meeting sends no `participant_tags`; after `t.run` patches `emailVerifiedAt`, a fresh meeting's voice body carries exactly `[await participantTag(email)]`.

### `convex/memory.test.ts` (convex-test: D-09)

**Seed analog:** `convex/memory.test.ts:107-130` (`seedMeeting(over)` with `...over`). Add `emailVerifiedAt: Date.now()` to the default seed, so every existing writer and round-trip case keeps proving the verified path. Add:
- `seedMeeting({ emailVerifiedAt: undefined })`: `notes` returns null and `hindsightCalls()` is empty after `tavusEvent` plus `finishAllScheduledFunctions(vi.runAllTimers)`, following the `:252-262` "fetches and logs nothing" shape with a console spy asserting zero calls;
- the impersonation case from CONTEXT "Specific Ideas", extending the round trip at `:339+`: an unverified meeting under Ada's email retains nothing, and Ada's verified meeting still recalls her own notes.

The glob (`:9-12`) needs no change.

### `convex/draft.test.ts` (convex-test: D-10)

**Seed analog:** `convex/draft.test.ts:47-71`. Add `emailVerifiedAt: Date.now()` to `seed()` and to the two extra inserts in "keeps each visitor's recall tag apart" (`:420-447`). Otherwise `:404-447` flip to null. New cases:
- an unverified row returns `null` for both `conv1` and `voice1`;
- the wrong-secret case still throws first (guard order stays as at `:231-234`).

The glob (`:6-10`, `["./draft.ts", "./lib/*.ts"]`) needs no change.

---

### `MEETINGS-SETUP.md` (operator docs, D-11 / MEM-04)

**Analogs (itself):**
- `:134-135` `### TAVUS_MEMORY` (one paragraph, code-quoted names);
- `:137-138` `### Hindsight call memory`;
- `:158-161` `### Browser room ...` (`room:joinRoom` contract);
- `:278` QA step 1 ("Join on a phone from the emailed link, and separately from the text link after replying YES").

Edits, anchored on heading text (line numbers drift):
- one paragraph, either a new `### Memory needs the emailed link` after `### Hindsight call memory` or folded into `### TAVUS_MEMORY`, covering:
  - the per-meeting key in `#k=`;
  - which emails carry it;
  - that the booking reply, SMS, owner mail and ICS never do;
  - that `joinRoom` marks `emailVerifiedAt`;
  - the four gates;
  - that legacy rows stay unverified;
  - that native Tavus tags apply only when the verified join itself creates the room (Gotcha 1);
  - how CALL-07 is graded (emailed-link join twice → recall; Join-now or a different email → none);
- the `room:joinRoom` sentence at `:159` gains the optional `emailKey` argument;
- QA step 1 notes that the text link joins unverified.

### `docs/ming/21-privacy-memory-and-data.md` (Ming KB, D-11 / MEM-04)

**Analog (itself), "Boundary phrasing":**
```
When her memory is corrected:
"Thanks, I have got the correction. I will remember it this way instead, and Ove confirms everything in writing."
```
Add one guarded entry in the same two-line shape: "When a visitor asks whether she remembers them and recall finds nothing: ..." She keeps notes between calls only when the visitor joins from the link in their email. No price, date, effort or team size; say SI, never AI.

Consistency: the same claim appears in:
- `docs/ming/21-…:9,13,17`;
- `docs/ming/00-ming-brief.md:21,35`;
- `docs/ming/09-tools-slides-and-voice.md:146`.

Each says "notes carry across calls booked with the same email address". D-11 asks for one line. Whether the others gain "joined from the emailed link" is the planner's call. Do NOT add a new `docs/ming/*.md` file: `lib/ming-kb.test.ts:70-74` pins the README's document index and count.

## Shared Patterns

### Fail-closed optional fields
**Source:** `convex/lib/sms.ts:68-77` (`smsAllowed`: "Legacy rows carry kinds but no confirmedAt, so they fail closed with no migration")
```ts
  if (!consent || consent.stopped) return false;
  if (typeof consent.confirmedAt !== "number") return false;
```
**Apply to:** every verification read: `memory:notes`, `draft:visitorTag`, `claimRoom`/`claimVoice` `verified`, summon `verified`, and `Visit.verified !== true` in `convex/lib/tavus.ts`. Always use `typeof x.emailVerifiedAt === "number"`, never truthiness alone.

### Constant-time compare
**Source:** `convex/meetings.ts:143-149` (`guard`)
**Apply to:** `emailKeyMatches` only. Shape-check both sides first, so the length test leaks nothing.

### Keys never logged, never echoed
**Source:** `lib/meetings.ts:131,201` and `convex/memory.ts:47` log shapes (`{ hop, id }`, `{ id, reason }`)
```ts
    console.error("meeting build plan pdf failed", { hop: "build-plan-pdf", id: meeting._id });
        console.error("hindsight retain failed", { id, reason: out.reason });
```
**Apply to:** `room.ts`, `meetings.ts`, both routes and the page. No new log line mentions the key or the verification outcome (D-06, D-10). Leak assertions use `JSON.stringify(logged.mock.calls)` with `not.toContain(KEY)`, as in `lib/meetings-attendee.test.ts:336-354` and `app/api/meetings/route.test.ts:111-128`.

### Explicit return objects as the leak boundary
**Source:** `convex/draft.ts:240-257` (`publicCard` `PUBLIC_KEYS` allowlist), `convex/room.ts:26-31` (`factsOf`), `convex/meetings.ts:292-302` (`buildPlanForToken`)
**Apply to:** keep these hand-picked; never return `meeting` wholesale from a public query. `meetings:get` (`:280-288`) already returns the whole row, including `emailKey`, but it is secret-guarded and server-to-server. The planner may decide whether to strip the key there.

### Convex wrappers, refs and env
**Source:** `convex/lib/fn.ts:24-29`, `convex/room.ts:60-64`
**Apply to:** all Convex edits: builders from `./lib/fn`, `makeFunctionReference<"kind", Args, Return>("module:name")`, no codegen. No new env name is needed this phase.

### Test style
**Source:** convex suites set `process.env` directly (`convex/meetings.test.ts:150-166`), route suites use `vi.stubEnv` (`send-resource/route.test.ts:38`), and fetch is stubbed with `vi.stubGlobal("fetch", vi.fn(...))`.
**Apply to:** all suites. Tests prove behaviour (request bodies, rows, mail args, logs), never source text.

## No Analog Found

None in substance:
- The client fragment reader has no URL-fragment precedent. `lib/motion/index.ts:38` and `app/layout.tsx:66` only test `location.hash` for scroll, and `lib/motion/contact.ts:13` reads `location.search` with `URLSearchParams`, which is the parsing idiom to reuse. The Next docs cited above cover `replaceState`.
- No component in the repo writes `history`.

## Planner Gotchas

1. **The summon usually creates the room before any verified join (D-07 consequence).**
   - **"Start now":** `book` → `arrange` → `summonMeeting` creates the Tavus conversation synchronously (`convex/meetings.ts:498-506`), before the confirmation email is even sent.
   - **Scheduled:** the summon fires at `startsAt - LEAD_MS`, 60 s before the start (`:507`). Only a visitor who joins through the emailed link inside the 10-minute lead window (`ROOM_LEAD_MS`), before the summon, creates the room themselves.
   - **Consequence:** in most calls the visitor's verified join is a *rejoin* of an untagged conversation, so native Tavus memory tags will rarely be sent.
   - **What still works:** the Hindsight writer (D-09) and recall (D-10) check verification at run time, so CALL-07 (Hindsight recall) still works.
   - **Action:** write this into MEETINGS-SETUP and the CALL-07 grading note. Do not "fix" it by re-creating the conversation; D-07 forbids that. Surface it to the owner if native memory matters.
2. **Hashing the key breaks D-03.** The repeat-booking resend and the in-call card email must re-send the raw key, so store it raw (D-02 leaves this to the planner). The alternative, deriving it by HMAC over the meeting id like `convex/lib/keys.ts`, contradicts D-01.
3. **Keep the owner's BCC copy and the PDF plain.**
   - `mailBuildPlanPdf` BCCs the owner (`lib/mailers.tsx:163-175`), so its `cardUrl` and the PDF's "Draft notes:" line must stay plain.
   - The PDF must also byte-match `app/meeting/[token]/plan.pdf/route.ts` (T-29-19 parity).
   - Only `mailMeeting`'s visitor half (from the booking route) and `mailCardLink` get the key.
4. **Put the link builder in `convex/lib/draft.ts`, beside `cardPath`.** Route suites mock `@/lib/mailers` and `@/lib/meetings` wholesale (`app/api/meetings/route.test.ts:7-13`, `send-resource/route.test.ts:6-8`), so a builder in either module disappears there. `convex/lib/draft.ts` must not import `./room`, which would make a cycle.
5. **The ICS travels inside the visitor email but must not carry the key.** The route renders `icsInvite` from the same `cardUrl` it mails (`app/api/meetings/route.ts:117-127`). Split the two variables. Do not key `cardUrl` once and reuse it.
6. **Read the fragment in an always-mounted client component.** `MingRoom` mounts only after the lazy Convex client is ready. Read and clear in `LiveCompanionDraft` and pass a getter down.
7. **React Compiler / hooks lint (`eslint-config-next`):**
   - no `setState` inside the capture effect;
   - no `ref.current` read during render;
   - `useCallback` dependencies must be compiler-preservable. Phase 34 hit `preserve-manual-memoization` on a derived value at `MingRoom.tsx:873-876`: depend on state, props or refs, never on a derived call result;
   - mirror the new prop into a ref inside the existing `:828-834` sync effect, so the `[token, lifecycle]` room effect does not re-run.
8. **StrictMode double effects.** The dev second mount sees the already-cleared hash. Assign the ref only when a key was found, or the second pass wipes it.
9. **Use the live pathname in `replaceState`.** `next.config.ts` rewrites `/meeting/:token` → `/meetings/:token`. Use `window.location.pathname + window.location.search`, never `cardPath()`. Pass `null` state as the Next 16 docs show.
10. **A malformed `k` is still removed from the address bar.** `strip` is independent of `key` validity (D-05).
11. **Validator echo.** Keep `emailKey: v.optional(v.string())` on `joinRoom`/`claimRoom`. A validator mismatch error echoes argument values, so do the shape checks in the handler.
12. **`joinRoom` results must stay byte-identical.** Many `toEqual` assertions pin them (for example `convex/meetings.test.ts:1567,1619,1819-1848`). Never add a `verified` flag to `JoinResult` (D-06: "the join result does not echo the key").
13. **`convex/meetings.test.ts:1576` flips.** A keyless join now sends no `participant_tags`. The suite's `beforeEach` never resets `TAVUS_MEMORY`, so add `delete process.env.TAVUS_MEMORY`.
14. **Seeds need `emailVerifiedAt`, or existing positive cases flip to null or "nothing retained":**
    - `convex/draft.test.ts` `seed()` and the two inserts at `:420-447`;
    - `convex/memory.test.ts` `seedMeeting`;
    - `convex/lib/tavus.test.ts` `:79` and `:119` (`verified: true`).
15. **Hand-written types.** `MeetingDoc` (`convex/meetings.ts:50-107`), `Brief` (`convex/room.ts:33-51`), voice `Meeting` (`convex/voice.ts:9-21`) and `Contact` (`send-resource/route.ts:33-42`) are typed by hand, and the claim mutations copy fields explicitly. A new field must be added to each type and each copy.
16. **Re-read after every edit.** Phases 36 and 37 each recorded edit-tool misplacements that were repaired only through raw re-reads (`aimee-36-01-SUMMARY.md:112-116`, `aimee-36-02-SUMMARY.md:124-128`, `aimee-37-01-SUMMARY.md:95-98`). `components/draft/MingRoom.tsx` is about 1,800 lines and carries 17 uncommitted lines from a phase-34 follow-up (Exec34P04). Re-read before and after each hunk, and anchor on code text.
17. **`env-example` scanner.** `lib/env-example.test.ts:33-40` regex-scans every non-test `.ts`/`.tsx`/`.mjs` under `lib`, `app`, `components`, `emails`, `convex` and `scripts`, comments included. It matches `process.env.NAME`, `env.NAME` and `env("NAME")`. Never write any of those forms for a name missing from `.env.example`, even in a comment. This phase needs no env name. Do not invent one, for example for a key secret.
18. **convex-test module globs.** The existing globs already cover every new call path:
    - `meetings.test.ts:11` has `room.ts`, `voice.ts` and `memory.ts`;
    - `memory.test.ts:11` has `meetings.ts`;
    - `draft.test.ts:9` has `draft.ts`.

    A new test that drives `meetings:book` from another suite must add `./meetings.ts`, `./room.ts`, `./voice.ts`, `./memory.ts` and `./crons.ts` plus a fetch stub. Otherwise scheduled functions fail with "Could not find module" (aimee-36 RESEARCH Pitfall 1). Prefer `t.run` inserts for seeds.
19. **`next build` type-checks tests and the harness.**
    - `tsconfig.json` includes `**/*.ts`. That covers `lib/**/*.test.ts`, `app/**/*.test.ts` and `.planning/**/qa-harness/**/*.ts`.
    - It excludes `convex/`, but the convex files that `app/` or `lib/` import are checked through those imports: `convex/lib/draft.ts`, `convex/lib/room.ts`, `convex/lib/site.ts`, `convex/lib/recap.ts`.
    - Strict TS and the no-`any` lint apply. New fixture fields need matching type fields: `lib/meetings.ts` `Meeting.emailKey?`, and route `Booked.emailKey?`.
20. **Vitest scope.** Only `convex/**`, `lib/**` and `app/**` tests run (`vitest.config.mts`). The fragment helper and its suite must live in `lib/`, and `lib/` tests run in node with no `window`.
21. **Docs.**
    - Do not add a `docs/ming` file (`lib/ming-kb.test.ts:70-74` pins the index count).
    - Leave the prompt and guardrail memory lines (`scripts/tavus-pal.mjs:274,575`) alone: the prompt has about 12 tokens of budget headroom, and phase 38 owns provisioning.
    - `lib/content.ts:1121,1126` and the `MeetingConfirmed` "same email" fact (pinned at `lib/meeting-confirmed-email.test.ts:24`) stay under D-11.
    - SI, never AI; no price, date, effort or team size on any new line.

## Metadata

**Analog search scope:**
- `convex/`, `convex/lib/`;
- `app/api/meetings/`, `app/api/tavus/tools/send-resource/`, `app/api/tavus/tools/recall-hindsight/`, `app/meeting(s)/[token]/`;
- `lib/`, `components/draft/`, `components/ConvexProvider.tsx`, `emails/`;
- the phase-28 `qa-harness/`;
- `MEETINGS-SETUP.md`, `docs/ming/`;
- `next.config.ts`, `tsconfig.json`, `vitest.config.mts`, `eslint.config.mjs`;
- `node_modules/next/dist/docs/01-app/`.

**Files scanned:** 46
**Tracked-source gate:** all 38 named source and test analogs confirmed with `git ls-files` (HEAD `17add15`)
**Pattern extraction date:** 2026-10-13
