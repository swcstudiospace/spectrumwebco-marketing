---
phase: 29-milestone-audit-gap-closure
reviewed: 2026-10-12T12:00:00Z
depth: standard
files_reviewed: 39
files_reviewed_list:
  - app/api/meetings/route.ts
  - app/api/meetings/route.test.ts
  - app/api/sms/inbound/route.ts
  - app/api/sms/inbound/route.test.ts
  - app/api/tavus/tools/send-resource/route.ts
  - app/api/tavus/tools/send-resource/route.test.ts
  - app/meeting/[token]/plan.pdf/route.ts
  - app/meeting/[token]/plan.pdf/route.test.ts
  - app/ming/presentations/[slug]/route.ts
  - app/ming/presentations/[slug]/route.test.ts
  - components/draft/CallAgenda.tsx
  - components/draft/MingRoom.tsx
  - convex/draft.ts
  - convex/draft.test.ts
  - convex/lib/sms.ts
  - convex/meetings.ts
  - convex/meetings.test.ts
  - convex/schema.ts
  - emails/MeetingRecap.tsx
  - lib/build-plan-pdf.tsx
  - lib/build-plan-pdf.test.ts
  - lib/call-agenda-view.test.ts
  - lib/call-scene.ts
  - lib/call-visuals.test.ts
  - lib/content.ts
  - lib/discovery-checklist.test.ts
  - lib/discovery-checklist.ts
  - lib/discovery-prompts.test.ts
  - lib/discovery-prompts.ts
  - lib/meetings-attendee.test.ts
  - lib/meetings.ts
  - lib/ming-decks.test.ts
  - lib/ming-venue.test.ts
  - lib/next-question-agreement.test.ts
  - lib/recap.ts
  - lib/recap.test.ts
  - lib/site-key-parity.test.ts
  - lib/sms.test.ts
  - lib/sms.ts
  - next.config.ts
  - scripts/tavus-pal.mjs
findings:
  critical: 1
  warning: 2
  info: 7
  total: 10
status: issues_found
---

# Phase 29: Code Review Report

**Reviewed:** 2026-10-12T12:00:00Z
**Depth:** standard
**Files Reviewed:** 39
**Status:** issues_found

## Summary

Reviewed all 39 Phase 29 files at standard depth against current content plus the
full-phase diff (`f8bc9fe..HEAD`; `bbbb518` is a mid-phase replan, so the config
`diff_base` alone understates the footprint). The SMS consent architecture is
sound: per-booking `smsOptIn` is stored, required on all three plan-text paths,
and absent reads as not opted in; claim-then-confirm/release ordering is correct
on every sender; no number or message text reaches any log. One BLOCKER (webhook
signature hashed over re-encoded text, not received bytes), two WARNINGs
(unbounded body read; punctuated STOP ignored), seven INFOs (mostly test
hygiene). No secrets, no unsafe HTML in scope, no missing awaits, no Convex
import violations.

Verdicts on the ten orchestrator risks:

1. **Inbound webhook — ISSUE (CR-01).** `request.text()` decodes to string
   (BOM stripped, invalid bytes become U+FFFD) and the HMAC runs over the
   re-encoded string, not the exact bytes the provider signed. `arrayBuffer()`
   bytes are the correct, byte-exact input. `sender`-only confirmed,
   `to` never read, log silence proven by test. `Number()` on content-length
   is safe-direction (NaN/garbage bypasses only the pre-check; the measured
   read still 413s). 413-before-auth is an accepted, forced trade-off (HMAC
   needs the body, so bounding must precede verification; the oracle reveals
   only the cap). No replay protection beyond the 5-minute window is needed
   (replay only re-records idempotent STOP). Uppercase hex signatures are
   wrongly rejected — fold case normalisation into the CR-01 fix.
2. **`{optout}` token — no issue.** All three senders budget
   `expandOptOutToken(text)` at one segment and send the literal token;
   `smsText` untouched; grep confirms the literal token reaches only provider
   request bodies, never email/UI/logs. The 20-char `X` stand-in is a valid
   worst-case septet count for both documented expansions.
3. **SMS consent — no issue.** Invite needs this-request checkbox plus stored
   `invite` kind; plan text / sweep retry / notify `plan-sms` / in-call
   `sms-plan` all need stored `plan` kind + `smsOptIn === true` + STOP +
   quiet hours + budget + claim. Repeat booking patches latest checkbox both
   directions. Shared `${id}:plan-pdf` claim key plus `sms:plan` marker plus
   `planSmsSentAt` collapse in-call/automatic races to one send; confirm on
   success / release on failure is ordered correctly on all three senders.
4. **Convex deploy safety — no issue.** `smsOptIn` is `v.optional(v.boolean())`
   in schema, `MeetingDoc`, `CreateArgs`, `book` args and `Meeting`
   (lib + test Doc types); all gates use `!== true`; no `node:` or `@/`
   imports in any convex file (grep-clean).
5. **`setPlan` clearing — no issue.** Copy-plus-`delete` then `db.patch`
   replaces the nested draft, so the keys are truly removed; beats survive;
   same-plan keeps everything. `chooseShape` writes plan+shape atomically;
   `claimBuildPlanPdf` returns duplicate on `sent_unconfirmed` and all
   callers (send path, sweep, notify) fall through to the link text.
6. **Recap/PDF parity — no issue.** `Your pick:` marker, all three checklist
   sentences verbatim, catalogue-titled chosen shape, `cardUrl` in both
   renders; BANNED guard covers marker, checklist line and beats; epoch PDF
   dates, no clocks/randomness, logo from the same file — parity is structural.
7. **Room/checklist — no issue.** Live regions carry count+phase only
   (minutes/`Next:` outside); deck live and agenda next resolve to one
   checklist index, pinned across all 128 beat combinations; fallback passes
   stored beats to a pure function (no loop, no fetch); progressbar semantics
   kept (`deckSignature` already moves with beats, so the narrow sceneStamp
   is fine).
8. **KB guards — no issue, two INFOs.** Regexes are adequate tripwires;
   parity-test imports are side-effect-free; tracing include matches Next.js
   route-glob semantics. Blog venue fix has no guard (IN-06); negation
   allow-list is narrow by design (noted, no change).
9. **Test quality — INFOs only (IN-01, IN-02, IN-03).** The `join(" ")`
   dodge, mock-echo token assertions, and the stray `sms:card` marker.
10. **Unanticipated — two INFOs.** Sweep attendee loop skips on any
    `buildPlanPdfError` while the plan-sms leg pins `=== "sent_unconfirmed"`
    (IN-05); consent-transport failure is silent (IN-07). No secrets/phones
    in logs, no unbounded sweep/PDF work, no in-scope unsafe HTML, no
    missing awaits.

## Critical Issues

### CR-01: Inbound signature hashed over re-encoded text, not received bytes

**File:** `app/api/sms/inbound/route.ts:22-41`
**Severity:** BLOCKER
**Issue:** The provider signs `${timestamp}.${raw_body}` over the exact bytes
received, but the handler verifies against `await request.text()`: UTF-8
decoded with BOM stripped and invalid bytes replaced by U+FFFD, then
re-encoded by `createHmac.update(string)`. Any BOM, non-UTF8 byte, or
encoding edge makes a legitimate webhook fail verification (empty 401), so a
real STOP is dropped and texting continues after opt-out — a compliance
failure, not just a 401. `Buffer.byteLength(raw)` (line 24) likewise measures
the re-encoded string, not wire bytes. Separately, the compare rejects
uppercase hex signatures (equal length, different bytes → 401); hex should be
compared case-insensitively.
**Fix:**
```ts
const bytes = Buffer.from(await request.arrayBuffer().catch(() => new ArrayBuffer(0)));
if (bytes.length > MAX_BYTES) return new Response(null, { status: 413 });
// ... timestamp checks unchanged ...
const signature = (request.headers.get("x-mm-signature") ?? "").toLowerCase();
const expected = createHmac("sha256", secret)
  .update(Buffer.concat([Buffer.from(`${timestamp}.`, "utf8"), bytes]))
  .digest("hex");
const actual = Buffer.from(signature, "utf8");
const wanted = Buffer.from(expected, "utf8");
if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return unauthorised();
let event: { type?: unknown; sender?: unknown; message?: unknown };
try {
  event = JSON.parse(new TextDecoder("utf-8", { fatal: false }).decode(bytes));
} catch {
  return ack();
}
```

## Warnings

### WR-01: Body is fully buffered before the size check (DoS on a public route)

**File:** `app/api/sms/inbound/route.ts:22-24`
**Issue:** The content-length pre-check is bypassed when the header is
missing or unparseable (chunked encoding, `Number("abc")` → NaN → comparison
false), and `request.text()` then buffers the entire body before line 24
measures it. An unauthenticated caller can force multi-megabyte allocations
per request.
**Fix:** Read through a bounded reader instead of `text()`/`arrayBuffer()`:
```ts
const chunks: Uint8Array[] = [];
let seen = 0;
const reader = request.body?.getReader();
if (reader) {
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    seen += value.length;
    if (seen > MAX_BYTES) { await reader.cancel(); return new Response(null, { status: 413 }); }
    chunks.push(value);
  }
  reader.releaseLock();
}
const bytes = Buffer.concat(chunks);
```
(Combine with the CR-01 fix so the HMAC also runs over these bytes.)

### WR-02: `isStopMessage` misses punctuated STOP replies

**File:** `lib/sms.ts:101-105`
**Issue:** Matching is strict equality or `startsWith(word + " ")`, so
`"STOP!"`, `"Stop."`, `"END!!"` are not STOP. On alphanumeric senders the
platform does not auto-process STOP, so a punctuated reply arrives as an
`inbound` event, is ignored, and texting continues after an opt-out attempt.
Pre-existing (not introduced this phase), compliance-adjacent.
**Fix:**
```ts
export function isStopMessage(text: string) {
  const normalised = text.trim().toLowerCase().replace(/\s+/g, " ").replace(/[^a-z ]/g, "");
  return STOP_WORDS.some((word) => normalised === word || normalised.startsWith(`${word} `));
}
```
(Keep the `"please stop now"` → false case: after stripping it becomes
`"please stop now"`, which matches neither branch.)

## Info

### IN-01: `["Reply", "STOP"].join(" ")` dodge in four test files

**File:** `lib/sms.test.ts:96,108` (also `app/api/meetings/route.test.ts:111,135`, `lib/meetings-attendee.test.ts:203`, `app/api/tavus/tools/send-resource/route.test.ts:386`)
**Issue:** Building the assertion string from parts to keep a removal grep
clean optimises for grep over readability; a reader cannot tell at a glance
what is asserted, and the dodge must be re-explained in every file.
**Fix:** Assert plainly with a case-insensitive regex, and scope the removal
grep to non-test sources instead:
```ts
expect(text).not.toMatch(/reply stop/i);
```

### IN-02: Route token-tail assertions echo their own mocks

**File:** `app/api/meetings/route.test.ts:18-20,108-111`, `lib/meetings-attendee.test.ts:202-204`, `app/api/tavus/tools/send-resource/route.test.ts:384-386`
**Issue:** The suites mock `smsInviteText`/`sendSms` (or the fetch layer)
with implementations that already contain `{optout}`, then assert the body
contains `{optout}` — the assertion replays mock output, so a real
`lib/sms.ts` regression (token dropped from the template) would still pass
here. Budget/claim-ordering logic is genuinely covered; only the template
wiring is echo.
**Fix:** Add one unmocked-provider-body test per sender (real `lib/sms`
import, mocked `fetch`/convex only) asserting the literal body ends with
`SMS_OPTOUT_TOKEN`.

### IN-03: Dead-kind name lingers in the draft ledger test

**File:** `convex/draft.test.ts:226`
**Issue:** The `markResourceSent` dedup test uses the `"sms:card"` marker,
a kind D-04 deleted everywhere else. Harmless (the ledger accepts any
string) but implies the removed kind still exists.
**Fix:** Rename the fixture marker to `"sms:plan"` (or a kind-neutral
`"sms:x"` as the budget fixtures do).

### IN-04: PDF hard-codes `8` with no pin on the checklist length

**File:** `lib/build-plan-pdf.tsx:74-81`
**Issue:** `sceneChecklistLine` hard-codes `8` (per the verbatim spec copy)
while the agenda reads `agenda.total`. If `DISCOVERY_CHECKLIST` ever grows,
the PDF undercounts silently; no test pins the length assumption.
**Fix:** Add to `lib/discovery-checklist.test.ts`:
```ts
it("stays at eight topics while the PDF hard-codes 8", () => {
  expect(DISCOVERY_CHECKLIST).toHaveLength(8);
});
```

### IN-05: Sweep attendee loop skips on any error; plan-sms leg pins the value

**File:** `convex/meetings.ts:722` (cf. line 749)
**Issue:** The attendee-PDF retry skips on any truthy `buildPlanPdfError`,
while the plan-sms leg pins `=== "sent_unconfirmed"`. Only
`"sent_unconfirmed"` is ever written today, so behaviour is correct — but a
future error value would silently kill attendee retries while earning the
plan text, an asymmetric trap.
**Fix:** Pin line 722 symmetrically:
```ts
if (!m.draft?.planId || m.buildPlanPdfSentAt || m.buildPlanPdfError === "sent_unconfirmed") continue;
```
(plus attempts/claim guards as today; other error values then stay retryable).

### IN-06: Blog venue fix has no guard

**File:** `lib/ming-venue.test.ts` (scans `docs/ming/*.md` only)
**Issue:** Plan 29-04 fixed `content/blog/introducing-spectrum-web-co.md`
alongside the six knowledge docs, but the venue guard scans only
`docs/ming`, so a blog regression fails no test.
**Fix:** Extend the scan dir list with the blog file (same FORBIDDEN table).

### IN-07: Consent-transport failure in `sendPlanLinkText` is silent

**File:** `lib/meetings.ts:258-262` (approx: `sms:consentFor` `.catch(() => null)` → `if (!consent ...) return`)
**Issue:** A transient Convex failure reads as "no consent" and returns
silently — fail-closed, and the sweep heals it later, but there is no log
line distinguishing outage from genuine non-consent, unlike the claim paths
which all log.
**Fix:** Log before returning:
```ts
if (!consent) {
  console.error("meeting plan sms consent lookup failed", { hop: "plan-sms", id: meeting._id });
  return;
}
```

---

_Reviewed: 2026-10-12T12:00:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
