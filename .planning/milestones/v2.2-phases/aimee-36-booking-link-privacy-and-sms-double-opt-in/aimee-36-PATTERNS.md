# Phase 36: Booking Link Privacy and SMS Double Opt-in - Pattern Map

**Mapped:** 2026-10-13
**Files analyzed:** 28 (14 code, 8 test, 6 docs)
**Analogs found:** 28 / 28 (4 are partial: a new function with no exact twin, mapped to its nearest in-file sibling)

Every analog below is git-tracked source (checked with `git ls-files`). No mirror paths. Line numbers are from the tree at mapping time; phases 34 and 35 may shift `convex/meetings.ts`, `convex/schema.ts` and `convex/lib/draft.ts`, so re-grep the anchor named next to each range before editing.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `convex/schema.ts` (`smsConsents` only) | model | CRUD | same table, `stoppedAt: v.optional(v.number())` (lines 25-32) | exact |
| `convex/lib/sms.ts` | utility (dependency-free, shared by both runtimes) | transform | itself (`SMS_MAX_PER_CALL`), plus `normalizeAuMobile`/`sydneyHour` moved from `convex/meetings.ts:160-181` | exact |
| `convex/sms.ts` (`consentFor` widened, `recordConsent` deleted, `requestOptin`, `confirmOptin`, `markOptinSent`, `releaseOptin` added) | service (Convex mutations) | CRUD + scheduler | `recordStop` (53-75) for upsert; `convex/meetings.ts` sweep plan leg (868-920) + `failSummon` (437-446) for write-then-schedule | exact (upsert) / role-match (scheduling) |
| `convex/meetings.ts` (`book` return, `notify` union and `ref.notify` type, sweep plan gate, helper imports) | service | request-response + batch | its own `create` return (`existing: true`, line ~262) and sweep gate (900-904) | exact |
| `convex/lib/draft.ts` (one `SAY` string) | config (copy) | transform | neighbouring `SAY.smsStopped` (line 112) | exact |
| `app/api/meetings/route.ts` | route (controller) | request-response | itself: fresh reply (255-262), pending reply for honeypot (`booking.states.pending`) | exact |
| `app/api/meetings/notify/route.ts` | route | event-driven (Convex to site) | its `plan-sms` branch | exact |
| `app/api/sms/inbound/route.ts` | route (webhook) | event-driven | itself (STOP branch 78-92) | exact |
| `app/api/tavus/tools/send-resource/route.ts` | route (tool) | request-response | itself, gate at 171-176 | exact |
| `lib/sms.ts` (`smsOptinText`, `SMS_OPTIN_REF`, `isYesMessage`, `reply stop`, `sendSms` flag/customRef/blocked, re-exports) | utility | transform + HTTP client | `smsInviteText` (81-83), `isStopMessage` (101-106), `sendSms` (119-139), re-export at 27 | exact |
| `lib/meetings.ts` (`sendOptinText`, `sendInviteText`, `sendPlanLinkText` gate) | service (site-side sender) | request-response (claim/send/settle) | `sendPlanLinkText` (240-333) and the route's `sendSmsInvite` (route.ts 65-116) | exact |
| `lib/content.ts` (hint) | config (copy) | n/a | itself, line 1161 | exact |
| `lib/phone.ts` | utility | transform | unchanged; `auMobile` is the site twin used by every sender | n/a (read only) |
| `components/booking/BookingFlow.tsx` | component | n/a | unchanged (renders hint at 224-226; pending title when `cardUrl` empty) | n/a (no edit) |
| `convex/sms.test.ts` | test (convex-test) | CRUD + scheduler | `convex/meetings.test.ts` harness (modules 9-12, `installFetch` 122-151, `notifyBodies` 120) | exact |
| `convex/meetings.test.ts` | test | CRUD + batch | its sweep plan-text cases (632-669 and siblings), repeat-booking cases (260-300) | exact |
| `lib/meetings-optin.test.ts` (new) | test | request-response | `lib/meetings-attendee.test.ts` (1-45, `mockSms` 145-191) | exact |
| `lib/meetings-attendee.test.ts` | test | request-response | itself; consent fixture at 146 | exact |
| `lib/sms.test.ts` | test | transform | itself (`sendSms` 40-86, templates 105-179) | exact |
| `app/api/sms/inbound/route.test.ts` | test | event-driven | itself (`signed()` 22-35) | exact |
| `app/api/meetings/route.test.ts` | test | request-response | itself (`installCalls` 43-58, contract 193-234) | exact |
| `app/api/meetings/notify/route.test.ts` | test | event-driven | itself (`plan-sms` cases) | exact |
| `app/api/tavus/tools/send-resource/route.test.ts` | test | request-response | itself (`mockSms` 249-260, consent fixtures 249, 325, 402, 435, 456, 478, 493, 510, 523) | exact |
| `MEETINGS-SETUP.md` | docs | n/a | its own section "The plan SMS consent kind" (229-238) | exact |
| `docs/ming/00-ming-brief.md` | docs | n/a | line 34 | exact |
| `docs/ming/09-tools-slides-and-voice.md` | docs | n/a | lines 73, 75, 89 | exact |
| `docs/ming/26-meeting-invites.md` | docs | n/a | line 21 | exact |
| `docs/ming/27-call-visuals.md` / `docs/ming/README.md` | docs | n/a | line 35 in each | exact |

## Pattern Assignments

### `convex/schema.ts` (model, CRUD)

**Analog:** same table, lines 25-32. Add the five fields as `v.optional(...)` next to `stoppedAt`, keep `consentedAt` required and the `by_phone` index unchanged:
```ts
  smsConsents: defineTable({
    phone: v.string(),
    consentedAt: v.number(),
    kinds: v.array(v.string()),
    stopped: v.boolean(),
    stoppedAt: v.optional(v.number()),
    updatedAt: v.number(),
  }).index("by_phone", ["phone"]),
```
Comment style to copy for the new block: the `smsInvites` comment (lines 34-37) and the `meetings.smsOptIn` comment ("Optional so rows created before the field read as ...", lines 55-57). `pendingMeetings` is `v.optional(v.array(v.string()))` (meeting ids as strings, like `smsInvites.meetingId`).

---

### `convex/lib/sms.ts` (utility, dependency-free)

**Analog:** the file itself (whole file, 8 lines) — header comment stating it is imported by both runtimes and has no imports:
```ts
// SMS send budget shared between the Next.js send paths and the Convex
// sweep. This module is dependency-free so both runtimes can import the
// single source of truth: lib/sms.ts re-exports it, convex/meetings.ts
// imports it directly (Convex cannot import server-only modules).
export const SMS_MAX_PER_CALL = 2;
```
**Move verbatim from `convex/meetings.ts` (157-181), adding `export`:**
```ts
function normalizeAuMobile(input: string): string | null {
  let digits = input.replace(/[\s\-.()]/g, "").replace(/^\+/, "");
  if (/^04\d{8}$/.test(digits)) digits = `61${digits.slice(1)}`;
  if (/^6104\d{8}$/.test(digits)) digits = `61${digits.slice(3)}`;
  return /^614\d{8}$/.test(digits) ? digits : null;
}
function sydneyHour(now: number): number | null {
  try {
    const hour = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Sydney", hour: "numeric", hour12: false }).format(
      new Date(now),
    );
    const parsed = Number.parseInt(hour, 10);
    return Number.isFinite(parsed) ? parsed % 24 : null;
  } catch {
    return null;
  }
}
```
New in this file: `SMS_QUIET_START_HOUR = 20`, `SMS_QUIET_END_HOUR = 8`, `OPTIN_TTL_MS`, `OPTIN_MAX_UNANSWERED`, `OPTIN_COUNT_WINDOW_MS`, `OPTIN_PENDING_MAX`, `nextSmsWindow` (RESEARCH Pattern 4) and `smsAllowed(consent, kind)`. Type `smsAllowed`'s parameter structurally (`{ stopped: boolean; confirmedAt?: number; kinds: string[] } | null | undefined`), never via `Doc<>` or `convex/values`, so the file stays import-free.

---

### `convex/sms.ts` (service, CRUD + scheduler)

**Analog A — guard + upsert by phone:** `recordStop` (lines 53-75). Every new mutation starts with `guard(args.secret)` (4-10) and looks the row up through `by_phone`:
```ts
export const recordStop = mutation({
  args: { secret: v.string(), phone: v.string() },
  handler: async (ctx, args) => {
    guard(args.secret);
    const now = Date.now();
    const found = await ctx.db
      .query("smsConsents")
      .withIndex("by_phone", (q) => q.eq("phone", args.phone))
      .first();
    if (!found) {
      await ctx.db.insert("smsConsents", {
        phone: args.phone,
        consentedAt: 0,
        kinds: [],
        stopped: true,
        stoppedAt: now,
        updatedAt: now,
      });
      return { ok: true as const };
    }
    await ctx.db.patch(found._id, { stopped: true, stoppedAt: now, updatedAt: now });
    return { ok: true as const };
  },
});
```
`requestOptin` inserts with the same `consentedAt: 0, kinds: []` convention but `stopped: false` (insert of a NEW row only; never patch `stopped: false` onto an existing row).

**Analog B — `consentFor` (12-23):** widen the returned object; today it drops every field not listed:
```ts
    if (!found) return null;
    return { phone: found.phone, consentedAt: found.consentedAt, kinds: found.kinds, stopped: found.stopped };
```
Add `confirmedAt`, `optinDueAt`, `optinSentAt`. Without this every site-side `smsAllowed` call fails closed and no text ever sends.

**Analog C — meeting lookup by string id:** `convex/meetings.ts` `get` / `markPlanSmsSent` (305-311, 334-347):
```ts
    const id = ctx.db.normalizeId("meetings", args.id);
    if (!id) return null;
    const meeting = await ctx.db.get(id);
```

**Analog D — scheduling `meetings:notify` from a mutation:** `convex/meetings.ts` `ref` (31-47) plus `failSummon` (443) / sweep (920):
```ts
const ref = {
  // ...
  notify: makeFunctionReference<"action", { id: Id; kind: "failed" | "recap" | "voice-recap" | "attendee-pdf" | "plan-sms" }, null>("meetings:notify"),
};
// ...
await ctx.scheduler.runAfter(0, ref.notify, { id: m._id, kind: "plan-sms" });
```
In `convex/sms.ts` declare a local `notifyRef = makeFunctionReference<"action", { id: GenericId<"meetings">; kind: "optin-sms" | "invite-sms" }, null>("meetings:notify")` (imports: `makeFunctionReference` from `convex/server`, `type GenericId` from `convex/values`, as `convex/meetings.ts:1-2`) and use `ctx.scheduler.runAt(due, notifyRef, { id, kind })`. Do NOT import `convex/meetings.ts` from `convex/sms.ts` (pulls Tavus/room modules into the sms module graph).

**Claim trio to keep unchanged (88-126):** `recordInviteSms` / `confirmInviteSms` / `releaseInviteSms`, keyed on the free-form `meetingId` string. The opt-in uses key `optin:<meetingId>:<optinDueAt>`, mirroring the `${id}:plan-pdf` precedent.

**Delete:** `recordConsent` (25-51) — the only writer of `stopped: false` on an existing row.

---

### `convex/meetings.ts` (service)

**`book` return (557-564)** — add `existing: created.existing === true`; `create` already returns it (`return { ok: true as const, id: same._id, existing: true };`) and `ref.create` already types it (lines 33-37):
```ts
    return {
      ok: true as const,
      id: created.id as string,
      status: final?.status ?? "scheduled",
      cardToken: final?.cardToken ?? "",
      error: final?.lastError ?? "",
    };
```
**`notify` (568-569) AND `ref.notify` type (46):** both unions gain `"optin-sms"` and `"invite-sms"` (the validator at 569 and the TypeScript literal union at 46 are two separate edits):
```ts
  args: { id: v.id("meetings"), kind: v.union(v.literal("failed"), v.literal("recap"), v.literal("voice-recap"), v.literal("attendee-pdf"), v.literal("plan-sms")) },
```
**Sweep plan gate (898-904)** — swap only the predicate:
```ts
      const to = normalizeAuMobile(m.phone);
      if (!to) continue;
      const consent = await ctx.db
        .query("smsConsents")
        .withIndex("by_phone", (q) => q.eq("phone", to))
        .first();
      if (!consent || consent.stopped || !consent.kinds.includes("plan")) continue;
```
becomes `if (!smsAllowed(consent, "plan")) continue;`. The quiet-hours line (913-914, `hour >= 20 || hour < 8`) may switch to the new constants; optional.
**Imports (line 7):** `import { SMS_MAX_PER_CALL } from "./lib/sms";` grows to include `normalizeAuMobile`, `sydneyHour`, `smsAllowed`; delete the local copies (157-181) and their comments. `create`'s repeat branch (247-262) keeps calling `normalizeAuMobile` unchanged.

---

### `convex/lib/draft.ts` (copy)

**Analog:** sibling SAY lines 110-115 (straight apostrophes, closing "Ove confirms it in writing."):
```ts
  smsConsent: "I can only text you if you've opted in to texts. Ove confirms it in writing.",
  smsStopped: "You've opted out of texts, so I won't text you. Ove confirms it in writing.",
```
Replace only the `smsConsent` value with the D-13 string. `BANNED` (26-37) is the copy guard the tests import.

---

### `app/api/meetings/route.ts` (route, request-response)

**Analog:** the file itself.

Type to extend (23-25):
```ts
type Booked =
  | { ok: false; reason: "slot_taken" | "rate_limited" | "busy" }
  | { ok: true; id: string; status: string; cardToken?: string; cardUrl?: string; error: string };
```
Delete: `type Consent` (33), `recordSmsInviteConsent` (35-58), `sendSmsInvite` (60-116), the calls at 245-253 and the `@/lib/phone` + `@/lib/sms` imports (9-18). Keep `mailMeeting` (208-243) exactly as is.

Best-effort Convex call pattern to copy for `requestOptin` (from the deleted `recordSmsInviteConsent`, 44-58), dropping the phone:
```ts
  try {
    await convexCall<{ ok: boolean }>("mutation", "sms:recordConsent", { secret: serverSecret(), phone: to, kinds: ["invite", "plan"] });
  } catch (err) {
    console.error("sms invite consent failed", { reason: err instanceof Error ? err.message : String(err) });
  }
```
New call shape: `convexCall("mutation", "sms:requestOptin", { secret: serverSecret(), meetingId: result.id })`, only when `smsOptIn` is true; log line `{ hop: "sms-optin", id: result.id, reason }`.

Reply today (255-262):
```ts
  return reply({
    ok: true,
    status: result.status,
    cardUrl,
    when,
    message: cardUrl ? (mode === "now" ? booking.states.joinNow : booking.confirm.title) : booking.states.pending,
  });
```
Insert before it: `if (result.existing) return reply({ ok: true, status: result.status, when, message: booking.states.pending });` — no `cardUrl` key at all (not `cardUrl: undefined` — `reply` JSON-serialises, so `undefined` would also vanish, but the explicit object without the key is what the test asserts).

---

### `app/api/meetings/notify/route.ts` (route, event-driven)

**Analog:** the `plan-sms` branch and kind check:
```ts
  if (
    !body.id ||
    (body.kind !== "failed" &&
      body.kind !== "recap" &&
      body.kind !== "voice-recap" &&
      body.kind !== "attendee-pdf" &&
      body.kind !== "plan-sms")
  ) {
    return Response.json({ ok: false }, { status: 400 });
  }
  // ...
  if (body.kind === "plan-sms") {
    if (!meeting.buildPlanPdfSentAt && meeting.buildPlanPdfError !== "sent_unconfirmed")
      return Response.json({ ok: true });
    await sendPlanLinkText(meeting);
    return Response.json({ ok: true });
  }
```
Add `optin-sms` and `invite-sms` to the 400 chain and two branches: `await sendOptinText(meeting); return Response.json({ ok: true });` and the same for `sendInviteText`. Import both from `@/lib/meetings` (line 3). Auth (`sameKey(... siteKey("notify"))`, line 10) unchanged.

---

### `app/api/sms/inbound/route.ts` (webhook, event-driven)

**Analog:** the file's own tail (72-92):
```ts
  let event: { type?: unknown; sender?: unknown; message?: unknown };
  // ...
  const type = typeof event.type === "string" ? event.type : "";
  const message = typeof event.message === "string" ? event.message : "";
  const shouldRecord = type === "unsubscribe" || (type === "inbound" && isStopMessage(message));
  if (!shouldRecord) return ack();
  const phone = typeof event.sender === "string" ? auMobile(event.sender) : null;
  if (!phone) return ack();
  try {
    await convexCall("mutation", "sms:recordStop", { secret: toolSecret(), phone });
  } catch {
    console.error("sms inbound failed", { hop: "convex" });
  }
  return ack();
```
Extend the event type with `original_custom_ref?: unknown`; read it with the same `typeof === "string"` guard; branch per RESEARCH Pattern 3. Empty-status responses already in the file to copy for the 503: `return new Response(null, { status: 413 });` (line 50). Keep `toolSecret()` (not `serverSecret()`): it is this route's existing secret accessor (`lib/tavus-tool-body.ts:51-53`, same env name). Import `isYesMessage`, `SMS_OPTIN_REF` from `@/lib/sms` (line 4). Nothing before line 72 changes.

---

### `app/api/tavus/tools/send-resource/route.ts` (tool route)

**Analog:** its gate (171-176) and local `Consent` type (42-47):
```ts
  const consent = await loadTool<Consent>("query", "sms:consentFor", { secret: toolSecret(), phone: to });
  if (!consent.ok) return speak({ ok: false, reason: "sms", say: SAY.smsFailed });
  if (!consent.value || consent.value.stopped || !consent.value.kinds.includes(SMS_KINDS[kind].smsKind)) {
    if (consent.value?.stopped) return speak({ ok: false, reason: "stopped", say: SAY.smsStopped });
    return speak({ ok: false, reason: "consent", say: SAY.smsConsent });
  }
```
Becomes: `if (consent.value?.stopped) -> stopped; if (!smsAllowed(consent.value, SMS_KINDS[kind].smsKind)) -> consent`. Add `confirmedAt?: number` to `Consent`. Import `smsAllowed` from `@/lib/sms` (block at 6-15). The `smsOptIn` check (180-182) and everything after stay.

---

### `lib/sms.ts` (utility)

**Re-export pattern (25-27)** — extend for `smsAllowed`, the quiet-hour constants (replacing local 22-23):
```ts
// Single source of truth lives in convex/lib/sms.ts so the Convex sweep can
// share the budget without importing server-only code.
export { SMS_MAX_PER_CALL } from "@/convex/lib/sms";
```
Note `smsQuietHours` (94-99) references `SMS_QUIET_START_HOUR`/`END` by name in this module: a pure `export { ... } from` does not bind them locally, so use `import { SMS_QUIET_START_HOUR, SMS_QUIET_END_HOUR, ... } from "@/convex/lib/sms"` plus `export { ... }`.

**Template pattern (77-83)** for `smsOptinText()`:
```ts
// Booking-time invite: the room link by text at confirmation, fixed copy so a
// name never lands in the text (keeps GSM-7 and the one-segment budget). ...
export function smsInviteText(meetingUrl: string) {
  return `Your Spectrum Web Co meeting is booked: ${meetingUrl}${SMS_OPTOUT_TOKEN}`;
}
```
**Matcher pattern (101-106)** for `isYesMessage` and the `reply stop` addition:
```ts
const STOP_WORDS = ["stop", "stopall", "unsubscribe", "cancel", "end", "quit", "opt out", "optout", "remove"];

export function isStopMessage(text: string) {
  const normalised = text.trim().toLowerCase().replace(/\s+/g, " ").replace(/[^a-z ]/g, "");
  return STOP_WORDS.some((word) => normalised === word || normalised.startsWith(`${word} `));
}
```
**`sendSms` (119-139)** — add the fifth param, top-level `shorten_urls: false`, `custom_ref`, and the `blocked` arm:
```ts
      body: JSON.stringify({ messages: [{ to, message, sender: config.sender }] }),
  // ...
    if (res.ok && result?.status === "success") return { ok: true, id: String(result.message_id ?? "") };
    return { ok: false, status: res.status, reason: String(result?.error ?? result?.status ?? data.error ?? data.message ?? res.statusText) };
  } catch (err) {
    return { ok: false, status: 0, reason: err instanceof Error ? err.name : "network" };
  }
```
`SmsResult` (line 11) failure arm gains `blocked: boolean`; set it on both `return { ok: false ... }` lines (catch arm: `false`).

---

### `lib/meetings.ts` (`sendOptinText`, `sendInviteText`, gate swap)

**Analog:** `sendPlanLinkText` (240-333). Copy its whole shape: fresh `getMeeting` snapshot, early silent returns, consent lookup with a logged transport failure, claim with three distinct outcomes, send inside try, release on failure, confirm on success, outer catch with `{ hop, id }`.
```ts
    const m = (await getMeeting(meeting._id).catch(() => null)) ?? meeting;
    // ...
    if (m.smsOptIn !== true) return;
    const to = auMobile(m.phone ?? "");
    if (!to) return;
    const secret = serverSecret();
    const consent = await convexCall<{ kinds: string[]; stopped: boolean } | null>("query", "sms:consentFor", {
      secret,
      phone: to,
    }).catch(() => undefined);
    if (consent === undefined) {
      console.error("meeting plan sms consent lookup failed", { hop: "plan-sms", id: meeting._id });
      return;
    }
    if (!consent || consent.stopped || !consent.kinds.includes("plan")) return;   // -> !smsAllowed(consent, "plan")
    if (smsQuietHours()) return;
    // ...
    const token = m.cardToken ?? "";
    if (!/^[a-f0-9]{32}$/.test(token)) return;
    const origin = (m.siteUrl || site.url).replace(/\/$/, "");
    const text = smsPlanPdfText(`${origin}${cardPath(token)}/plan.pdf`);
    if (!smsFitsBudget(expandOptOutToken(text), 1)) return;
    const config = smsConfig();
    if (!config) return;
    const key = `${m._id}:plan-pdf`;
    const claim = await convexCall<{ ok: boolean; duplicate: boolean }>("mutation", "sms:recordInviteSms", {
      secret,
      meetingId: key,
      phone: to,
    }).catch(() => null);
    if (!claim) { console.error("meeting plan sms claim failed", { hop: "plan-sms", id: meeting._id }); return; }
    if (!claim.ok) { console.error("meeting plan sms claim rejected", { hop: "plan-sms", id: meeting._id }); return; }
    if (claim.duplicate) return;
    let ok = false;
    try {
      ok = (await sendSms(to, text, config, smsIdempotencyKey("plan-pdf", m.tavusConversationId ?? m._id))).ok;
    } catch {
      ok = false;
    }
    if (!ok) {
      await convexCall("mutation", "sms:releaseInviteSms", { secret, meetingId: key }).catch((err) => console.error(/* ... */));
      console.error("meeting plan sms failed", { hop: "plan-sms", id: meeting._id });
      return;
    }
    await convexCall("mutation", "sms:confirmInviteSms", { secret, meetingId: key }).catch(/* ... */);
```
- `sendInviteText`: claim key `m._id` (the deleted route used `meetingId`), idempotency `smsIdempotencyKey("invite", m._id)`, text `smsInviteText(`${origin}${cardPath(token)}`)`, gate `smsAllowed(consent, "invite")`, plus active status (`requested|scheduled|joining|live`) and `m.endsAt > Date.now()`. Hops: `{ hop: "invite-sms", id }`.
- `sendOptinText`: key `optin:${m._id}:${due}`, idempotency `smsIdempotencyKey("optin", `${m._id}-${due}`)`, `sendSms(..., SMS_OPTIN_REF)`, `auMobile(config.sender)` required, release paths call `sms:releaseOptin { secret, phone: to }`, success calls `sms:markOptinSent`. Keep the result object (`const result = await sendSms(...)`) instead of `.ok` so `result.blocked` can trigger `sms:recordStop`.
- Imports (1-19): add `cardPath` already imported; add `smsAllowed`, `smsInviteText`, `smsOptinText`, `SMS_OPTIN_REF` to the `@/lib/sms` block.
- Once-per-process warning for the alphanumeric sender: no server-side precedent survives (phase 29's `smsOptOutLine` warning was removed; the only module-level once-flags left are client-side, e.g. `lib/motion/transition.ts:62-65` `let entryTaken = false`). A module-level `let optinSenderWarned = false` in `lib/meetings.ts` is the boring equivalent.
- Discretion (CONTEXT): a private `claimSendSettle({ key, to, text, config, idemKey, customRef, hop, id })` in this file may serve all three senders; `sendPlanLinkText` keeps its `markPlanSmsSent` after confirm.

---

### `lib/content.ts` (copy)

Line 1161, inside `booking.states.smsOptIn`; replace only `hint` with the D-14 string (curly `’`, like `pending` at 1158 and `offline` at 1164). Label at 1160 unchanged.

---

## Test Pattern Assignments

### `convex/sms.test.ts` (extend)

**Module glob — copy from `convex/meetings.test.ts:9-12`:**
```ts
const modules = {
  "./_generated/api.js": async () => ({}),
  ...import.meta.glob(["./meetings.ts", "./lib/*.ts", "./crons.ts", "./voice.ts", "./room.ts"]),
};
```
For sms.test.ts: `import.meta.glob(["./sms.ts", "./meetings.ts", "./lib/*.ts"])` is the minimum (`meetings:notify` -> `meetings:getInternal`, both in `meetings.ts`; `meetings.ts` only imports `./lib/*`). Add `./room.ts`/`./voice.ts` only if a test books through `meetings:book`; seeding meetings with `t.run(ctx => ctx.db.insert("meetings", {...}))` avoids that.

**Fetch stub + notify capture — copy `installFetch` (122-151) reduced to the notify branch, and `notifyBodies` (120):**
```ts
const notifyBodies = () => calls.filter((c) => c.url.includes("/api/meetings/notify")).map((c) => JSON.parse(String(c.init?.body)));
// ...
      if (u.includes("/api/meetings/notify")) return Response.json({ ok: true });
```
**Scheduling assertions — copy the sweep test idiom (632-669):**
```ts
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
    // ...
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(notifyBodies()).toContainEqual({ id: res.id, kind: "plan-sms" });
```
sms.test.ts today only calls `vi.useFakeTimers()` per test (lines 128, 144); scheduling tests need fake timers before `finishAllScheduledFunctions`. `SITE_SERVER_SECRET` is already set (line 20-22), which `siteKey("notify")` requires (`convex/lib/keys.ts:6-8`).

Delete the three `recordConsent` cases (28-71 except the null and `recordStop`-only cases) and the `recordConsent` reference (line 13); replace with `requestOptin` / `confirmOptin` / STOP-sticky cases.

### `convex/meetings.test.ts` (extend)

- Repeat booking `existing` flag: extend "returns the existing meeting when the same booking is submitted twice" (~260) and "takes the latest checkbox on a repeat booking" (279-288): `expect(again).toMatchObject({ ok: true, id: first.id, existing: true })`; a fresh book asserts `existing` is false.
- Consent fixtures to update (all insert `smsConsents` and expect a send): lines 648, 695, 702, 752, 805, 839, 891, 940. Add `confirmedAt: Date.now()` to each insert that expects `plan-sms`; add one case with the same row minus `confirmedAt` expecting `notifyBodies()` empty and `planSmsAttempts` undefined (copy 748-787).
- Line 1132 inserts `{ phone: "+61400000000", kinds: ["booking"] }` for a voice case: unaffected (new fields optional).

### `lib/meetings-optin.test.ts` (new)

**Copy header and fixture from `lib/meetings-attendee.test.ts:1-33`:**
```ts
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";

vi.mock("@/lib/convex/server", () => ({ convexCall: vi.fn() }));
vi.mock("@/lib/mailers", () => ({ mailMeetingRecap: vi.fn(), mailBuildPlanPdf: vi.fn() }));

import { convexCall } from "@/lib/convex/server";
import { SMS_OPTOUT_TOKEN, expandOptOutToken, smsFitsBudget } from "./sms";
import { sendAttendeePdf, type Meeting } from "./meetings";

const call = vi.mocked(convexCall);
const TOKEN = "ab".repeat(16);
function meeting(over: Partial<Meeting> = {}): Meeting { return { _id: "meet1", /* ... */ cardToken: TOKEN, ...over }; }
```
**Copy `mockSms` / `sentMessage` / env + clock setup from 148-191:**
```ts
    call.mockImplementation(async (_kind, name: string) => {
      if (name === "meetings:get") return { ...smsMeeting(), ...overrides.fresh };
      if (name === "sms:consentFor") return overrides.consent !== undefined ? overrides.consent : consent;
      if (name === "sms:recordInviteSms") return overrides.claim ?? { ok: true, duplicate: false };
      return { ok: true };
    });
    const fetcher = vi.fn().mockResolvedValue(Response.json({ results: [{ to: "61412345678", status: "success", message_id: "sms-1" }] }));
    vi.stubGlobal("fetch", fetcher);
  // ...
  beforeEach(() => {
    vi.stubEnv("MOBILE_MESSAGE_API_USERNAME", "api-user");
    vi.stubEnv("MOBILE_MESSAGE_API_PASSWORD", "api-pass");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
```
For `sendOptinText` also `vi.stubEnv("MOBILE_MESSAGE_SENDER", "0412000000")` (a number sender) and one case leaving it unset (default `SpectrumWeb`) that asserts no claim and no fetch. Blocked: `Response.json({ results: [{ status: "blocked" }] })` and assert `sms:recordStop` was called. Log assertion idiom: `vi.spyOn(console, "error")` + `toHaveBeenCalledWith("...", { hop, id: "meet1" })` (lines 302-318).

### `lib/meetings-attendee.test.ts` (fixture)

Line 146 `const consent = { phone: "61412345678", consentedAt: Date.now(), kinds: ["invite", "plan"], stopped: false };` gains `confirmedAt: Date.now()`; add a case with the row minus `confirmedAt` expecting no fetch (copy "skips the text without plan consent", 208-213).

### `lib/sms.test.ts` (extend)

- `sendSms` body assertion (line 54) is a strict `toEqual` and WILL break: becomes `{ shorten_urls: false, messages: [{ to, message: "hi", sender: "SpectrumWeb" }] }`. Failure-result assertions (80-84) are strict `toEqual` and need `blocked: false`; add a `status: "blocked"` case expecting `blocked: true`.
- `smsOptinText` copy test: copy "keeps the invite text name-free..." (107-120) — exact string, ends with `SMS_OPTOUT_TOKEN`, `expandOptOutToken(text).length` is 122, `isGsm7`, `smsSegments === 1`; plus no `http`, no digit, and `BANNED` (import from `@/convex/lib/draft`) does not match it, the hint (`booking.states.smsOptIn.hint` from `@/lib/content`) or `SAY.smsConsent`.
- `isYesMessage` truth table: copy the loop style of 97-104 (`expect(isStopMessage(text), text).toBe(true)`), and add `"reply stop"` / `"Reply STOP"` to the STOP-true loop.

### `app/api/sms/inbound/route.test.ts` (extend + flake fix)

- `signed()` helper (22-35) stays; the YES payload adds `original_custom_ref: "swc-optin"`.
- Flake fix for "rejects missing, non-numeric, stale and future timestamps" (54-80): pin the clock before computing `now`: `vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-09T03:00:00Z"));` then `±300` accepted and `±301` rejected. `toFake: ["Date"]` matters: the route reads the body through a `ReadableStream` reader, which must keep real timers/microtasks. Add `vi.useRealTimers()` to the `afterEach` at line 43.
- Rewrite "still answers 200 when Convex fails" (245-253) to expect `res.status` 503 and `await res.text()` empty; keep `errors` called once.
- Extend "never logs a phone number or message text" (255-264) with a YES that fails Convex (503 path); the regex gains `YES`.

### `app/api/meetings/route.test.ts` (rewrite the sms block)

- Mock factories at 8-22: the route will no longer import `@/lib/sms` or `@/lib/phone`; drop the `@/lib/sms` mock and its imports (28) once nothing references them.
- `installCalls` (43-58): replace the `sms:recordConsent` / `sms:consentFor` / `sms:recordInviteSms` branches with `if (name === "sms:requestOptin") return opts.requestOptinFails ? throw : { action: "request" }`; add `existing?: boolean` to the `meetings:book` reply.
- The "sms opt-in" describe (94-191) is rewritten: ticked -> one `sms:requestOptin` call with exactly `{ secret, meetingId: "m1" }` (assert no `phone` key); unticked -> no call; `requestOptin` throwing -> still 200; `sendSms` never imported.
- Repeat contract (copy 194-201):
```ts
    const body = await res.json();
    expect(body).toMatchObject({ ok: true, cardUrl: `https://www.spectrumweb.co/meeting/${CARD_TOKEN}` });
    expect(body).not.toHaveProperty("roomUrl");
```
For `existing: true`: `expect(body).not.toHaveProperty("cardUrl")`, `expect(JSON.stringify(body)).not.toMatch(/[a-f0-9]{32}|\/meeting\//)`, `body.message === booking.states.pending`, and `mail.mock.calls[0][0].cardUrl` still equals the card URL with `email` equal to the submitted lowercased address.
- Scheduled case at 236-290 asserts `sms:recordConsent` and `sms` once (287-289): update to `sms:requestOptin`.

### `app/api/meetings/notify/route.test.ts` (extend)

Add `sendOptinText: vi.fn()`, `sendInviteText: vi.fn()` to the `@/lib/meetings` mock (3-9) and `mockReset` them in `beforeEach`. Copy "texts only for plan-sms once the attendee email has landed" for each new kind; add both to the "rejects unknown kinds" negative assertions.

### `app/api/tavus/tools/send-resource/route.test.ts` (fixtures)

Every `consent`/`planConsent` fixture (249, 325, 402, 435, 456, 478, 493, 510, 523) gains `confirmedAt: Date.now()` where the case expects a send or a later gate. Add one case: `{ ...planConsent, confirmedAt: undefined }` -> `{ ok: false, reason: "consent", say: SAY.smsConsent }` and no fetch (copy 292-301). The STOP case (410-413) keeps answering `stopped`.

## Shared Patterns

### Secret guard (all new Convex functions)
**Source:** `convex/sms.ts:4-10`
```ts
function guard(secret: string) {
  const expected = process.env.SITE_SERVER_SECRET ?? "";
  if (!expected || secret.length !== expected.length) throw new Error("unauthorized");
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ secret.charCodeAt(i);
  if (diff !== 0) throw new Error("unauthorized");
}
```
**Apply to:** `requestOptin`, `confirmOptin`, `markOptinSent`, `releaseOptin` — all public `mutation` from `./lib/fn` with `secret: v.string()` first.

### Best-effort, number-free logging
**Source:** `lib/meetings.ts:308-318` and `app/api/sms/inbound/route.ts:89-91`
```ts
      console.error("meeting plan sms failed", { hop: "plan-sms", id: meeting._id });
```
**Apply to:** every new log in `lib/meetings.ts`, the booking route's `requestOptin` catch and the inbound route. Keys carry meeting ids only; never `to`, `phone`, `sender` or `message`.

### Claim-then-confirm-or-release
**Source:** `convex/sms.ts:77-126` (comment at 77-87 states the at-most-once trade-off) and the caller at `lib/meetings.ts:283-333`.
**Apply to:** `sendInviteText` (key `m._id`), `sendOptinText` (key `optin:<id>:<due>`). Any existing row is a duplicate; release only on provider failure.

### Convex-scheduled site send
**Source:** `convex/meetings.ts:568-587` (`notify` POSTs `{ id, kind }` with `x-site-key`), `app/api/meetings/notify/route.ts` dispatch.
**Apply to:** `optin-sms`, `invite-sms` scheduled by `requestOptin` / `confirmOptin` via `ctx.scheduler.runAt(due, ...)`.

### Fail closed on consent
**Source:** the four gates (route.ts 79 deleted, `lib/meetings.ts:270`, `convex/meetings.ts:904`, send-resource 173). **Apply:** one predicate `smsAllowed` everywhere, per-booking `smsOptIn === true` checks stay.

### Copy guard
**Source:** `convex/lib/draft.ts:26-37` `BANNED`. **Apply to:** tests over the hint, `smsOptinText()`, `SAY.smsConsent`.

## No Analog Found (use RESEARCH patterns)

| File / symbol | Role | Data Flow | Reason | Use instead |
|---|---|---|---|---|
| `convex/lib/sms.ts` `nextSmsWindow` | utility | transform | No "next allowed time" helper exists; the sweep only holds (`continue`) in quiet hours | RESEARCH Pattern 4, built on the moved `sydneyHour` |
| `convex/sms.ts` `requestOptin` state machine | service | CRUD + scheduler | No existing mutation reads a meeting and a consent row and schedules from the result | RESEARCH Pattern 2; upsert from `recordStop`, scheduling from the sweep |
| `lib/sms.ts` `isYesMessage` | utility | transform | Nearest is `isStopMessage`, but YES needs exact-match with NFKC and full non-letter collapse | RESEARCH Code Examples |
| inbound 503-on-Convex-failure | route | event-driven | The route always acks today | RESEARCH Pattern 3; empty-body style from the 413 response |

## Planner Gotchas

1. `sms:consentFor` (convex/sms.ts:21) returns a hand-picked object. If it is not widened with `confirmedAt` in the same plan as the gate swap, every site-side gate fails closed and all texts stop — silently, because the plan-text path treats "not allowed" as a silent skip.
2. `meetings:notify` kinds live in two places: the validator (`convex/meetings.ts:569`) and the `ref.notify` TypeScript type (line 46). CONTEXT names only 569. The notify route's 400 chain is a third.
3. `meetings:notify` takes `v.id("meetings")`, not a string. In `confirmOptin`, pass the result of `ctx.db.normalizeId("meetings", id)`; skip ids that normalise to null.
4. Do not import `convex/meetings.ts` into `convex/sms.ts`; use a local `makeFunctionReference(... "meetings:notify")`. `convex/lib/sms.ts` must keep zero imports (both runtimes, esbuild browser check from phase 27/29).
5. `lib/sms.ts` `smsQuietHours` uses the quiet-hour constants locally; a bare `export { } from` re-export does not bind them in-module. Import and re-export.
6. Strict `toEqual` assertions in `lib/sms.test.ts` (54, 80-84) break when `shorten_urls` and `blocked` are added. `app/api/auth/sms-hook/route.test.ts` reads only `messages[0]` and is unaffected.
7. `app/api/meetings/route.test.ts` mocks `@/lib/sms` and `@/lib/meetings` wholesale (8-22). After the route stops importing `@/lib/sms`, the sms-opt-in describe (94-191) and the scheduled case (287-289) assert calls that no longer happen and must be rewritten, not patched.
8. `convex/sms.test.ts` has no fake timers in `beforeEach` and no fetch stub; scheduled `meetings:notify` needs both, plus `./meetings.ts` in the glob. Seed meetings with `t.run` instead of `meetings:book` to avoid the Tavus/room module graph.
9. Inbound flake fix: `vi.useFakeTimers({ toFake: ["Date"] })` only — faking all timers can stall the stream reader the route uses. Restore in `afterEach`.
10. The inbound route uses `toolSecret()` for Convex, not `serverSecret()`; keep it (same env name, different helper).
11. Phone twins: `auMobile` (`lib/phone.ts`) and `normalizeAuMobile` strip the same characters in a different regex order; both produce `614xxxxxxxx`. `markOptinSent`/`releaseOptin`/`confirmOptin` are keyed by that normalised form; pass `auMobile(...)` output, never the raw stored phone.
12. `requestOptin` must check `stopped` before any write. The only `stopped: false` allowed in `convex/` after this phase is on a fresh insert; grep for it.
13. Eight `smsConsents` fixtures in `convex/meetings.test.ts` (648, 695, 702, 752, 805, 839, 891, 940), one in `lib/meetings-attendee.test.ts` (146) and nine in the send-resource test need `confirmedAt` or their positive cases flip to "nothing sent".
14. The booking route's `requestOptin` result must not change the HTTP reply, and the call happens after `mailMeeting`. On a repeat booking the mail still carries `cardUrl`; only the HTTP body drops it.
15. Docs: the old hint string appears in MEETINGS-SETUP.md:230 and docs/ming/09:89; both must equal the new `lib/content.ts:1161` string byte for byte (curly apostrophe). `sms:recordConsent` is named in MEETINGS-SETUP.md:230 and docs/ming/26:21. `scripts/tavus-pal.mjs:257` ("A text needs a stored opt-in.") is out of scope (phases 34/37).
16. Shared files with phases 34/35: keep hunks local in `convex/meetings.ts` (`book` return, `ref.notify`, `notify` args, sweep plan gate, helper removal at 157-181), `convex/schema.ts` (`smsConsents` only) and `convex/lib/draft.ts` (one SAY value). Moving `normalizeAuMobile`/`sydneyHour` deletes lines 157-181, which sit above `create`; phase 35 edits `tavusEvent` (~588), so no overlap, but line numbers shift.

## Metadata

**Analog search scope:** `convex/`, `lib/`, `app/api/meetings`, `app/api/sms`, `app/api/tavus/tools/send-resource`, `app/api/auth/sms-hook`, `components/booking`, `MEETINGS-SETUP.md`, `docs/ming/`
**Files scanned:** 30
**Pattern extraction date:** 2026-10-13
