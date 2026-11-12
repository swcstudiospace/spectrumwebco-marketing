# aimee-42-01 Result (skeleton — Task 1 tracer baseline)

**Date:** 2026-10-14
**Status:** skeleton — owner evidence pending (Tasks 2 and 3 checkpoints not run)
**Rule:** names and ids only. No secret value, no address, no handset number anywhere in this file.

## 1. SMS-04 — STOP holds (QA step 8)

**Behaviour being checked (quoted from the repo as it reads now):**

- `convex/sms.ts:205-228` — `recordStop` writes the opt-out two ways: when no
  `smsConsents` row matches the number it inserts
  `{ consentedAt: 0, kinds: [], stopped: true, stoppedAt: now, updatedAt: now }`
  (`convex/sms.ts:215-222`); when a row exists it patches
  `{ stopped: true, stoppedAt: now, updatedAt: now }` (`convex/sms.ts:225`).
  Guarded by `guard(args.secret)` (`convex/sms.ts:208`).
- `lib/sms.ts:111-116` — `STOP_WORDS` is `["stop", "stopall",
  "unsubscribe", "cancel", "end", "quit", "opt out", "optout", "remove",
  "reply stop"]` and `isStopMessage` matches the normalised text exactly
  against a stop word or a stop word followed by more words.
- `MEETINGS-SETUP.md:268` — provider `unsubscribe` events and inbound STOP
  words record through `sms:recordStop` from the sender number only; the
  executor never clears or edits the stored STOP.
- `convex/lib/sms.ts:67-73` — `smsAllowed` returns false when the row is
  missing or `stopped` is set, so a stopped number consents to nothing
  further, including the post-call plan text.

**Script order:** `MEETINGS-SETUP.md:293` — step 8: reply STOP and confirm no
further texts arrive.

**Precondition source:** the tester handset identity rests only on the phase
39 result file that confirmed it. DISAGREEMENT: no phase 39 result file exists
in the repo yet (`.planning/phases/aimee-39-production-sms-enablement/`
holds only plans, context and a starting-point note) — the reference is
recorded here by path and the number itself is never written.

### owner-evidence

- Owner date: _blank_
- Owner words (verbatim): _blank_
- STOP replied from the confirmed tester handset: _blank_
- Zero texts after, including the post-call plan text: _blank_

## 2. SMS-05 — quiet hours hold (QA step 9)

**Behaviour being checked (quoted from the repo as it reads now):**

- `convex/lib/sms.ts:10-13` — quiet hours for every consent text:
  `SMS_QUIET_START_HOUR = 20`, `SMS_QUIET_END_HOUR = 8`; "8pm-8am Sydney
  never texts".
- `convex/lib/sms.ts:36-46` — `sydneyHour` reads the hour in
  `Australia/Sydney`; null when the runtime has no time-zone data, which
  callers treat as quiet (hold, consume nothing).
- `convex/lib/sms.ts:53-62` — `nextSmsWindow` returns now inside the
  08:00–20:00 Sydney window, otherwise the next 08:00 Sydney; null holds
  with nothing scheduled.
- `lib/sms.ts:104-109` — `smsQuietHours` returns true when the Sydney hour
  is `>= SMS_QUIET_START_HOUR || < SMS_QUIET_END_HOUR`; `lib/sms.ts:24-25`
  re-exports the single source of truth from `convex/lib/sms.ts`.
- `MEETINGS-SETUP.md:260-261` — booking copy: texts go out between 8am and
  8pm Sydney time; night bookings wait for 08:00 instead of being dropped.

**Script order:** `MEETINGS-SETUP.md:294` — step 9 offers exactly two
variants: (a) schedule the call to end after 8pm Sydney and watch the
silence live, or (b) record that the rule is covered by the unit-tested
path and not observed live.

**Precondition source:** CONTEXT D-02 — the owner chooses which variant and
the record names it; nothing is marked held on unit tests alone except the
variant the owner explicitly names.

### owner-evidence

- Owner date: _blank_
- Chosen variant (observed-live OR unit-tested-path, name one): _blank_
- Owner words (verbatim): _blank_
- Plan text due after 8pm Sydney not sent (or covered-by-unit-path stated): _blank_

## 3. MAIL-04 — newsletter gated on Supabase ACTIVE (QA MAIL-04)

**Behaviour being checked (quoted from the repo as it reads now):**

- `app/api/newsletter/send/route.ts:8-10` — owner-only broadcast: the caller
  must be signed in as the owner address (CONTACT_TO_EMAIL, else site.email),
  so there is no separate send key.
- `app/api/newsletter/send/route.ts:12-28` — recipients come from the
  `site_newsletter_recipients(p_secret)` RPC returning one row per confirmed
  subscriber `{ email, token }`; "Until that RPC exists the route answers
  503 and sends nothing."
- `app/api/newsletter/send/route.ts:67-71` — `POST` returns 401 unless
  signed in, 403 unless the signed-in address matches the owner address.
- `app/api/newsletter/send/route.ts:77-78` — 503 when the store or the mail
  sender is unavailable; `app/api/newsletter/send/route.ts:81-86` — the
  `site_newsletter_recipients` RPC failure answers 503 "Recipient list
  unavailable"; `app/api/newsletter/send/route.ts:87-88` — empty list sends
  nothing, dry run reports the total only.
- `app/api/newsletter/send/route.ts:93-99` — each send carries an
  unsubscribe link built from the per-recipient token.
- `lib/supabase/rpc.ts:22-26` — `rpc` calls `c.rpc(fn, { p_secret: secret,
  ...args })`, the same `p_secret` convention the route comment names.

**Precondition source:** CONTEXT D-01 (MAIL-04 waits only on the owner
reporting the project ACTIVE with `site_newsletter_recipients` present; if
still inactive, MAIL-04 is recorded pending with that reason and nothing
else waits) and D-03 (owner signed in at the owner address sends one issue;
one receipt with a working unsubscribe link).

**Supabase status (read-only, names and ids only):** read live on 2026-10-14 by the orchestrator through the Supabase MCP `list_projects` (the executor environment did not mount those tools): project "Spectrum Web Co" (`xpfoidcvbwmpbwodjvqb`, ap-southeast-2) reads INACTIVE, and so do the other three projects in the account. This agrees with `.planning/STATE.md:155-158` ("Owner Decision — 2026-10-12 (Supabase)"): the project is inactive (unpaid), and the owner chose to pay the bill and keep Supabase, with no code change. While it is inactive no table or RPC can be listed, so whether `site_newsletter_recipients` exists is judged from the repo contract above and is verifiable only after the owner reactivates the project, at the checkpoint.

### owner-evidence

- Owner date: _blank_
- Supabase report (ACTIVE with RPC present, or inactive with reason): _blank_
- Sent-once verdict (one issue, one receipt, working unsubscribe link) OR pending-with-reason: _blank_
- Owner words (verbatim): _blank_
