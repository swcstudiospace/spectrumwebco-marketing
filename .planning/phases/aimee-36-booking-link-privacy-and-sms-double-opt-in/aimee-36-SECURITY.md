---
phase: "36"
slug: "booking-link-privacy-and-sms-double-opt-in"
status: open
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 2
asvs_level: 1
created: "2026-10-13"
---

# Phase 36 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

> Orchestrator note (2026-11-04): owner option A is implemented at eaa11d4. The YES binding (the code in the text, which the YES must echo) and the once-only MessageSid apply on the Twilio path. The freshness window has no Twilio equivalent, because the signature carries no timestamp; the one-time sid and the 24 hour window replace it. This note does not change the register rows or `threats_open`; the verifier records those.

> Orchestrator note (2026-11-04), evidence per mitigation; statuses unchanged. T-36-02-01 (YES attribution): a YES counts only when it echoes the four-digit code stored for the current request (`yesCode` in `lib/sms.ts`; `confirmOptin` in `convex/sms.ts`). Tests: `convex/sms.test.ts` "ignores a YES whose code does not match", "spends a wrong-code YES's MessageSid without blocking the right code later", "clears the code on confirmation, so a replayed YES cannot confirm anything later", and "a STOP clears the stored code, and a YES after it cannot confirm"; `app/api/sms/inbound/route.test.ts` "ignores a bare YES" and "ignores a YES that has no MessageSid". Commits `eaa11d4` and `856a86d`. T-36-02-03 (link shortening): the outbound body is pinned to exactly `To`, `From` and `Body` (`lib/sms.test.ts` "sends only To, From and Body, so no shortening or reference field reaches Twilio"; `lib/sms.ts`). The closure also rests on Twilio's documentation: `ShortenUrls` applies only to Messaging Services with link shortening. Replay has no register row of its own. It is covered by `convex/sms.test.ts` "applies a MessageSid once", where the `inboundSids` memory keeps the last 20 per number, and by the 24 h window. T-36-02-02 is the repeat-booking reply and is not a replay row. The trust-boundary rows at lines 24 and 26 still name the Mobile Message provider (`original_custom_ref`, a timestamp); they describe the removed provider, and the Twilio form is in the CONTEXT amendment. `threats_open` stays 2, and every status belongs to the security re-audit (`/gsd-secure-phase 36`).

> Scoped security recheck (2026-11-10): the independent auditor reviewed T-36-02-01 and T-36-02-03 against current code, not the full register. For T-36-02-01, the owner-approved option A controls are present: a signed, coded YES is matched to the current request, with a 24-hour window and bounded MessageSid deduplication. This is not an authenticated timestamp or permanent replay protection: an unapplied signed request can be replayed within the window, SID entries can be evicted, and four-digit codes can recur. The auditor did not infer an owner waiver of that residual risk. For T-36-02-03, the Twilio request supplies only To, From and Body; mock tests do not establish the live account's link-shortening behavior. The actual sender and applicable Messaging Service configuration still require an authorized operator check. No live provider call was made. Keep the overall register open and `threats_open: 2` until the complete register and residual-risk decisions are reconciled; the scoped finding is not a full security sign-off.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| visitor booking form → meetings:create/book | An attacker guesses another visitor's email and slot to harvest the card link | Email, slot and phone in; on a repeat, only the honeypot-identical pending reply out |
| handset replies → Mobile Message → confirmOptin | YES and STOP arrive as signed webhooks that flip consent state | Signed inbound payload, `original_custom_ref`, consent state |
| stored smsConsents rows → sweep and senders | Legacy unverified rows from past ticked bookings sit in production | Consent rows; sends require a numeric `confirmedAt` |
| handset → Mobile Message → /api/sms/inbound | YES and STOP webhooks arrive from the network and flip consent | Raw signed bytes, timestamp, message text |
| booking route → HTTP response body | The card token is a bearer capability crossing to an unauthenticated caller | Card URL on a fresh booking only; never on a repeat |
| Convex scheduler → /api/meetings/notify | Delayed sends execute with stored state that may have changed since scheduling | Meeting id; senders re-read the stored row |
| lib/meetings.ts → Mobile Message send API | Token-bearing links leave the site for the SMS provider | Text bodies with links, `shorten_urls: false` |
| docs → operator setup in phase 39 | Wrong sender or webhook instructions break double opt-in live | Setup steps for the dedicated number and the inbound webhook |
| docs/ming → Tavus knowledge recrawl in phase 38 | Ming speaks what the recrawled docs state | Opt-in hint and confirmation wording |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-36-01-01 | Information disclosure | meetings:book existing flag | high | mitigate | `create` returns `existing: true` on a repeat (`convex/meetings.ts:237`) and `book` forwards it (`:540`); the scheduled match needs the same email, exact `startsAt` and an active row, Start-now the same email and an active now-meeting (`:221-223`); WR-01 (2a9288d): the route answers a repeat with `reply({ ok: true, message: booking.states.pending })` (`app/api/meetings/route.ts:172`), identical to the honeypot reply (`route.ts:29`); tests `convex/meetings.test.ts:254-293` (D-01; see Advisory A-1) | closed |
| T-36-01-02 | Information disclosure | sms:requestOptin meeting phone read | high | mitigate | `requestOptin` takes only `{secret, meetingId}` and derives the phone from the stored row (`convex/sms.ts:53-62`); the route sends only `meetingId: result.id` (`app/api/meetings/route.ts:154-157`); the repeat branch never patches `phone` and flips `smsOptIn` only on a same-number match (`convex/meetings.ts:230-236`); `sendInviteText` re-reads the meeting (`lib/meetings.ts:491-494`); tests `convex/sms.test.ts:98-107`, `app/api/meetings/route.test.ts:79-85` (D-02) | closed |
| T-36-01-03 | Tampering | sms:recordConsent deletion and STOP stickiness | high | mitigate | No `recordConsent` / `recordSmsInviteConsent` outside `.planning`; the only `stopped: false` write is the fresh insert (`convex/sms.ts:85`); `recordStop` sets `stopped: true` (`:195`); `requestOptin` returns `stopped` before any write (`:68`); `confirmOptin`, `markOptinSent` and `releaseOptin` early-return on `stopped` (`:120`, `:150`, `:169`); `convex/meetings.ts:881-885` only reads `smsConsents`; tests `convex/sms.test.ts:109-120`, `:274-326` (D-05, D-09) | closed |
| T-36-01-04 | Spoofing | legacy consent rows with kinds but no confirmedAt | medium | mitigate | `smsAllowed` fails closed when `typeof consent.confirmedAt !== "number"` (`convex/lib/sms.ts:71-72`); all four link-text gates call it: sweep `convex/meetings.ts:885`, plan `lib/meetings.ts:281`, invite `lib/meetings.ts:505`, in-call `app/api/tavus/tools/send-resource/route.ts:176`; `confirmedAt` is `v.optional` with no migration (`convex/schema.ts:37`); legacy sweep case pinned at `convex/meetings.test.ts:682-711` (D-04) | closed |
| T-36-01-05 | Tampering (supply chain) | npm installs | high | mitigate | `git show --name-only` on 893fef9, 3a3ffa4, 2a9288d and 666f7b4 lists no change to `package.json` or `package-lock.json`; every new import resolves to `convex`, `convex-test` or `vitest`, already at `package.json:23,38,44` | closed |
| T-36-02-01 | Spoofing | inbound YES attribution | high | mitigate | Re-checked at 69d2a54 (GAP-4): the inbound route verifies a Twilio signature with a timing-safe compare (`app/api/sms/inbound/route.ts:58`), built by `twilioSignature` as HMAC-SHA1 (`lib/sms.ts:191-193`), not the HMAC-SHA256 with a freshness window described before. No `swc-optin` reference binding exists in code at HEAD, and any signed YES for an open window reaches `sms:confirmOptin` (`route.ts:62-76`). No timestamp check exists (GAP-3). The owner decision on the phone-scoped design is open (GAP-1). | open |
| T-36-02-02 | Information disclosure | repeat booking reply | high | mitigate | WR-01 (2a9288d): the repeat reply is `{ok, message: pending}` with no `cardUrl`, `status` or `when` (`app/api/meetings/route.ts:172`); mail goes only to the lowercased request email (`route.ts:32`), equal to the matched stored email; test `route.test.ts:145-166` (no `cardUrl`, no 32-hex token, no `/meeting/`, deep-equal to a live honeypot response at `:153-158`) (D-01; residual existence bit in Advisory A-1) | closed |
| T-36-02-03 | Information disclosure | sendSms link shortening | high | mitigate | Re-checked at 69d2a54 (GAP-4): `sendSms` (`lib/sms.ts:158-189`) sends only `To`, `From` and `Body` in its form body (`lib/sms.ts:174`). No `shorten_urls` pin and no `custom_ref` exists in `lib`, `app` or `convex` at HEAD, so the pin cited before (`lib/sms.ts:147`) is absent. Whether the Twilio account shortens links is unverified (GAP-2). | open |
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
| 2026-10-13 | 17 | 17 | 0 | gsd-security-auditor (ASVS level 1, block_on high; code at HEAD covering 893fef9, 3a3ffa4, 2a9288d and 666f7b4; 16 mitigate verified in code or docs, 1 accept logged above as AR-36-01; review fixes WR-01, WR-02 and IN-02 from 2a9288d confirmed; one non-blocking advisory, A-1) |
| 2026-11-04 | 17 | 15 | 2 | re-check at 69d2a54 (GAP-4): T-36-02-01 and T-36-02-03 re-opened because their controls are absent at HEAD. Commit e8bb50e (2026-10-15, the Twilio switch) removed the swc-optin ref, the inbound timestamp window, and the shorten_urls and custom_ref sends; the other 15 unchanged from the 2026-10-13 audit |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [ ] `threats_open: 0` not confirmed at 69d2a54: 2 threats are open (GAP-4)
- [ ] `status: verified` not set: the register is re-opened (`status: open`, GAP-4)

**Approval:** verified 2026-10-13; re-opened 2026-11-04 (GAP-4): two high-severity threats are open at HEAD 69d2a54.
