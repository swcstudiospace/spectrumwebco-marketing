# Phase 39: Production SMS Enablement - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from ROADMAP.md, REQUIREMENTS.md, MEETINGS-SETUP.md ("SMS provider setup (unrun operator steps)") and read-only checks on 2026-10-14. Tags: [owner] decided by the owner, [live] observed on 2026-10-14, [orchestrator] made at the orchestrator's discretion from that evidence.

<domain>
## Phase Boundary

Close SMS-01, SMS-02 and SMS-03: production sends consent and meeting texts from a dedicated Australian mobile on the Twilio account, `POST /api/sms/inbound` verifies the provider's signed replies, and a real phone completes the double opt-in end to end (one confirmation text, then YES, then the meeting link text exactly once). The double opt-in code is already live (PR #30, `302895c`, deployed).

Everything that needs the owner's Twilio account, a dedicated number, a secret value, the provider dashboard or a real phone is a human step. The executor never receives, prints or stores a credential value, never sends a text itself, never starts a Tavus conversation and never deploys.

Out of scope: STOP handling and quiet hours on a real phone (phase 42), the live call and recap emails (phase 40), any code change.
</domain>

<decisions>
## Implementation Decisions

- **D-01 [owner]:** Phase 39 is an operator phase that spends no Tavus allocation and can run alongside phase 38. The owner decided the order of the v2.2 phases on 2026-10-13; this phase only needs phase 37's code, which is live.
- **D-02 [live]:** On 2026-10-14 none of the then-used `MOBILE_MESSAGE_*` names appeared among the Vercel production env names (`vercel env ls production`). That provider is superseded: `smsConfig()` now reads only `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM`, and no file under `convex/` reads them. `lib/sms.ts` `smsConfig()` and `app/api/sms/inbound/route.ts` read `process.env`, so they belong in the Vercel Production scope. Production texts are off today.
- **D-03 [orchestrator]:** The owner enters the values himself (the `vercel env add <NAME> production` prompt or the Vercel dashboard); the agent verifies presence by names only with `vercel env ls production`. Vercel stores them as Secret and hides them, so there is no read-back and the proof of the values is behavioural (D-08). No value is ever pasted into the chat, a file, a log or a planning artifact.
- **D-04 [orchestrator]:** `TWILIO_FROM` must be a dedicated Australian mobile, not an alphanumeric sender: an alphanumeric sender cannot receive YES, and `sendOptinText` in `lib/meetings.ts` refuses it before claiming (pinned by the "refuses an alphanumeric sender before claiming" test in `lib/meetings-optin.test.ts`). Twilio expands no opt-out token; every consent text ends with the literal ` Reply STOP to opt out` from `lib/sms.ts` (SMS-01).
- **D-05 [orchestrator]:** Inbound webhook, set by the owner on the Twilio number (Messaging, A message comes in, Webhook, HTTP POST): `https://www.spectrumweb.co/api/sms/inbound`, with no key in the URL. There is no separate signing secret: the route verifies `X-Twilio-Signature` (base64 HMAC-SHA1 of that exact URL plus the sorted form params, keyed with `TWILIO_AUTH_TOKEN`), answers an empty 401 when the token is unset or the signature fails, and both YES and STOP depend on it.
- **D-06 [orchestrator]:** New env values reach production only through a new production deployment. The deployment (Vercel dashboard Redeploy, or `vercel redeploy`) is an owner action or a checkpoint the owner approves; the executor does not deploy on its own.
- **D-07 [orchestrator]:** The proof booking must not spend a Tavus conversation before the owner's live session. The plan must establish from `convex/meetings.ts`, `lib/meetings*.ts` and MEETINGS-SETUP.md "Booking availability and recovery" when a scheduled booking summons the PAL and what releases or cancels a slot, and then choose one of: the opt-in booking IS the live-session booking (preferred when the owner is ready), or a scheduled booking that cannot summon before it is cancelled or released. A "Start now" booking is never used here.
- **D-08 [owner, from SMS-03]:** The real-phone observations are: after ticking the box and booking, exactly one confirmation text arrives (it names Spectrum Web Co, asks the visitor to reply YES, carries no link and ends with ` Reply STOP to opt out`) and nothing else arrives; after replying YES the meeting link text arrives exactly once. Texts go out only between 08:00 and 20:00 Sydney time, so a night booking's confirmation waits until 08:00.
- **D-09 [orchestrator]:** The tester is an Australian mobile the owner holds, and its confirmed state is reused in phases 40 to 42. Evidence is the owner's note of what arrived and when, with the number masked; the agent may add read-only Convex counts as booleans or counts (consent recorded, texts sent), with no phone number or email printed in any artifact.
- **D-10 [orchestrator]:** Missing prerequisites are reported, not worked around: no dedicated number, no credentials, no dashboard access or no phone means the phase stops at a `checkpoint:human-action` that lists exactly what the owner must supply and in which place.

### Claude's Discretion

- The plan's shape and wave split, as long as no step handles a secret value or sends a text.
</decisions>

<code_context>
## Existing Code Insights

- `lib/sms.ts` (`smsConfig`, `smsOptinText`, quiet-hours window), `lib/meetings.ts` (`sendOptinText`: the confirmation request and the alphanumeric-sender refusal), `app/api/sms/inbound/route.ts` (signature verification, STOP and YES handling through `sms:recordStop` and `sms:confirmOptin`), `convex/sms.ts`.
- MEETINGS-SETUP.md "The plan SMS consent kind" and "SMS provider setup (unrun operator steps)" describe the exact flow and the two YES edge cases an operator should watch (a YES without the provider ref is ignored by design; a failed sent mark means a later YES is ignored until the request expires).
</code_context>

<specifics>
## Specific Ideas

- A read-only pre-check the executor can run before the owner starts: confirm the production deployment is the merged commit and that the three TWILIO_* names are absent (D-02), so the plan records the true starting point.
- After the owner reports the env set and redeployed, re-run `vercel env ls production` to confirm the three names exist, then hand the phone steps to the owner.
</specifics>

<deferred>
## Deferred Ideas

- Scheduled reminder texts (deferred since v2.1; they do not exist).
- STOP, quiet hours and the post-call plan text on a real phone: phase 42.
</deferred>
