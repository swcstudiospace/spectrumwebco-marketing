---
phase: "29"
slug: milestone-audit-gap-closure
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-12"
---

# Phase 29 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Register built from the threat_model blocks of plans 29-01 to 29-08 and verified by the security auditor against the shipped code (a full run, then a delta run after plan 29-07 and the review fixes).

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| visitor browser to POST /api/meetings | phone number and checkbox arrive untrusted | phone number and SMS consent flag (PII, consent) |
| booking route to Mobile Message provider | credentials and sender identity leave the site | provider credentials and message text (secret, PII) |
| operator env to smsOptOutLine | misconfiguration decides whether STOP exists | secret names and values (secret) |
| Mobile Message platform to POST /api/sms/inbound | JSON body arrives from a network the site does not control | signed webhook JSON: sender number and reply text (PII) |
| route to convex sms:recordStop | a forged STOP would silence future texts to that number | opt-out state per phone number (consent) |
| operator env to SMS_INBOUND_SECRET | an unset secret must deny everything | secret names and values (secret) |
| booking checkbox to meetings:book | a missing flag must read as not opted in | phone number and SMS consent flag (PII, consent) |
| sweep and notify to sendPlanLinkText | stored consent from any earlier booking must not override this booking's opt-out | stored consent decision (consent) |
| webhook retry to claimBuildPlanPdf | a second claim must not resend a landed email | dedupe claim for an email send (integrity) |
| docs/ming files to /ming/kb to Tavus recrawl | edited prose becomes what Ming says on a live call | public knowledge-base text read by the PAL (integrity) |
| hand-patched PDF bytes to /ming/presentations | a corrupt patch breaks the served deck | binary deck files (integrity) |
| guard tests to future edits | a weak guard lets stale venue claims back in | test assertions (integrity) |
| stored draft to scene to PDF | a previous plan's confirmation must never render under a new plan | plan-bound draft fields (integrity) |
| plan.pdf bearer token to served bytes | only the 32-hex token holder may fetch | 32-hex bearer token and PDF (credential, PII) |
| owner recap to Ove inbox | confirmation visibility must not leak attendee PII | visitor confirmation in the owner recap (PII) |
| stored beats to room screen | visitor notes render where the visitor already sees them | visitor notes shown to the same visitor (PII) |
| checklist heuristic to visitor-facing copy | a guess about coverage must not claim asked questions | progress copy shown to the visitor (integrity) |
| .env.example to operator clipboard | example values become production secrets | secret names and values (secret) |
| MEETINGS-SETUP webhook URL to Mobile Message dashboard | a keyless URL plus a server-side signing secret replaces the old secret-in-URL | signed webhook JSON: sender number and reply text (PII) |
| docs/ming prose to PAL recrawl | a doc regression becomes Ming's spoken claim | public knowledge-base text read by the PAL (integrity) |
| consent text to provider send API | a literal token that never expands would text a broken opt-out | provider credentials and message text (secret, PII) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-29-01 | Tampering | sendSmsInvite and plan-text gate order | high | mitigate | Superseded: the configured opt-out line and its fail-closed gate were removed in plan 29-08; the expanded-form budget check now runs before the at-most-once claim at all three senders. Original plan mitigation: resolve the opt-out line before every sms:recordInviteSms claim so a no-channel config cannot burn any at-most-once key; covered by none-configured tests on all three senders | closed (superseded by T-29-36) |
| T-29-02 | Information disclosure | console.warn PII | medium | mitigate | Superseded: the console warning no longer exists; log lines on every SMS path carry a name, a hop word or an id, never a number. Original plan mitigation: warn carries only the env names, never the number; a test asserts log output contains no digits sequence from fixtures | closed (superseded by T-29-34) |
| T-29-02b | Spoofing | attacker-supplied phone in booking | medium | mitigate | keep auMobile normalisation and the existing honeypot plus rate limits; no new bypass introduced | closed |
| T-29-03 | Denial of service | fail-closed silence | low | accept | invite text skipped outside 8am-8pm Sydney with the link still in email; documented in the hint per D-05 | closed |
| T-29-04 | Spoofing | inbound route auth | high | mitigate | Superseded: the URL/header key flow was replaced by provider signature verification in plan 29-08. Original plan mitigation: key query or x-sms-key header compared with sameKey constant-time; empty expected key fails closed so an unset secret 401s every request; tested | closed (superseded by T-29-30) |
| T-29-05 | Tampering | forged STOP silencing | high | mitigate | same secret gate plus STOP recorded only for unsubscribe type or isStopMessage true; non-STOP inbound acknowledged and ignored; tested | closed |
| T-29-06 | Information disclosure | PII in logs | medium | mitigate | Convex failure logs a fixed hop convex; test asserts captured logs contain no fixture number or STOP text | closed |
| T-29-07 | Denial of service | oversize body | medium | mitigate | 8 KiB cap measured on the read body after auth, 413 on excess; tested per T15 | closed |
| T-29-08 | Denial of service | provider retry storm | low | mitigate | handler is synchronous and non-throwing, Convex failure still 200 so the provider backs off instead of hammering; no per-request side effect beyond one idempotent mutation | closed |
| T-29-09 | Repudiation | replayed unsubscribe | low | accept | recordStop is idempotent by design (inserts a stopped row even for unknown numbers); replays change nothing | closed |
| T-29-10 | Tampering | sticky plan consent texting an unchecked booking | high | mitigate | explicit boolean forwarded by the route, stored on the meeting, required in sendPlanLinkText, the sweep leg, notify plan-sms and in-call sms-plan; latest checkbox wins on repeat booking; tested both directions | closed |
| T-29-11 | Information disclosure | duplicate Build Plan email on retry | medium | mitigate | claimBuildPlanPdf returns duplicate on sent_unconfirmed so retries fall through to the link text instead of resending; tested | closed |
| T-29-12 | Tampering | in-call route reading draft contact shape | low | mitigate | read smsOptIn through meetings:get per T6; draft:contactForResource seven-field shape untouched | closed |
| T-29-13 | Tampering | node-only imports breaking the Convex bundle | low | mitigate | esbuild browser-bundle check on each changed convex file; relative imports only | closed |
| T-29-14 | Tampering | venue prose reaching the PAL | medium | mitigate | rewrite to the embedded room from docs/ming/09 and lib/content.ts sources; negation-aware guard fails the suite on reintroduction | closed |
| T-29-15 | Tampering | deck PDF byte patch | medium | mitigate | recompute Length and xref offsets in the patcher, verify with pdftotext and pdfinfo, pin with the committed deck guard; patcher deleted after use | closed |
| T-29-16 | Information disclosure | path traversal in deck guard | low | mitigate | guard reads only the fixed presentations directory with a pdf-suffix filter; route allow-list unchanged from BUILD_PLANS | closed |
| T-29-17 | Spoofing | key-derivation drift between runtimes | low | mitigate | parity test asserts node and edge siteKey agree for both purposes on every run | closed |
| T-29-18 | Information disclosure | false Confirmed marker on another plan's PDF | high | mitigate | setPlan drops shapeChoice and confirmed on plan change with the scene planId binding behind it; plan-change and same-plan tests pin both directions | closed |
| T-29-19 | Tampering | plan.pdf differing from the emailed PDF | medium | mitigate | same cardUrl into both renders with a byte-equality test; deterministic rendering already proven | closed |
| T-29-20 | Spoofing | token bypass on plan.pdf | medium | mitigate | keep the existing 32-hex token validation before any Convex call; 404 cases tested | closed |
| T-29-21 | Information disclosure | recap email recipient | low | accept | recipient selection unchanged; only already-stored draft fields are newly shown | closed |
| T-29-22 | Tampering | agenda and deck disagreeing on next | medium | mitigate | derive the deck live question from checklistProgress next with an index-comparison test over all beat combinations | closed |
| T-29-23 | Information disclosure | beats to the fallback scene | low | accept | beats shown are the visitor's own stored notes on their own card; no other meeting's data in scope | closed |
| T-29-24 | Tampering | overclaiming questions asked | low | mitigate | topics noted wording in both label and live region; live region carries count and phase only | closed |
| T-29-25 | Information disclosure | real secrets in examples or setup docs | high | mitigate | names only in .env.example, keyless placeholder webhook URL with the signing secret set server-side, no secret echoed by any command; checked in review of the diff | closed |
| T-29-26 | Tampering | docs claiming unrun steps as done | medium | mitigate | SMS steps labelled unrun operator steps; publication note corrected to deploy-done with recrawl and provisioning not run; rollback lines marked superseded | closed |
| T-29-27 | Tampering | doc rewrite reintroducing stale venue or card/deck claims | low | mitigate | rewrites verified against the 29-04 venue and deck guards plus BANNED before commit | closed |
| T-29-30 | Spoofing | forged webhook recording STOP | high | mitigate | HMAC-SHA256 signature over timestamp dot raw body with MOBILE_MESSAGE_WEBHOOK_SECRET; unset secret fails closed; tested with real signatures | closed |
| T-29-31 | Tampering | replayed webhook | high | mitigate | X-MM-Timestamp must be numeric unix seconds within 5 minutes of the server clock; stale and future values 401; tested | closed |
| T-29-32 | Information disclosure | timing attack on the signature | medium | mitigate | crypto.timingSafeEqual on equal-length buffers, never string equality; length checked first | closed |
| T-29-33 | Denial of service | oversize body before auth | medium | mitigate | 8 KiB cap on the content-length pre-check and the measured read body before any crypto; 413 on excess; tested | closed |
| T-29-34 | Information disclosure | PII in logs | medium | mitigate | fixed hop word only on Convex failure; test asserts captured logs contain no fixture number or message text | closed |
| T-29-35 | Denial of service | provider retry storm | low | mitigate | valid signatures always answer 200 within the 5-second timeout even when ignored or Convex fails; mutation idempotent | closed |
| T-29-36 | Tampering | text sent with an unexpanded token | low | mitigate | provider request-body test asserts the literal token is present; expanded-form budget test pins the segment count | closed |

*Status: open · closed · open — below block_on threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

### Notes from the audit

- T-29-18 (high) was found OPEN by the first audit: `chooseShape` merged a new plan id onto the old draft and kept a stale `confirmed`. Plan 29-05 had reported "no hazard" for this path, which was wrong. Fixed in commit b3da1fc (one shared `withPlan` helper for `setPlan` and `chooseShape`) with regression tests, and re-verified closed.
- T-29-25, T-29-26 and T-29-27 were OPEN only because plan 29-07 had not landed when the first audit ran. They closed after 29-07 (commits 1273c49 to 5b3bbad); the delta audit's residual finding for T-29-27 (three knowledge-base lines still offering a text of the card or overview link) was fixed in commit 644b059.
- T-29-13 rests on the auditor's esbuild browser-bundle runs of convex/draft.ts, convex/meetings.ts, convex/schema.ts and convex/lib/sms.ts, which produced no unresolved import other than ./_generated/*.
- T-29-35 is closed with a caveat: the webhook has no local deadline on its Convex call (see U-4).

---

## Unregistered Observations (escalated, not blocking)

| ID | Severity | Where | Observation | Disposition |
|----|----------|-------|-------------|-------------|
| U-1 | HIGH (design-level, predates phase 29) | booking route consent, convex/sms.ts recordConsent | SMS consent is not verified by double opt-in: a booking with a ticked box and any Australian mobile number records consent for a number the booker does not prove they own, and clears a stored STOP. Bounded by the booking rate limits (3 per email, 5 per IP per day) and by the provider keeping its own unsubscribe list (a send to an unsubscribed number is blocked by the provider). | Escalated to the owner as a product decision; recorded as tech debt in the v2.1 milestone audit. Not changed in phase 29. |
| U-2b | MEDIUM (predates phase 29) | convex/meetings.ts create, repeat-booking path | A caller who knows an existing booking email and its exact slot still receives that meeting card token. The opt-in flip that phase 29 added to this path is now blocked unless the request phone matches the stored phone (U-2, fixed in commit c9af55e). | Tech debt in the v2.1 milestone audit. |
| U-4 | LOW | lib/convex/server.ts convexCall, app/api/sms/inbound/route.ts | No explicit deadline on the Convex call from the webhook, so a hung call can exceed the provider 5 second timeout and trigger a retry. The mutation is idempotent. | Declined (idempotent). |

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-29-01 | T-29-03 | fail-closed silence: accepted at plan time as low severity; the auditor confirmed the stated behaviour in code | Planner (plan 29-01); orchestrator reviewed; owner confirmation pending | 2026-10-12 |
| AR-29-02 | T-29-09 | replayed unsubscribe: accepted at plan time as low severity; the auditor confirmed the stated behaviour in code | Planner (plan 29-02); orchestrator reviewed; owner confirmation pending | 2026-10-12 |
| AR-29-03 | T-29-21 | recap email recipient: accepted at plan time as low severity; the auditor confirmed the stated behaviour in code | Planner (plan 29-05); orchestrator reviewed; owner confirmation pending | 2026-10-12 |
| AR-29-04 | T-29-23 | beats to the fallback scene: accepted at plan time as low severity; the auditor confirmed the stated behaviour in code | Planner (plan 29-06); orchestrator reviewed; owner confirmation pending | 2026-10-12 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-12 (full audit, before plan 29-07 and the review fixes) | 35 | 28 (+3 superseded) | 4 (2 at or above the high threshold) | gsd-security-auditor |
| 2026-10-12 (delta audit after plan 29-07 and the review fixes) | 35 | 31 (+3 superseded) | 1 (low, non-blocking) | gsd-security-auditor |
| 2026-10-12 (after the knowledge-base text-promise fix, commit 644b059) | 35 | 32 (+3 superseded) | 0 | orchestrator, from the delta audit's own residual list |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-12 (orchestrator, after the delta audit); owner confirmation of the accepted risks and of U-1 pending
