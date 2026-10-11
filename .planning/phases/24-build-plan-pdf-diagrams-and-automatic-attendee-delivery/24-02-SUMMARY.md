# 24-02 Summary: Token PDF route, plan SMS consent, in-call and automatic link text

## What changed

**Task 1 — Token-addressed PDF route** (`8ce8b51`)
- `convex/meetings.ts`: public-safe `buildPlanForToken({token})` — no secret, 32-hex validation inside the query, `by_card` lookup, returns only `{name, planId, draft, siteUrl}` (never email, phone, transcript, recap, perception). Route conventions verified in `node_modules/next/dist/docs` (route-handlers page) before writing.
- `app/meeting/[token]/plan.pdf/route.ts` (new): `GET` with `runtime nodejs` + `force-dynamic` (mirrors `app/ming/presentations/[slug]/route.ts`); malformed token 404s before any Convex call; unknown token / missing planId / non-catalogue planId / blocked render all 404 with no bytes; otherwise the same scene document the email carries (scene path with `checklistProgress(draft)`, text-layout fallback). Headers: `application/pdf`, `inline; filename="<plan>-build-plan.pdf"`, `X-Robots-Tag: noindex`, `Cache-Control: no-store`.
- Route test (new, 5 cases, real renderer, mocked Convex only): valid token serves `%PDF-` with all headers; malformed token 404s without touching Convex; unknown token, plan-less draft and blocked draft all 404.

**Task 2 — Plan SMS consent kind** (`5cd4c72`)
- `lib/sms.ts`: `smsPlanPdfText(pdfUrl)` — `Your Spectrum Web Co build plan is ready: <url> Reply STOP to end.`, no name interpolation (GSM-7/one-segment safety per the `smsInviteText` comment).
- `lib/sms.test.ts`: exact copy, name-free, `isGsm7`, one segment, `smsFitsBudget(text,1)`, STOP line, all against a 32-hex-token `/meeting` URL plus `/plan.pdf`.
- `convex/sms.test.ts`: `plan` merges alongside `invite` via `recordConsent`, reads via `consentFor`, and `recordStop` blocks — with no `convex/sms.ts` change.
- `app/api/meetings/route.ts`: booking opt-in grants `["invite", "plan"]` with a comment scoping plan to the post-call PDF link text only and flagging Phase 25 checkbox-copy ownership. Test expectation updated; nothing else touched (no invite-gate, STOP, or booking-component change).

**Task 3 — In-call sms-plan kind and automatic post-email link text** (`a9f35d2`)
- `app/api/tavus/tools/send-resource/route.ts`: `"sms-plan"` joins `SMS_KINDS` as `{key:"sms:plan", smsKind:"plan"}` — consent, STOP, quiet-hours, duplicate (`SAY.smsDuplicate`) and `SMS_MAX_PER_CALL` gates flow untouched; text is `smsPlanPdfText(cardUrl + "/plan.pdf")` reusing `cardUrlFor`'s validated token (no cardUrl → `SAY.smsFailed`); gated by `smsFitsBudget(text,1)` (card/deck keep the two-segment budget); sent with `smsIdempotencyKey(kind, conversationId)`; answered with reused `SAY.smsSent`. No new SAY lines. Route tests: sent-then-duplicate, consent/STOP/quiet/budget gates, over-segment and missing-link refusals.
- `convex/meetings.ts`: `markPlanSmsSent(secret, id)` stamps `planSmsSentAt` (field from 24-01) on provider success only.
- `lib/meetings.ts`: `sendAttendeePdf`'s success path (and the already-sent duplicate path) attempts `sendPlanLinkText`, which never throws and never changes the email result. Gates in order: `planSmsSentAt` set → skip; `auMobile(phone)` (imported from `lib/phone.ts`) null → skip; `sms:consentFor` must include `plan` with `stopped` false; `smsQuietHours` → skip; `sms:`-prefixed `resourcesSent` at `SMS_MAX_PER_CALL` → skip; validated card token → same `/plan.pdf` URL; `smsFitsBudget(text,1)`; `smsConfig()` null → skip; **claim before send** via the invite claim table under a plan-scoped `${meetingId}:plan-pdf` key (`recordInviteSms` → `sendSms` with `smsIdempotencyKey("plan-pdf", tavusConversationId ?? _id)` → `confirmInviteSms` + `markPlanSmsSent` on success, `releaseInviteSms` + `{hop:"plan-sms", id}` log on failure). `Meeting` type gains `tavusConversationId` and `planSmsSentAt`.
- `lib/meetings-attendee.test.ts`: link sent after email success (exact text, idempotency key, both markers); skips without plan consent / in quiet hours / over budget; SMS failure keeps the email marked sent with the SMS claim released; no double text on retry via `planSmsSentAt`; racing retry loses the SMS claim.

## Checker flags (honoured)

- (a) `meeting.planSmsSentAt` set skips before any SMS Convex write (`lib/meetings.ts`, `sendPlanLinkText` first line).
- (b) `smsConfig()` resolved and null-skipped before any provider call.
- (c) Claim-then-confirm-or-release uses the invite claim mutations literally (`recordInviteSms` / `confirmInviteSms` / `releaseInviteSms`) under the plan-scoped key, so a webhook and sweep retry racing collapse to one text. Documented equivalent rationale (comment at `sendPlanLinkText`): the invite table's insert-if-absent claim is the repo's atomic once-only primitive; a new table would have required a schema change outside this plan's file ownership, and sharing the table is collision-free (per-meeting plan-suffixed key, invite and plan keys never overlap).
- `auMobile` imported from `lib/phone.ts` in `lib/meetings.ts`.

## Test evidence

- Targeted: plan.pdf route (5), `lib/sms.test.ts` + `convex/sms.test.ts` + meetings route (30 combined), send-resource route (31), `lib/meetings-attendee.test.ts` (16), `convex/meetings.test.ts` (52) — all green.
- Final full run: **58 files, 746 tests, all green** (`npm test`).
- `npm run lint`: 0 errors; 4 warnings, all pre-existing unused eslint-disable directives in untracked `convex/_generated/`.
- Not run per assignment rules: `npm run build` (orchestrator runs it once afterwards).
- Greps: `smsPlanPdfText` in `lib/sms.ts`; `"plan"` in `SMS_KINDS` and booking consent kinds; `buildPlanForToken` in `convex/meetings.ts` + route; malformed-token 404 without Convex call covered by test.

## Deviations

- **Duplicate-email path still attempts the link text (correctness fix against a plan gap):** 24-01 returned early on an email-claim duplicate, which would have skipped the SMS section on every sweep retry and quiet-hours recovery (the plan's own "no double text on retry via planSmsSentAt" test implies the SMS section runs on retry). Now a live-claim loss returns early (the live sender owns the text), while an already-sent duplicate falls through to the independently guarded SMS section. The 24-01 duplicate test still passes (fixture has no phone → silent skip).
- **Claim confirmation on marker-write failure:** if `markPlanSmsSent` fails after a successful provider send, the SMS claim is still confirmed — the text went out, so a retry must read duplicate rather than text again.
- **Route transient-Convex-error → 404** (mirrors the presentations route's read-failure handling; the plan specifies 404 for malformed/unknown/blocked only).
- No other deviations. No live email/SMS/Tavus call; untouched per rules: `.mcp.json`, `SUPABASE-*.md`, `convex/_generated/`, `supabase/migrations/`, `.planning/STATE.md`, `ROADMAP.md`, `state.json`. No `npm run build` run.

## Known stubs / threat flags

- None. No stubs, placeholders or TODOs. New surface is read-only or consent-gated: the PDF route exposes only the four public-safe fields behind an unguessable 32-hex token with noindex/no-store; the SMS paths reuse the existing consent/STOP/quiet/budget machinery with no new provider integration.

Build fix (post-verify): narrowed `planId` once for the route closures, wrapped PDF bytes in `Uint8Array` for the Response body, and used an empty card token in the sms-plan test — `npm run build`, `npm test` (746) and `npm run lint` (0 errors) all green.
