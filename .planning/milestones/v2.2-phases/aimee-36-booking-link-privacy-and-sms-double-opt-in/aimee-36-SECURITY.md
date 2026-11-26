---
phase: "36"
slug: "booking-link-privacy-and-sms-double-opt-in"
status: open
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 1
asvs_level: 1
created: "2026-10-13"
---

# Phase 36 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

> Orchestrator note (2026-11-04): owner option A is implemented at eaa11d4. The YES binding (the code in the text, which the YES must echo) and the once-only MessageSid apply on the Twilio path. The freshness window has no Twilio equivalent, because the signature carries no timestamp; the one-time sid and the 24 hour window replace it. This note does not change the register rows or `threats_open`; the verifier records those.

> Orchestrator note (2026-11-04), evidence per mitigation; statuses unchanged. T-36-02-01 (YES attribution): a YES counts only when it echoes the four-digit code stored for the current request (`yesCode` in `lib/sms.ts`; `confirmOptin` in `convex/sms.ts`). Tests: `convex/sms.test.ts` "ignores a YES whose code does not match", "spends a wrong-code YES's MessageSid without blocking the right code later", "clears the code on confirmation, so a replayed YES cannot confirm anything later", and "a STOP clears the stored code, and a YES after it cannot confirm"; `app/api/sms/inbound/route.test.ts` "ignores a bare YES" and "ignores a YES that has no MessageSid". Commits `eaa11d4` and `856a86d`. T-36-02-03 (link shortening): the outbound body is pinned to exactly `To`, `From` and `Body` (`lib/sms.test.ts` "sends only To, From and Body, so no shortening or reference field reaches Twilio"; `lib/sms.ts`). The closure also rests on Twilio's documentation: `ShortenUrls` applies only to Messaging Services with link shortening. Replay has no register row of its own. It is covered by `convex/sms.test.ts` "applies a MessageSid once", where the `inboundSids` memory keeps the last 20 per number, and by the 24 h window. T-36-02-02 is the repeat-booking reply and is not a replay row. The trust-boundary rows at lines 24 and 26 still name the Mobile Message provider (`original_custom_ref`, a timestamp); they describe the removed provider, and the Twilio form is in the CONTEXT amendment. `threats_open` stays 2, and every status belongs to the security re-audit (`/gsd-secure-phase 36`).

> Scoped security recheck (2026-11-10): the independent auditor reviewed T-36-02-01 and T-36-02-03 against current code, not the full register. For T-36-02-01, the owner-approved option A controls are present: a signed, coded YES is matched to the current request, with a 24-hour window and bounded MessageSid deduplication. This is not an authenticated timestamp or permanent replay protection: an unapplied signed request can be replayed within the window, SID entries can be evicted, and four-digit codes can recur. The auditor did not infer an owner waiver of that residual risk. For T-36-02-03, the Twilio request supplies only To, From and Body; mock tests do not establish the live account's link-shortening behavior. The actual sender and applicable Messaging Service configuration still require an authorized operator check. No live provider call was made. Keep the overall register open and `threats_open: 2` until the complete register and residual-risk decisions are reconciled; the scoped finding is not a full security sign-off.

> Security re-audit (2026-11-26) at HEAD `7976e0c`: register re-cited at owner option A (four-digit per-request code + MessageSid dedupe + 24h window, `eaa11d4`/`856a86d` landed via `a5ea4cf`, superseding GAP-1..GAP-3). Table has 16 rows (not 17): 15 closed, 1 open. T-36-02-01 is closed on the attribution control actually in code; the bounded-replay residual is logged as AR-36-03 and closes nothing beyond documenting that residual. T-36-02-03 remains open (high, blocking): no code-level shortening pin and no dated operator check of the live Twilio account/sender, so the To/From/Body-only body does not genuinely close it. `threats_open: 1`.
---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| visitor booking form → meetings:create/book | An attacker guesses another visitor's email and slot to harvest the card link | Email, slot and phone in; on a repeat, only the honeypot-identical pending reply out |
| handset replies → Twilio → confirmOptin | YES and STOP arrive as Twilio-signed webhooks that flip consent state | Signed inbound payload, four-digit code + `MessageSid`, consent state |
| stored smsConsents rows → sweep and senders | Legacy unverified rows from past ticked bookings sit in production | Consent rows; sends require a numeric `confirmedAt` |
| handset → Twilio → /api/sms/inbound | YES and STOP webhooks arrive from the network and flip consent | Raw signed bytes, message text (no timestamp; signature covers URL + params only) |
| booking route → HTTP response body | The card token is a bearer capability crossing to an unauthenticated caller | Card URL on a fresh booking only; never on a repeat |
| Convex scheduler → /api/meetings/notify | Delayed sends execute with stored state that may have changed since scheduling | Meeting id; senders re-read the stored row |
| lib/meetings.ts → Twilio Messages API | Token-bearing links leave the site for the SMS provider | Text bodies with links, `To`/`From`/`Body` only (no `shorten_urls` pin; see T-36-02-03) |
| docs → operator setup in phase 39 | Wrong sender or webhook instructions break double opt-in live | Setup steps for the dedicated number and the inbound webhook |
| docs/ming → Tavus knowledge recrawl in phase 38 | Ming speaks what the recrawled docs state | Opt-in hint and confirmation wording |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-36-01-01 | Information disclosure | meetings:book existing flag | high | mitigate | `create` returns `existing: true` on a repeat (`convex/meetings.ts:237`) and `book` forwards it (`:540`); the scheduled match needs the same email, exact `startsAt` and an active row, Start-now the same email and an active now-meeting (`:221-223`); WR-01 (2a9288d): the route answers a repeat with `reply({ ok: true, message: booking.states.pending })` (`app/api/meetings/route.ts:172`), identical to the honeypot reply (`route.ts:29`); tests `convex/meetings.test.ts:254-293` (D-01; see Advisory A-1) | closed |
| T-36-01-02 | Information disclosure | sms:requestOptin meeting phone read | high | mitigate | `requestOptin` takes only `{secret, meetingId}` and derives the phone from the stored row (`convex/sms.ts:53-62`); the route sends only `meetingId: result.id` (`app/api/meetings/route.ts:154-157`); the repeat branch never patches `phone` and flips `smsOptIn` only on a same-number match (`convex/meetings.ts:230-236`); `sendInviteText` re-reads the meeting (`lib/meetings.ts:491-494`); tests `convex/sms.test.ts:98-107`, `app/api/meetings/route.test.ts:79-85` (D-02) | closed |
| T-36-01-03 | Tampering | sms:recordConsent deletion and STOP stickiness | high | mitigate | No `recordConsent` / `recordSmsInviteConsent` outside `.planning`; the only `stopped: false` write is the fresh insert (`convex/sms.ts:115`); `recordStop` sets `stopped: true` and clears `optinCode` (`convex/sms.ts:239,260`); `requestOptin` returns `stopped` before any write (`convex/sms.ts:98`); `confirmOptin` requires a live code and `markOptinSent`/`releaseOptin` early-return on `stopped` (`convex/sms.ts:169`, `:214`, `:233`); `convex/meetings.ts:881-885` only reads `smsConsents`; tests `convex/sms.test.ts:109-120`, `:274-326` (D-05, D-09) | closed |
| T-36-01-04 | Spoofing | legacy consent rows with kinds but no confirmedAt | medium | mitigate | `smsAllowed` fails closed when `typeof consent.confirmedAt !== "number"` (`convex/lib/sms.ts:71-72`); all four link-text gates call it: sweep `convex/meetings.ts:885`, plan `lib/meetings.ts:281`, invite `lib/meetings.ts:505`, in-call `app/api/tavus/tools/send-resource/route.ts:176`; `confirmedAt` is `v.optional` with no migration (`convex/schema.ts:37`); legacy sweep case pinned at `convex/meetings.test.ts:682-711` (D-04) | closed |
| T-36-01-05 | Tampering (supply chain) | npm installs | high | mitigate | `git show --name-only` on 893fef9, 3a3ffa4, 2a9288d and 666f7b4 lists no change to `package.json` or `package-lock.json`; every new import resolves to `convex`, `convex-test` or `vitest`, already at `package.json:23,38,44` | closed |
| T-36-02-01 | Spoofing | inbound YES attribution | high | mitigate | Re-audited at 7976e0c (owner option A, `eaa11d4` + `856a86d` landed via `a5ea4cf`; supersedes GAP-1/GAP-3): `smsOptinText` asks for `YES <code>` (`lib/sms.ts:79`), `yesCode` accepts only yes-or-y plus four digits (`lib/sms.ts:109`); the inbound route verifies the Twilio HMAC-SHA1 signature with a timing-safe compare (`app/api/sms/inbound/route.ts:58`, `lib/sms.ts:193`), ignores a bare YES (`route.ts:63`) and a YES with no `MessageSid` (`route.ts:67-69`); `requestOptin` issues a per-request `optinCode` via `newOptinCode` (`convex/sms.ts:117,140`, `convex/lib/sms.ts:31`); `confirmOptin` (`convex/sms.ts:146`) applies each `MessageSid` at most once with bounded rewound memory of the last 20 (`convex/sms.ts:162-164`, `convex/lib/sms.ts:26`), requires the live code to match, withdraws the code at the 5th wrong digit (`convex/sms.ts:169-178`, `convex/lib/sms.ts:40`), enforces the 24h window (`convex/sms.ts:182-184`, `convex/lib/sms.ts:18`), clears the code on confirm (`convex/sms.ts:190`), and `recordStop` clears it on STOP (`convex/sms.ts:260`); tests `convex/sms.test.ts:616,644,688,715,739,797` (`ignores a YES whose code does not match`, `applies a MessageSid once`, `clears the code on confirmation`, `spends a wrong-code YES's MessageSid`, STOP-clears-code, 5th-wrong-code lockout) and `app/api/sms/inbound/route.test.ts:222,245,251`. Replay residual is AR-36-03; this row closes on attribution only. | closed |
| T-36-02-02 | Information disclosure | repeat booking reply | high | mitigate | WR-01 (2a9288d): the repeat reply is `{ok, message: pending}` with no `cardUrl`, `status` or `when` (`app/api/meetings/route.ts:172`); mail goes only to the lowercased request email (`route.ts:32`), equal to the matched stored email; test `route.test.ts:145-166` (no `cardUrl`, no 32-hex token, no `/meeting/`, deep-equal to a live honeypot response at `:153-158`) (D-01; residual existence bit in Advisory A-1) | closed |
| T-36-02-03 | Information disclosure | sendSms link shortening | high | mitigate | Re-audited at 7976e0c (owner option A; GAP-2): `sendSms` (`lib/sms.ts:160`) posts only `To`, `From`, `Body` (`lib/sms.ts:176`), pinned by `lib/sms.test.ts:97`. No `shorten_urls` pin, `custom_ref`, or Messaging Service send exists in `lib`/`app`/`convex` at HEAD, and no dated operator check of the live Twilio account/sender shortening setting is recorded. Owner option A asserts shortening is already off on the Twilio path (CONTEXT amendment), but a To/From/Body-only body is not a positive shortening-off control and mock tests do not establish live account behaviour. Remains open (blocking, high): needs a recorded operator check (account + sender + date) or a code-level control. | open |
| T-36-02-04 | Repudiation | lost YES or STOP on Convex outage | medium | mitigate | A failed Convex record returns an empty 503 (`app/api/sms/inbound/route.ts:93-99`), so the provider retries; `recordStop` sets `stopped: true` unconditionally (`convex/sms.ts:184-195`) and `confirmOptin` returns early when already confirmed (`:119-122`); tests `route.test.ts:265-277`, `convex/sms.test.ts:328` (D-08) | closed |
| T-36-02-05 | Information disclosure | log exfiltration of numbers and texts | medium | mitigate | Inbound failure log is `{ hop: "convex" }` only (`route.ts:98`); opt-in and invite logs are `{hop, id}` plus a Convex `reason` on settle failures (`lib/meetings.ts:385-551`); booking-route log `{hop: "sms-optin", id, reason}` (`app/api/meetings/route.ts:159-163`); test `route.test.ts:316-334` asserts no number, `STOP` or `YES` in console error, log or warn (D-16). WR-02 (2a9288d): a provider `blocked` result records STOP on the plan path (`lib/meetings.ts:326-328`) and the in-call path (`send-resource/route.ts:229,247-249`), matching the opt-in (`lib/meetings.ts:467`) and invite (`:537`) paths; tests `lib/meetings-attendee.test.ts:280-290`, `send-resource/route.test.ts:513-519` | closed |
| T-36-02-06 | Spoofing | alphanumeric-sender confirmation | medium | mitigate | `if (!config \|\| !auMobile(config.sender))` runs before the claim, releases the due time and returns (`lib/meetings.ts:400-407`); the default sender `SpectrumWeb` (`lib/sms.ts:5`) fails `auMobile`; test `lib/meetings-optin.test.ts:167-185` (no fetch, no claim, `releaseOptin` called, a single `{hop, id}` warning); IN-02 (2a9288d): a budget refusal in `sendOptinText` calls `sms:releaseOptin` (`lib/meetings.ts:419-422`) (D-06) | closed |
| T-36-02-07 | Tampering (supply chain) | npm installs | high | mitigate | Same evidence as T-36-01-05: no manifest or lockfile change in any phase commit | closed |
| T-36-03-01 | Information disclosure | stale hint promising immediate link texts | low | mitigate | `git grep -n "Two texts at most" -- ':!.planning'` exits 1; the exact D-14 hint from `lib/content.ts:1161` appears byte for byte in MEETINGS-SETUP.md (1), `docs/ming/26-meeting-invites.md` (1) and `docs/ming/09-tools-slides-and-voice.md` (2); both confirmation variants match `lib/sms.test.ts:214,230` (MEETINGS-SETUP.md:238; docs/ming/09:75,79) (D-14) | closed |
| T-36-03-02 | Denial of service | operator configures an alphanumeric sender from stale docs | medium | mitigate | Setup step 1 (`MEETINGS-SETUP.md:242`) requires the dedicated number and states an alphanumeric sender such as `SpectrumWeb` cannot receive YES replies; step 4 (`:245`) requires the webhook for both YES and STOP; code backstop is T-36-02-06 (fail closed); the phase 39 SMS-01 live proof is a forward reference, not run (D-06) | closed |
| T-36-03-03 | Repudiation | Ming promises texts the code never sends | low | accept | Documented in UI-SPEC Surface 1 "Known limits" (`aimee-36-UI-SPEC.md:147-154`) and the plan 03 register (`aimee-36-03-PLAN.md:102`) (see Accepted Risks Log AR-36-01) | closed |
| T-36-03-04 | Tampering (supply chain) | npm installs | high | mitigate | Same evidence as T-36-01-05; 666f7b4 is docs-only (7 Markdown files) | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

Review fixes: the code-review fixes landed before the audit in 2a9288d, and the auditor confirmed them. WR-01: the repeat booking reply is identical to the honeypot reply (T-36-01-01, T-36-02-02). WR-02: a provider `blocked` result on the plan-text paths records STOP (T-36-02-05). IN-02: a budget refusal releases the opt-in claim (T-36-02-06).

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-36-01 | T-36-03-03 | The copy states the rule the gates enforce. Fail-closed cases (invalid, stopped, capped or already-asked number, non-number sender, the pre-phase-39 deploy gap, a late YES, a repeat booking with a different phone) deliver fewer texts, never more | Plan threat model (aimee-36-03-PLAN.md:102) and UI-SPEC Surface 1 Known limits (aimee-36-UI-SPEC.md:147-154), confirmed by gsd-security-auditor | 2026-10-13 |
| AR-36-02 | Advisory A-1 (T-36-01-01, T-36-02-02) | Repeat-booking existence signal via an email-only Start-now probe. The card link is never disclosed. The probe is noisy: it creates a real booking, emails the account holder and spends the booking rate limits. Fully closing it would require email verification before booking, which changes the product's booking flow and is outside phase 36. Listed in the v2.2 milestone report for owner review. Code follow-up: the overstated comment in `app/api/meetings/route.ts` and the 02-SUMMARY wording are being corrected to state the residual precisely | Orchestrator | 2026-10-13 |
| AR-36-03 | T-36-02-01 (option-A replay residual; no separate replay register row) | The Twilio signature carries no timestamp, so an unapplied signed YES can be replayed within the 24h window, `inboundSids` memory is bounded to the last 20 per number (evictable), and four-digit codes can recur across requests. `confirmOptin` is idempotent/applies each `MessageSid` once and clears the code on confirm/STOP, which bounds but does not eliminate replay. Accepted as the documented owner option-A trade-off (`eaa11d4`/`856a86d` via `a5ea4cf`); it closes nothing beyond documenting this residual — T-36-02-01 is closed on the YES-attribution control in code, not on this waiver | Owner (option A, 2026-11-04) | 2026-11-26 |

---

## Advisories

Disposition: accepted as AR-36-02 (orchestrator, 2026-10-13); comment wording corrected. Recorded verbatim from the gsd-security-auditor report.

- **A-1 (est. low-medium): the existence oracle survives WR-01.** The repeat body equals the honeypot body, but a real (non-honeypot) probe is answered differently depending on whether a booking exists:
  - No matching booking: the probe creates a fresh booking and gets `{ok, status, cardUrl, when, message}` (`route.ts:173-179`), or a 409 / 429 / 503.
  - Matching booking: the probe gets `{ok, message: pending}`.

  So an email-only Start-now probe still learns whether that email has an active call. The comment at `route.ts:167-171` and the 02-SUMMARY say "a probe learns nothing beyond what the honeypot reply already says", which is stronger than what the code does. The test compares the repeat body only against the honeypot, never against a fresh booking.

  The card link itself is not disclosed. A probe that finds no booking is noisy: it creates a real booking, emails the victim and uses the per-email and per-IP limits (3 per email and 5 per IP per day). Making the reply truly indistinguishable would mean answering fresh bookings with the same body too, which changes the product. Suggested action: correct the comment and SUMMARY wording, and record this as known residual tech debt or accept it in SECURITY.md.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-13 | 16 | 16 | 0 | gsd-security-auditor (ASVS level 1, block_on high; code at HEAD covering 893fef9, 3a3ffa4, 2a9288d and 666f7b4; 15 mitigate verified in code or docs, 1 accept logged above as AR-36-01; review fixes WR-01, WR-02 and IN-02 from 2a9288d confirmed; one non-blocking advisory, A-1; counts corrected 2026-11-26: table has 16 rows, not 17) |
| 2026-11-04 | 16 | 14 | 2 | re-check at 69d2a54 (GAP-4): T-36-02-01 and T-36-02-03 re-opened because their controls are absent at HEAD. Commit e8bb50e (2026-10-15, the Twilio switch) removed the swc-optin ref, the inbound timestamp window, and the shorten_urls and custom_ref sends; the other 14 unchanged from the 2026-10-13 audit (counts corrected 2026-11-26: 16 rows total, not 17) |
| 2026-11-26 | 16 | 15 | 1 | re-audit at 7976e0c (ASVS level 1, block_on high): T-36-02-01 closed on owner option-A code (`lib/sms.ts` `smsOptinText`/`yesCode`, `convex/sms.ts` `confirmOptin`, 24h `OPTIN_TTL_MS`, rewound `MessageSid` memory `OPTIN_SID_MEMORY`, STOP/wrong-digit code-clearing, `eaa11d4`/`856a86d` via `a5ea4cf`); T-36-02-03 remains open (no shortening pin, no dated live-account operator check); replay residual logged as AR-36-03, closing nothing beyond itself |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [ ] `threats_open: 0` not confirmed at 7976e0c: 1 threat is open (T-36-02-03, high, blocking)
- [ ] `status: verified` not set: the register is re-opened (`status: open`; T-36-02-01 closed, T-36-02-03 open)

**Approval:** verified 2026-10-13; re-opened 2026-11-04 (GAP-4); re-audited 2026-11-26 at 7976e0c: 16 rows, 15 closed, 1 open (T-36-02-03), `threats_open: 1` (open at/above `block_on: high`).
