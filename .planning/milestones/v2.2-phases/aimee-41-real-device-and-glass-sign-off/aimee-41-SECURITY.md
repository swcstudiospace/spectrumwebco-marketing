---
phase: aimee-41-real-device-and-glass-sign-off
status: OPEN_THREATS
threats_total: 6
threats_closed: 3
threats_open: 2
threats_open_note: "threats_open = blocking OPEN rows only (severity >= block_on high): T-41-04, T-41-05. 6 rows = 3 closed + 2 blocking open + 1 non-blocking open (T-41-06, medium)."
asvs_level: 1
block_on: high
audited: 2026-11-26
---

# Phase 41 Security Audit: Real-Device and Glass Sign-off

**Verdict:** OPEN_THREATS (code at HEAD verified read-only; plan 01 threats closed, plan 02 threats open because plan 02 was never executed)
**ASVS level:** 1 (grep-level presence, per default; no `<config>` in the assignment). **block_on:** high (default).
**Scope:** T-41-01 through T-41-06 from `aimee-41-01-PLAN.md` and `aimee-41-02-PLAN.md` `<threat_model>` blocks, verified against the artifacts at HEAD on 2026-11-26, plus the Wave 3 Unit 3C hermetic leg (`e2e/room-hermetic.spec.ts`, `aimee-41-SUMMARY.md`) which is the only implementation present for this phase. No implementation file was modified by this audit. No device, call, email, text, provider or live request was performed — the device check below is recorded as owner-pending, never passed.
**Arithmetic:** 6 registered rows = 3 CLOSED (T-41-01, T-41-02, T-41-03) + 2 OPEN blocking (T-41-04 high, T-41-05 high) + 1 OPEN non-blocking (T-41-06 medium, below the `high` threshold). `threats_open: 2` counts only the blocking OPEN rows.

## Trust boundary

**Assets:** the privacy of the owner's phone number, email address and call transcript; the integrity of the 0.70 glass value and its attribution to a real device/browser verdict; the executor's scope (no live action).

**Entry points:** owner device → `aimee-41-RESULTS.md` verdict rows (DEV-01..DEV-07); `aimee-41-RUNBOOK.md` instructions → owner actions on real devices over real Tavus video; phase directory → repo (new planning files must not carry secrets or personal data).

## Threat Verification

### Closed

| Threat ID | Category | Severity | Disposition | Evidence |
|-----------|----------|----------|-------------|----------|
| T-41-01 | Information disclosure (RESULTS/RUNBOOK, plan 01) | high | mitigate | CLOSED. `aimee-41-RESULTS.md:5` and `aimee-41-RUNBOOK.md:3` state the D-02 ban (screenshots outside the repo or masked; env-var/id names only). Grep of the whole phase directory and `e2e/room-hermetic.spec.ts` for email-address, phone-number, `sk-`/key-shaped and credential patterns returns only the ban sentences themselves — no secret value, email, number or transcript in any artifact. All seven RESULTS device cells are blank and every verdict reads `pending`. |
| T-41-02 | Elevation of privilege (executor scope, plan 01) | high | mitigate | CLOSED. `aimee-41-01-PLAN.md` Task 3 is a `checkpoint:human-verify` owned by the owner inside phase 40's session (D-01) and states the executor performs no join, call, email or text and starts no conversation. Behaviour matches at HEAD: `aimee-41-SUMMARY.md` records only the hermetic leg (fake harness, Convex offline, no provider writes); `e2e/room-hermetic.spec.ts` only imports glass/stage constants and calls the fake `/health` — no Tavus/Daily conversation or preview is started anywhere in the phase. |
| T-41-03 | Tampering (wrong-target write, plan 01) | medium | mitigate | CLOSED. Plan 01 wrote only the two named phase-directory files (`aimee-41-RESULTS.md`, `aimee-41-RUNBOOK.md`); no product code, config, ROADMAP, STATE or other phase directory was touched by plan 01. At HEAD the only product-adjacent addition is the read-only spec `e2e/room-hermetic.spec.ts` (plan 03), and `components/draft/glass.ts:19-20` still reads `GLASS_TINT = "rgba(15,10,31,0.70)"` with `GLASS_BLUR = "blur(16px) saturate(140%)"` — the tint was pinned, never changed. |

### Open (blocking — severity ≥ block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-41-04 | Information disclosure (appended RUNBOOK sections and filled rows, plan 02) | high | mitigate | Plan 02 Task 1 appends DEV-04..DEV-07 sections plus a gaps list naming env vars/ids only, with the acceptance ban on secret/email/phone/transcript. NOT PRESENT: `aimee-41-RUNBOOK.md` still ends at DEV-03 — grep finds no `backdrop-filter`, no `devicePixelRatio`, no `VoiceOver`/`TalkBack`, and `0.70` occurs only once (the title scope). All RESULTS rows DEV-04..DEV-07 still read `pending` / "Covered by a later plan". The mitigation therefore cannot be evidenced; the appended sections must be re-audited when written. Files searched: `aimee-41-RUNBOOK.md`, `aimee-41-RESULTS.md` (phase directory). |
| T-41-05 | Elevation of privilege (executor scope, plan 02) | high | mitigate | Plan 02 Tasks 2–3 (`checkpoint:human-verify`) state the executor performs no device, call, email or text action and starts no conversation or preview, with the laptop/glass/sharpness/reader checks owned by the owner in phase 40's session. The guarded human leg has NOT RUN: DEV-03..DEV-07 are all `pending` with no device/OS/browser versions recorded, and `aimee-41-VERIFICATION.md` records the same gaps. Recorded OPEN (not failed-as-risk): no executor overreach is evidenced, but the checkpoint mitigation has not been discharged, so this threat stays open until the owner pass lands and is re-audited. Files searched: `aimee-41-RESULTS.md`, `aimee-41-SUMMARY.md`, `aimee-41-VERIFICATION.md`. |

### Open (non-blocking — severity below block_on threshold)

| Threat ID | Category | Severity | Mitigation Expected | Files Searched |
|-----------|----------|----------|---------------------|----------------|
| T-41-06 | Tampering (wrong-target write and scope creep, plan 02) | medium | mitigate | Plan 02 Task 1 appends only to the named RUNBOOK and files any tint/layout change as a gap for its own phase, never implementing it here. The tint half is verified clean at HEAD (glass key pinned at 0.70, see below; no tint implementation anywhere in the phase), but the append itself has not happened, so the "append-only, touch nothing else" mitigation is not yet demonstrated on the artifact it guards. OPEN non-blocking: medium is below the `high` block threshold and this row does NOT count toward `threats_open`. Files searched: `aimee-41-RUNBOOK.md`, `components/draft/glass.ts`, `e2e/room-hermetic.spec.ts`. |

## Named checks (assignment)

### R-11 / R-6 attribution

No IDs `R-11` / `R-6` exist in either PLAN `<threat_model>` register (T-41-01..T-41-06 are the complete register) and `aimee-41-SUMMARY.md` has no `## Threat Flags` section, so there is no unregistered-flag entry to map. The only attribution in the phase artifacts is the D-04 memory attribution in `aimee-41-RUNBOOK.md` §1–§3 ("recall follows the meeting, not the link … a text-link join of a meeting that has never been joined through its emailed link carries no memory tags and recalls nothing"). It is **code-true** and therefore correctly attributed: `convex/room.ts:82-94` (`claimRoom`) stamps `emailVerifiedAt` only on a proven `emailKey`; `convex/draft.ts:255` (`visitorTag`) returns null unless `emailVerifiedAt` is a number; `convex/memory.ts:29` gates the writer on the same mark. The runbook does not teach the owner to expect memory on an unverified text-link join, and does not misattribute recall to the link.

### Glass key

The glass value is a single keyed constant, pinned and never changed by this phase: `components/draft/glass.ts:19` `GLASS_TINT = "rgba(15,10,31,0.70)"`, `:20` `GLASS_BLUR`, `:71-75` `glassSurface` carrying `background: GLASS_TINT` plus `backdropFilter` and `WebkitBackdropFilter: GLASS_BLUR` (the `-webkit-` prefix keeps iOS Safari rendering). `e2e/room-hermetic.spec.ts:79-85` asserts all four equalities, and `:86-91` asserts `GLASS_TEXT` and the binding lilac `GLASS_TEXT_SECONDARY` both meet WCAG AA (≥4.5:1) composited over a worst-case pure-white frame, with blur/shadow never counted (disabled text exempt, not asserted). The 0.70 is the owner's 2026-10-12 decision (CONTEXT D-03), pinned not implemented — this is the evidence behind the clean half of T-41-06.

### Device check

**NOT DONE — recorded as a gap, never passed.** All seven RESULTS rows (DEV-01..DEV-07) read `pending` with blank device/OS/browser cells; the RUNBOOK device sections §1–§3 are instructions only, and the DEV-04..DEV-07 sections (glass over real video, 0.70 sign-off, DPR-3 sharpness, VoiceOver/TalkBack) do not exist yet. The hermetic spec explicitly does not claim the joined room, real-device joins, the owner sign-off, DPR-3 sharpness or the screen-reader announcement (`e2e/room-hermetic.spec.ts` header; `aimee-41-SUMMARY.md` "What is blocked and the resume command"). The resume is the owner running `aimee-41-RUNBOOK.md` inside phase 40's live session after the phase 39 confirmed number exists, then filling the RESULTS rows. Until then the phase stays `blocked` and no device verdict is claimed here.

## Unregistered Flags

None. `aimee-41-SUMMARY.md` has no `## Threat Flags` section and records no new attack surface. The hermetic spec is the only new surface: it is a read-only test importing glass/stage constants against the fake harness with Convex offline — no new route, entry point, provider write or persisted data — and it maps informationally to T-41-03/T-41-06.

## Accepted risks / transfer

None registered in either PLAN (all six threats are disposition `mitigate`). No `accept` or `transfer` entry was checked or claimed.

---

_Audited: 2026-11-26 · Basis: `aimee-41-01-PLAN.md` + `aimee-41-02-PLAN.md` threat models, `aimee-41-RESULTS.md`, `aimee-41-RUNBOOK.md`, `aimee-41-SUMMARY.md`, `aimee-41-VERIFICATION.md`, `components/draft/glass.ts`, `e2e/room-hermetic.spec.ts`, `convex/room.ts`, `convex/draft.ts`, `convex/memory.ts` at HEAD (read-only re-read; no tests or live requests run) · ASVS Level 1 · **threats_open:** 2_
