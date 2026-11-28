# Clarifications Log — Ultrathink Wave 2 (n4)

**Issue:** https://linear.app/swcstudio/issue/SPE-35593/n4-identify-missing-information-requiring-clarification
**Date:** 2026-11-21
**Scope of this file:** Classify each unknown from the uplift clarifications. Do NOT edit `.planning/STATE.md` or `.planning/ROADMAP.md`.
**Verdict: PROCEED — no hard pause required today.** Every unknown below is either inspect-resolvable from repo evidence or covered by an explicit assumption-with-default recorded here. A hard pause would only be required on: (a) a ROADMAP contradiction, (b) absent tracker access, or (c) a grey-area choice that changes an API, schema, or user-visible behavior. None of those conditions holds today (see §9).

## Settled defaults (from repo evidence, per STATE.md baseline)

| # | Question | Settled default | Evidence |
|---|----------|-----------------|----------|
| q1 | Primary source of truth | **Configured source only** — `.planning/ROADMAP.md` + `.planning/STATE.md`, Linear `SPE-34645` (+ ultrathink `SPE-35592..SPE-35597`), Notion Agent Task Graph | STATE.md "Local Baseline Inventory — Ultrathink n1 (2026-11-21)", line 451 |
| q2 | Codebase scope | **Website repo only** — `/root/src/repos/spectrumwebco-marketing` | STATE.md line 451; repo root is the Next.js site (see §1) |
| q3 | External integrations | **Mocked by default; live only on explicit owner request.** Hermetic fakes, no provider writes | STATE.md line 451; `e2e/support/fake-supabase.mjs` + `npm run e2e:fake`; Deferred Verification owner-live rows stay deferred (see §6) |
| q4 | Definition of done | **Spec criteria plus checks** — phase Success Criteria + green local build/test/lint/typecheck | STATE.md line 451; ROADMAP phase Success Criteria; baseline commands (see §7) |

## Classification legend

- **inspect-resolvable** — answerable directly from files in this repo; no human input needed.
- **assumption-with-default** — not fully determinable from the repo today; proceed on the stated default, and revisit only if that default is contradicted.
- **hard pause** — do not proceed without an owner answer. Reserved for: contradictory ROADMAP entries, absent Linear/Notion access, or grey-area decisions that would change an API/schema/user behavior.

---

## 1. Codebase scope — inspect-resolvable

- **Evidence:** Repo root contains exactly the website: `app/`, `lib/`, `convex/`, `e2e/`, `content/` (blog/guides/news/case-studies), `package.json` (`next 16.4.6`, `react 19.2.8`), `vercel.json` (`regions: ["syd1"]`, cron `/api/gmail/inbound`). No sibling service, mobile app, or backend repo lives in this checkout. STATE.md line 451 settles q2 as "Website repo only (`/root/src/repos/spectrumwebco-marketing`)". Phase dirs for v2.2 live under `.planning/milestones/v2.2-phases/` (STATE.md line 453).
- **Default:** All work is confined to this repo. Cross-repo consumers (Realm, Substrate) are referenced by docs/tokens only, never edited here.
- **Pause or proceed:** Proceed. No contradiction.

## 2. Stack / hosting / deployment — inspect-resolvable

- **Evidence:** `package.json`: `engines.node ^24.22.1`, `next 16.4.6`, `react 19.2.8`, scripts `build: node scripts/build.mjs`, `test: vitest run`, `lint: eslint`, `typecheck:convex: tsc -p convex/tsconfig.json`, `test:e2e: playwright test`, plus `e2e:fake`, `build:e2e`, `preflight`. `scripts/build.mjs` reads the Node floor from `package.json` engines and enforces bundled Undici `>=7.30.1`; host Node `24.18.0` fails that gate, compliant Node `24.22.3` (`~/.local/node24`) passes (`--check-runtime` exit 0, STATE.md line 455). Hosting is Vercel (`vercel.json`, region `syd1`); baseline hosting-vs-code ruling (STATE.md line 457): production `HTTP/2 402 DEPLOYMENT_DISABLED` is billing/deployment-disabled, **not** a code defect; local build + `next start` smoke on `:3210` is green (`/`, `/book`, `/news` 200, unknown route 404 controlled).
- **Default:** Vercel hosting, Sydney region; deploy via the existing `build.mjs` path. No hosting restoration is claimed or attempted by code changes.
- **Pause or proceed:** Proceed. No contradiction.

## 3. Local commands — inspect-resolvable

- **Evidence:** The command set is fully declared in `package.json` scripts and replayed in STATE.md line 455 with results on compliant Node `24.22.3` + `npm ci` to `16.4.6`: `npm run lint` exit 0; `npm run typecheck:convex` exit 0; `npm test` 233 files, 4870/4870 passed (84.15s); `npm run build` exit 0 (115.7s, routes listed); server smoke via `next start` on `:3210`. Stale-install failure mode (`node_modules/next 16.4.3` vs locked `16.4.6` → `SecurityFatalError`) is resolved by `npm ci`, not by code edits.
- **Default:** Use the compliant Node (`~/.local/node24/bin/node` v24.22.3) for any gate that runs; do not "fix" the host Node. Gates are skipped for this ticket (edit only).
- **Pause or proceed:** Proceed. No contradiction.

## 4. Linear / Notion queue — inspect-resolvable (with one assumption)

- **Evidence:** STATE.md line 36/451: Linear `SPE-34645` with sub-issues `SPE-34646..SPE-34661` (16 sub-issues), plus this issue `SPE-35593` and ultrathink `SPE-35592..SPE-35597`; Notion Agent Task Graph collection `be3418f0-d2d8-411b-8677-fa8a95ee63be`, task `41cbc1a0c7ae81b89fa2d7b6369d7be1` (Status: Implementing). ROADMAP checkbox state governs over the stale `init.manager` snapshot for phases 59–63 (merged `3f3e5ff`/`7a9dde7`, STATE.md line 453).
- **Default (assumption):** The queue above is the active queue and remains reachable. If Linear/Notion access were absent, that would be a hard pause — it is not absent today, so work proceeds against the configured sources (q1).
- **Pause or proceed:** Proceed. Tracker access confirmed; no contradiction.

## 5. Per-milestone definition of done — inspect-resolvable

- **Evidence:** ROADMAP.md gives each phase a Goal, Type, and Success Criteria (e.g. Phase 34: presentation cues from Tavus signals, speech guard against price/date/effort/team-size phrases). Phase status is explicit: complete `35,36,37,37.1,43,46,48,49,50,58,59,60,61,62,63`; code-refresh pending `34` (gaps_found), `38` (human_needed 4/5), `51` (gaps_found), `52` (human_needed), `54,55,56,57` (human/gaps); owner-live `39,40,41,42,44,45` (STATE.md line 453, verified against ROADMAP.md lines 367–394). v2.2 = Phases 34–57 (ROADMAP.md line 9).
- **Default:** A phase is done when its ROADMAP Success Criteria hold **and** its local checks are green (q4). `human_needed` / owner-live rows are never marked passed by code work alone — they stay in Deferred Verification until the owner step runs.
- **Pause or proceed:** Proceed. No contradictory ROADMAP entries found for in-scope phases.

## 6. Grey-area thresholds — assumption-with-default

- **Evidence:**
  - **Integrations:** `e2e/support/fake-supabase.mjs` is a hermetic fake (Node built-ins only, unsigned JWT-shaped tokens, fake IdP approve/deny pages, `npm run e2e:fake`); `e2e/support/login.ts` asserts "Only the app and the fake may be reached; anything naming the live project is aborted so a leak cannot succeed." STATE.md line 451 (q3) and the Session Continuity note ("No Tavus conversation, preview, text or email runs outside the owner's session") set the allocation boundary.
  - **Owner-live boundary:** `docs/OWNER-ACTIONS-v2.2.md` is the complete, ordered owner checklist (Twilio → Hindsight → live call → devices → Reown → newsletter/SMS STOP/quiet-hours). STATE.md Deferred Verification rows 39–42, 44, 45 resolve only through those steps. Anything requiring a secret, a paid room, a real phone, or a live call is outside agent authority — this boundary is inspect-resolvable, not a judgement call.
  - **Numeric thresholds:** The only hard numeric gates in-repo are the runtime floor (Node `^24.22.1`, Undici `>=7.30.1`, `scripts/build.mjs`), booking limits (3/email, 5/IP per 24h, OWNER-ACTIONS-v2.2.md), and SMS quiet hours (20:00–08:00 Sydney, OWNER-ACTIONS-v2.2.md §6c). No new threshold is introduced by this ticket.
- **Default (assumption):** Mocked integrations by default; live provider contact only on explicit owner request (q3). Grey-area items in Deferred Verification that need an owner choice (e.g. phase 34 T-34-SC supply-chain threat, phase 52 P5/P6, phase 51 scope) stay open — they are recorded, not resolved, by this log.
- **Pause or proceed:** Proceed. No grey-area decision here changes an API, schema, or user-visible behavior. If a future change would cross that line, it pauses for an owner answer at that point.

## 7. Validation format — assumption-with-default

- **Evidence:** Phase verification uses `*-VERIFICATION.md` / VALIDATION traces (e.g. REQUIREMENTS.md cites phase-34 VERIFICATION, `36 original truths: 18 automated / 12 mixed / 5 source-only / 1 lifecycle gap`) and the Deferred Verification table in STATE.md (phase → state → resume command). Baseline results are recorded as command + exit code + counts (STATE.md line 455: lint exit 0, typecheck exit 0, 4870/4870 tests, build exit 0, smoke 200/200/200/404).
- **Default (assumption):** Validate as: ROADMAP Success Criteria + the four local checks (`build`, `test`, `lint`, `typecheck:convex`) on compliant Node, reported in the same command/exit/count format. `human_needed` rows are reported as deferred with their resume command, never as passed.
- **Pause or proceed:** Proceed. Validation needs no new format and no owner input.

## 8. Open questions (all resolved by evidence or default — none blocks)

| # | Question | Evidence | Default | Pause or proceed |
|---|----------|----------|---------|------------------|
| 1 | What is in scope? | §1 | Website repo only | Proceed |
| 2 | What stack/hosts it? | §2 | Next 16.4.6 / Node ^24.22.1 / Vercel syd1 | Proceed |
| 3 | How do we run it locally? | §3 | Compliant Node 24.22.3, `npm ci`, package.json scripts | Proceed |
| 4 | Which tracker queue? | §4 | SPE-34645 + 16 sub-issues; Notion collection `be3418f0…63be` | Proceed |
| 5 | What is "done" per phase/milestone? | §5 | ROADMAP Success Criteria + green checks; owner-live never auto-passed | Proceed |
| 6 | Where are the grey-area thresholds? | §6 | Mocked by default; live only on explicit owner request | Proceed |
| 7 | How is validation recorded? | §7 | VERIFICATION-style traces + command/exit/count, deferred rows named | Proceed |

## 9. Hard-pause check

Pause conditions and today's status:

- **Contradictory ROADMAP?** No. In-scope phase statuses agree between ROADMAP.md and STATE.md Deferred Verification (STATE.md line 453). The one known stale source (`init.manager` snapshot for phases 59–63) is explicitly superseded by ROADMAP checkboxes.
- **Absent tracker access?** No. Linear `SPE-34645`/`SPE-35593` and the Notion Agent Task Graph (`be3418f0-d2d8-411b-8677-fa8a95ee63be`) are the configured, reachable sources per STATE.md line 451.
- **Grey-area changing API/schema/user behavior?** No. This log introduces no such change; q3 keeps every integration mocked.

**Conclusion: no hard pause is required today. Proceed with the defaults above, assumptions explicit.**
