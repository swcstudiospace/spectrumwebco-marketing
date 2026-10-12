---
phase: 29-milestone-audit-gap-closure
plan: 29-07
subsystem: docs
tags: [env-hygiene, sms, mobile-message, knowledge-base, runbook, vitest]

# Dependency graph
requires:
  - phase: 29-milestone-audit-gap-closure
    provides: Final SMS env names from 29-08 (MOBILE_MESSAGE_WEBHOOK_SECRET; OPT_OUT_URL and SMS_INBOUND_SECRET never ship)
  - phase: 29-milestone-audit-gap-closure
    provides: Per-booking smsOptIn facts from 29-03 (field name, latest-wins rule, required paths)
  - phase: 29-milestone-audit-gap-closure
    provides: Venue guard from 29-04 and wording contracts from 29-05/29-06 (D-09 sentences, topics-noted agenda)
provides:
  - Guard-pinned .env.example with every code-read name and none of the never-ship names
  - SMS provider setup as unrun operator steps with a keyless webhook URL
  - Knowledge and setup docs matching the phase 29 code, old hint gone everywhere
affects: [verify-work, milestone-closeout]

# Actuals (#2632)
actuals:
  tokens: 12500
  tasks: 3
  commits: 4

# Tech tracking
tech-stack:
  added: []
  patterns: [static env-coverage guard over non-test source, superseded banners with dry-run pointers instead of numbers]

key-files:
  created: [lib/env-example.test.ts]
  modified: [.env.example, MEETINGS-SETUP.md, scripts/convex-env.mjs, scripts/tavus-pal.mjs, docs/ming/09-tools-slides-and-voice.md, docs/ming/26-meeting-invites.md, docs/ming/27-call-visuals.md, docs/ming/28-question-checklist.md, docs/ming/31-build-plan-and-checklist.md, README.md, .planning/phases/05-verification/05-USER-SETUP.md, .planning/tavus/mutation-plan.md]

key-decisions:
  - "D-13: env names corrected and guard-pinned with the webhook secret and without the never-ship names"
  - "D-01 doc side: every consent text carries the {optout} token the platform expands to 20 characters"
  - "D-02 doc side: inbound STOP arrives at a keyless URL verified by the timestamped HMAC-SHA256 signature"
  - "D-04 doc side: sms-card and sms-deck consent sentences deleted, sms-plan only"

patterns-established:
  - "Superseded runbook content keeps its shape with a dated banner and a --dry-run pointer instead of a fresh number"
  - "Never-ship names stay out of .env.example even in comments so mechanical greps stay clean"

requirements-completed: [GAP-07]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: ".env.example lists every code-read env name, names only, without GOOGLE_CALENDAR_ID or the never-ship names"
    requirement: "GAP-07"
    verification:
      - kind: unit
        ref: "lib/env-example.test.ts#lists every code-read env name with no values"
        status: pass
      - kind: unit
        ref: "lib/env-example.test.ts#never ships GOOGLE_CALENDAR_ID"
        status: pass
    human_judgment: false
  - id: D2
    description: "MEETINGS-SETUP.md documents the SMS provider setup as unrun operator steps with keyless webhook URL, signing secret and sender choice"
    requirement: "GAP-07"
    verification:
      - kind: other
        ref: "grep OPT_OUT_URL|SMS_INBOUND_SECRET over .env.example returns nothing; keyless placeholder URL present in MEETINGS-SETUP.md"
        status: pass
    human_judgment: false
  - id: D3
    description: "Docs 09, 26, 27, 28, 31 and README match the shipped code with the old hint gone everywhere"
    requirement: "GAP-07"
    verification:
      - kind: unit
        ref: "lib/ming-venue.test.ts#names no stale intro-call venue"
        status: pass
      - kind: unit
        ref: "lib/ming-decks.test.ts#states the catalogue first slice"
        status: pass
      - kind: other
        ref: "fixed-string grep for Reply STOP to end texts over ts/tsx/md outside .planning and node_modules returns nothing"
        status: pass
    human_judgment: false
  - id: D4
    description: "SMS credentials and sender provisioning, webhook URL registration, Tavus recrawl and PAL provisioning complete the operator path"
    requirement: "GAP-07"
    verification: []
    human_judgment: true
    rationale: "Provider dashboard actions, production secret provisioning, recrawl and PAL writes cannot be automated from the repo under the phase hard boundaries"

# Metrics
duration: 25min
completed: 2026-10-12
status: complete
---

# Phase 29 Plan 07: Docs and Env Hygiene Summary

**Env names corrected and pinned by a static guard, SMS setup documented as unrun operator steps with a keyless signed webhook, and all knowledge and setup docs aligned to the phase 29 code with the old hint gone everywhere — full suite green (1008 tests) plus a clean build.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-10-12T06:25:00Z
- **Completed:** 2026-10-12T06:50:00Z
- **Tasks:** 3
- **Files modified:** 13 (12 modified, 1 created)

## Accomplishments

- `.env.example` lists every name the code reads (names only, no values), drops `GOOGLE_CALENDAR_ID` (read by nothing), and never ships the legacy SMS names; `lib/env-example.test.ts` pins it with a static scan of non-test source under lib, app, components, emails, convex (minus `_generated`) and scripts across three patterns (`process.env.NAME`, `env.NAME`, `env("NAME")`), a platform allowlist (`NODE_ENV`, `VERCEL`, `VERCEL_ENV`, `NEXT_RUNTIME`, `CI`), and a `GOOGLE_CALENDAR_ID` absence assert
- `scripts/convex-env.mjs` drops `GOOGLE_CALENDAR_ID` and pushes `TAVUS_OUTBOUND_PAL_ID` plus `TAVUS_MEMORY`, so a bulk sync can report voice true
- `MEETINGS-SETUP.md` carries the SMS provider setup as unrun operator steps (sender choice with the platform-added instruction per sender type, credential names only, keyless `https://<site>/api/sms/inbound` placeholder URL, `MOBILE_MESSAGE_WEBHOOK_SECRET` set server-side, signed-webhook wiring), the exact new booking hint, the `meetings.smsOptIn` latest-wins rule, and the corrected publication note (web publication done by the 6ac56ff deploy; recrawl and PAL provisioning not run)
- Docs 09, 26, 27, 28, 31 rewritten to the shipped code: thirteen-tool count kept (script defines eleven meeting tools plus lookup plus recap, confirmed), `sms-card`/`sms-deck` consent sentences deleted, `{optout}` 20-character expansion and timestamped HMAC-SHA256 inbound wiring throughout, `Your pick:` marker, topics-noted agenda copy, verbatim D-09 checklist sentences, 4,989/4,979 prompt tokens measured live
- Retired-PAL rollback lines and stale guardrail/document/deck counts in `05-USER-SETUP.md` and `mutation-plan.md` read as superseded with `--dry-run` pointers instead of numbers; project README meeting path (`/meeting/<cardToken>`) and document count (33) fixed; one-line script document-count comment fixed (35 to 39: 33 markdown plus 6 chapters)
- Old `Reply STOP to end texts` hint gone from every ts/tsx/md file outside `.planning` and `node_modules`; every remaining `Reply Stop` is the provider's literal expansion quote or the human QA step

## Task Commits

Each task was committed atomically:

1. **Task 1: Env names, the SMS provider setup section, and the env guard test** - `1273c49` (fix)
2. **Task 1 follow-up: never-ship names out of env example comments** - `ba3135a` (fix)
3. **Task 2: Runbook banners and knowledge-doc alignment** - `5a7288e` (fix)

**Plan metadata:** `docs(29-07)` summary commit follows below.

## Files Created/Modified

- `lib/env-example.test.ts` - New static env-coverage guard (3 tests, all pass)
- `.env.example` - Every code-read name, names only; calendar id and legacy SMS names out
- `scripts/convex-env.mjs` - Voice flags synced, calendar id dropped
- `scripts/tavus-pal.mjs` - One-line document-count comment 35 to 39
- `MEETINGS-SETUP.md` - Unrun SMS operator steps, token/smsOptIn wiring, corrected publication note
- `docs/ming/09-tools-slides-and-voice.md` - Token opt-out, signed STOP wiring, sms-plan only, new hint, live token counts
- `docs/ming/26-meeting-invites.md` - Booked invite copy with token, sending hours, new hint, sms-plan only
- `docs/ming/27-call-visuals.md` - `Your pick:` marker, topics-noted agenda, sms-plan only
- `docs/ming/28-question-checklist.md` - Topics-noted outcome copy
- `docs/ming/31-build-plan-and-checklist.md` - Verbatim D-09 sentences plus marker value
- `README.md` - `/meeting/<cardToken>` path and 33-document count
- `.planning/phases/05-verification/05-USER-SETUP.md` - Superseded banners, stale counts pointed at `--dry-run`
- `.planning/tavus/mutation-plan.md` - Superseded banners, stale counts pointed at `--dry-run`

Files listed in the plan but needing no change: `docs/ming/README.md` (already lists all 33 documents; no Tavus ops section exists) and `CONVEX-SETUP.md` (historical mentions instruct no action).

## Decisions Made

- D-13 (cited): `.env.example` carries the full code-read inventory including script-only `TAVUS_*` flags and `CONVEX_DEPLOY_KEY`, with `VERCEL` in the test allowlist as platform-provided; never-ship names stay out even of comments so mechanical greps stay clean
- D-01 doc side (cited): every consent-text sentence describes the `{optout}` token expansion (` Opt out: Reply Stop` / ` OptOut mb.st/XXXXXX`), never a configured line; budget sentences point at the expanded form
- D-02 doc side (cited): the inbound URL is keyless with the signing secret server-side; every auth sentence names `X-MM-Timestamp` freshness plus `X-MM-Signature` over `<timestamp>.<raw body>`
- D-04 doc side (cited): card/deck consent-capture sentences deleted from doc 09; doc 26/27 in-call text paths name `sms-plan` only with this booking's opt-in plus stored `plan` consent
- D-05/D-09/D-08 wording (cited): new booking hint quoted exactly as `lib/content.ts`; D-09 PDF sentences quoted verbatim in doc 31; `Your pick:` marker value named in docs 27 and 31
- Superseded (not deleted): runbook rollback and count lines keep their shape under dated banners so the history stays readable while no operator can follow a dead instruction

## Deviations from Plan

None - plan executed exactly as written, with two in-scope adaptations:

- The guard test scans three static patterns (`process.env.NAME`, `env.NAME`, `env("NAME")`) rather than only `process.env.NAME`, because the SMS credential names are read through `smsConfig(env)` and the `TAVUS_*` script flags through the `env()` helper; a `process.env`-only scan would have left those names unpinned while the acceptance criterion requires the guard to fail when any code-read name is dropped. Verified with a negative proof (dropping `CRON_SECRET` fails naming the file).
- The never-ship SMS names were removed from `.env.example` comment lines as well as assignments, so a mechanical grep for them returns nothing (committed as `ba3135a`).

**Total deviations:** 0 rule-triggered; 2 in-scope adaptations, no scope creep.
**Impact on plan:** Both adaptations strengthen the acceptance greps; no behaviour change anywhere.

## Issues Encountered

- New guard test failed on first run with `ROOT is not defined`: an early edit had dropped the `ROOT` and `SOURCE_EXT` declarations while converting static `Set`s to `Record`s per the project static-lookup rule. Restored both lines; suite passes 3/3 before the task commit. No plan impact.
- `docs/ming/README.md` duplicate-`01` diff scare: the second mention is the example manifest URL, not a duplicate list entry; the list already covers all 33 documents. No change needed.

## Cross-plan needs

None — no change outside this plan's `files_modified` was needed. `CONVEX-SETUP.md` required no edit (its historical mentions instruct no action); recorded above rather than touched gratuitously.

## Sibling-owned failures

None. The closing gates passed against the live shared tree: targeted doc tests (91 passed), `tsc` (0 errors), `lint` (0 errors; 4 pre-existing warnings in the untracked `convex/_generated/` directory, untouched), full suite (74 files, 1008 tests passed), `npm run build` (exit 0, 91 pages). The `tavus-drift` `readyDocumentCount` fixture is untouched in meaning (no diff; the one-line script comment fix does not feed it). `.planning/ROADMAP.md` shows as modified in `git status` but was left alone throughout (orchestrator-owned).

## What stays operator-run and unrun

- SMS credentials and sender: setting `MOBILE_MESSAGE_API_USERNAME`, `MOBILE_MESSAGE_API_PASSWORD`, `MOBILE_MESSAGE_SENDER` in the deployment
- Signing secret and webhook registration: generating the Webhook Signing Secret, setting `MOBILE_MESSAGE_WEBHOOK_SECRET` server-side, registering keyless `https://<site>/api/sms/inbound` in the Mobile Message dashboard
- Tavus recrawl of the rewritten knowledge documents into `swc-ming`
- PAL provisioning (any live `node scripts/tavus-pal.mjs` run; only `--dry-run` and `--dry-run --outbound` were invoked here, both read-only)
- Any live check: real texts, STOP round-trip, webhook delivery, the 30-minute human call

## User Setup Required

None - no external service configuration was performed by this plan. The operator follow-ups above are documented in `MEETINGS-SETUP.md` ("SMS provider setup (unrun operator steps)").

## Next Phase Readiness

- GAP-07 complete: roadmap criterion 7 holds (env names guard-pinned, SMS setup as unrun steps, superseded content marked, docs match code, old hint gone, gates green, no provider write)
- Operators can enable texts safely from `MEETINGS-SETUP.md` plus `.env.example` alone
- No blockers; no `TODO`, `FIXME`, or stub introduced; no new env names defined (names only, no values, no secret echoed)

---
*Phase: 29-milestone-audit-gap-closure*
*Completed: 2026-10-12*

## Self-Check: PASSED

- SUMMARY.md exists on disk; commits `1273c49`, `ba3135a`, `5a7288e` all resolve in `git log --all`
- No modification to STATE.md, ROADMAP.md, REQUIREMENTS.md or state.json by this plan
