---
phase: aimee-40-live-intro-call-and-email-round-trip
name: Live Intro Call and Email Round Trip
audit_date: 2026-11-26
head: d6bf6c1 (phase-40 gap commits 525cd3e + 0c90159 landed; HEAD since advanced to d6bf6c1)
audit_range: 7976e0c..525cd3e plus plan-04 0c90159 (verified landed)
asvs_level: 2
block_on: high
verdict: OPEN_THREATS
threats_open: 4
threats_total: 18
threats_closed: 11
open_blocking: 4
open_non_blocking: 3
---

# Phase 40: Security Audit (Retro)

**Audited:** 2026-11-26 · **HEAD:** `d6bf6c1` · **Range:** `7976e0c..525cd3e` + `0c90159` (plan-04 gap fix confirmed landed)
**Requirements:** CALL-02..CALL-07, MAIL-01..MAIL-03
**Config:** `asvs_level: 2` (mitigation present at the correct boundary for every closed threat) · `block_on: high` (severity order critical > high > medium > low; `threats_open` counts OPEN threats with severity ≥ high only)
**Scope:** T-40-01..T-40-12 from plans 40-01/40-02/40-03 `<threat_model>` registers, plus retro R-4, R-9, R-10, R-11, R-12, R-13. 18 rows = 11 closed + 7 open (4 blocking + 3 non-blocking). Plans 40-04 (T-40-04-01..05) and 40-05 (T-40-05-01..04) threat registers are folded into R-10 verification rather than double-counted: their mitigations are the same 402/429/lookup/error-name mechanisms proven at the same sites.

## Gap-fix verification (current state)

Both already-landed gap fixes re-verified present at HEAD, not accepted from summaries:

- **Plan-05 (`525cd3e`, WR-02/WR-03/IN-02):** `convexErrorName` exported from `lib/convex/server.ts:74-80` (instanceof-authoritative, name token only, never message); used on all three booking legs at `app/api/meetings/route.ts:75` (slots), `:111-115` (book), `:191` (sms-optin); status-leg hop log at `app/api/meetings/route.ts:63` (`{hop:"convex", error:"ConvexUnavailable"}` before the db:false 503); Twilio 402 in `DEFINITE_REFUSAL` at `app/api/voice/outbound/route.ts:22-23` (`[400, 401, 402, 403, 404, 422, 429]` with billing-cap comment).
- **Plan-04 (`0c90159`, WR-01/WR-04/WR-05):** expired short-circuit in `convex/voice.ts:64` (`claimVoice` returns `expired` before any claim write) and `convex/voice.ts:149` (`startVoice` returns before Tavus); create-phase classification at `convex/voice.ts:199-200` (429 keep-lease typed `tavus_rate_limited`, 402 release + loud billing log typed `tavus_billing`); lookup split at `convex/voice.ts:188-190` (401/403/no-url definitive → release + loud log; timeout/truncation/429/5xx stays uncertain); typed tokens single-sourced at `convex/lib/draft.ts:122-123`; allowlist-only forwarding at `lib/tavus-tool-body.ts:86-90` (exact token before detail colon; provider detail never crosses); peer-say mapping at `app/api/tavus/tools/voice-followup/route.ts:25-28` with brand-safe strings at `convex/lib/draft.ts:139-141`.

## Closed (11)

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-40-01 | Information disclosure | high | mitigate | Phase dir contains no runbook/RESULTS file with PII: `grep -r "@gmail"` over the phase dir returns 0 hits; masked-only rule enforced by plan acceptance criteria (aimee-40-01-PLAN.md threat register). No secret/full email/phone/transcript text present in the audited tree. |
| T-40-02 | Elevation of privilege | high | mitigate | Every live step is `checkpoint:human-verify`, no executor booking/join/conversation/preview/email/text: aimee-40-01-PLAN.md:9 (`autonomous: false`), :60, :73; aimee-40-02-PLAN.md:50, :63; aimee-40-03-PLAN.md:55, :68. Gap-plan executors (plan-04/05) touched only mocked code paths with zero provider calls. |
| T-40-03 | Tampering | high | mitigate | Plans write only their named files in their own phase dir: aimee-40-01-PLAN.md:7-9, aimee-40-02-PLAN.md:8-10, aimee-40-03-PLAN.md:8-11 (`files_modified` single file each); no Convex env, PAL script, or other-phase writes. HEAD file list confirms gap commits touched only plan-scoped files. |
| T-40-05 | Information disclosure | high | mitigate | Same repo evidence as T-40-01: in-call runbook not yet created, phase dir grep 0 PII hits; masked/boolean/count rule enforced by aimee-40-02-PLAN.md acceptance criteria and hard boundary. |
| T-40-09 | Information disclosure | high | mitigate | No RESULTS file or meeting-row/inbox content in repo (find shows only aimee-41 runbooks exist); booleans/counts-only rule enforced by aimee-40-03-PLAN.md tasks 1/3 acceptance criteria; grep 0 PII hits in phase dir. |
| T-40-10 | Information disclosure | high | mitigate | Secret named only: constant-time compare reads env, never a literal — `convex/lib/guard.ts:5` (`process.env.SITE_SERVER_SECRET ?? ""`); HMAC key derivation `convex/lib/keys.ts:8`; no secret value anywhere in the audited tree. |
| R-9 | Denial of service | medium | mitigate | Scheduling limits enforced in `convex/meetings.ts`: `LEAD_MS = 60_000` (:16), `MAX_JOIN_ATTEMPTS = 4` (:18), `MAX_LIVE = 3` (:19), `EMAIL_LIMIT = 3` (:20), `IP_LIMIT = 5` (:21); enforced at :241, :247-248, :260 (slot-clamp busy rejection); lookup paging bounded `convex/lib/tavus.ts:201-202, :211`. |
| R-10 | Denial of service | medium | mitigate | Hedged 402/429 paths verified both providers: Tavus create/lookup classification `convex/voice.ts:188-205` (see gap-fix section), typed allowlist `lib/tavus-tool-body.ts:86-90`, peer mapping `app/api/tavus/tools/voice-followup/route.ts:25-28`; Twilio definite-refusal with 402 `app/api/voice/outbound/route.ts:22-23`; commits `0c90159` + `525cd3e` (same mechanisms as folded T-40-04-01..05, T-40-05-01..04). |
| R-11 | Information disclosure | low | mitigate | Draft identity resolves meet → voice → phone first-match with no cross-channel overwrite risk: `convex/lib/conversation.ts:6-21` (by_conversation, then by_voice_conversation, then by_phone_call; phone ignored as intro-call event). |
| R-12 | Spoofing | low | mitigate | Brand tokens single-sourced `convex/lib/site.ts` (`BRAND = "Spectrum Web Co"`, `AGENT = "Ming"`); `callContext` interpolates tokens only (`convex/lib/tavus.ts:86-87, :102, :120, :247, :268`); price/effort/date/team-size refusals and SI-not-AI disclosure in the same template; voice SAY strings brand-safe (`convex/lib/draft.ts:139-141`). |
| R-13 | Information disclosure | low | mitigate | `TAVUS_API_KEY` read only from `process.env`, never joined from the DB: `convex/lib/tavus.ts:8-9` (`tavusReady`/`voiceReady`), `:155`, `:217`, `:261` (header writes); no `ctx.db` query carries the key; key placeholders only in tests (`vi.stubEnv("TAVUS_API_KEY", "key")`). |

## Open — blocking (severity ≥ high; counts toward `threats_open`)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched | Status |
|-----------|----------|----------|---------------------|----------------|--------|
| T-40-04 | Denial of service | high | D-01/D-02 entry gate stops session before allocation spend; D-07 forbids unapproved retries | aimee-40-01-PLAN.md tasks; MEETINGS-SETUP.md; git log | OPEN — `human_needed`: owner allocation decision + D-02 checklist + PROCEED verdict not yet recorded (live session pending; `/gsd-verify-work 40`) |
| T-40-08 | Denial of service | high | Plan-01 PROCEED verdict entry gate via `depends_on`; executor performs no live action | aimee-40-02-PLAN.md:50, :63; aimee-40-01-PLAN.md acceptance | OPEN — `human_needed`: same pending live session; mid-call/slide/voice allocation not yet spent under sanction |
| T-40-12 | Denial of service | high | `depends_on` chain + D-07 + CALL-07-GAP skip branch | aimee-40-03-PLAN.md:55, :68; CONTEXT D-02/D-04 | OPEN — `human_needed`: call 2 + control booking allocation not yet sanctioned/spent |
| R-4 | Denial of service | high | Summon scheduling strategy verified; allocation consequence gated by owner decision | `convex/meetings.ts` `arrange` :505-519 (inline `summonMeeting` for `now`, else `scheduler.runAt(startsAt - LEAD_MS)`), `summonMeeting` :433-497 (single room via `roomClaimedAt` lease + `finish` winner; retry via `ROOM_LEASE_MS`/`RETRY_MS`), no cancel path | OPEN — mechanism verified in code, but every booking summons a room whether or not joined; consequence (rooms for both A-bookings + voice + call 2 + control) requires the pending owner allocation decision — `human_needed` |

## Open — non-blocking (below high threshold; does NOT count toward `threats_open`)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched | Status |
|-----------|----------|----------|---------------------|----------------|--------|
| T-40-06 | Elevation of privilege | medium | Aloud-agreement consent recorded as consent source; booking/SMS consent does not substitute | `convex/voice.ts:145` (`consent !== true` → refuse), SAY strings `convex/lib/draft.ts:139-141`; CALL-05 live leg | OPEN — code gate present, live aloud observation `human_needed` |
| T-40-07 | Spoofing | medium | D-06 verdict grades every standing rule; breach is a gap, never a pass | `convex/lib/tavus.ts:86-102` (price/effort/date refusals, SI disclosure); D-06 live verdict pending | OPEN — code legs present, live standing-rules pass `human_needed` |
| T-40-11 | Repudiation | low | Memory matrix (emailed-link recall vs Join-now/control silence) makes the verdict checkable | Hindsight env (`HINDSIGHT_API_URL`/`HINDSIGHT_API_KEY` owner-supplied per D-02); call 2 + control matrix | OPEN — live matrix `human_needed`; CALL-07-GAP branch is the fallback verdict |

## Unregistered flags

None. SUMMARY threat-flag surface (booking-leg error-name inconsistency, silent status 503, Twilio 402, expired-card spend, lookup wedge, Tavus create misclassification) maps entirely onto the registered T-40-04-xx/T-40-05-xx folded into R-10 and the closed mitigations above; REVIEW.md IN-01/IN-03 are accepted-risk disposals (sweep covers PDF leg `convex/meetings.ts:872-899`; server-log-only 160-char-sliced error string), not new attack surface.

## Human-needed residuals (never closed as passes)

Allocation spend decision, two-email (A/B) setup, one live session, inbox checks, and the D-06 verdict remain owner-gated per D-01/D-02/D-04 and resume with `/gsd-verify-work 40`. Code legs are verified; live SC1–SC5 outcomes were not run and are recorded as `human_needed`, not passes.

**Arithmetic:** 11 closed + 7 open = 18. `threats_open` = 4 (blocking-open only: T-40-04, T-40-08, T-40-12, R-4). Next: owner live session under the D-02 entry gate, then re-audit this file.

**threats_open:** 4
