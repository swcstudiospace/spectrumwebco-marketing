# Wave Execution Plan — v2.2 Closeout Local Recovery (n6)

- **Issue:** https://linear.app/swcstudio/issue/SPE-35597/n6-synthesize-ordered-wave-execution-plan
- **Graph:** Ultrathink `ut-e827e3fee4-1ff0d672`, root SPE-35592; this node SPE-35597 (parent SPE-35592).
- **Parent milestone issue:** [SPE-34645 — v2.2 milestone closeout, phases 34, 38-42, 44, 45, 47, 51-57](https://linear.app/swcstudio/issue/SPE-34645/v22-milestone-closeout-phases-34-38-42-44-45-47-51-57), children SPE-34646..SPE-34661.
- **Sources (no invented IDs/routes):** n1 `.planning/STATE.md` "Local Baseline Inventory — Ultrathink n1 (2026-11-21)"; n2 `.planning/issue-traceability.md` + `.planning/verification-matrix.md`; n3 `.planning/local-recovery-decision.md`; n4 `.planning/clarifications-log.md`; n5 `.planning/edge-case-verification.md` (EC-01..EC-44, REG-01..REG-43, §4 gate, §5 sync). Read them all before starting any wave.
- **Settled defaults (n4, binding):** q1 configured source only (`.planning/ROADMAP.md` + `.planning/STATE.md`, Linear SPE-34645 + SPE-35592..SPE-35597, Notion Agent Task Graph collection `be3418f0-d2d8-411b-8677-fa8a95ee63be`), q2 website repo only (`/root/src/repos/spectrumwebco-marketing`), q3 mocked integrations (live only on explicit owner request), q4 spec criteria plus checks (phase Success Criteria + green local build/test/lint/typecheck). No hosting change: Vercel `402 DEPLOYMENT_DISABLED` is an owner/billing item; no wave claims hosting restoration.
- **GSD autonomous flow (preserved):** per phase in ROADMAP order, `discuss -> plan -> execute`; `.planning/STATE.md` / `.planning/ROADMAP.md` are updated only after local verification passes (after the §4 gate below). No wave starts a phase whose predecessor wave is red.
- **Approach (n3, binding):** targeted code-side edge-case fixes with graceful loading / empty / error / partial-failure states; dual Convex contract (`lib/convex/server.ts`: `runMutation` null-on-failure with `hop` log vs strict `convexCall` throwing `ConvexUnavailable`/`ConvexTimeout`, 10s deadline); no repo-wide rewrites, no second typing/validation/logging convention, no new bare `catch {}`.

## How to read this plan

- Each **wave** is a set of **file-disjoint parallel units**: units inside one wave may run in parallel because their owned files do not overlap. A later wave depends on all earlier waves.
- Each **unit** names its owned files, the change it makes, its verification commands, and its dependencies. Agents must not edit another unit's owned files in the same wave.
- **Verify order (binding, per unit and per phase):**
  1. `npm run build` (`node scripts/build.mjs`) on compliant Node `~/.local/node24/bin/node` v24.22.3 (`engines.node ^24.22.1`) — exit 0, routes listed;
  2. `npm test` (`vitest run`) — full suite green (n1 baseline 4870/4870) plus the new failing-edge test(s) for the touched journey;
  3. `npm run lint` (`eslint`) — exit 0, no issues;
  4. `npm run typecheck:convex` (`tsc -p convex/tsconfig.json`) — exit 0 (app types via build);
  5. `npm run start` (`next start`) smoke on `:3210` from fresh `.next` — `/` 200, `/book` 200, `/news` 200, unknown route 404 controlled, touched journey in loading/empty/error/partial-failure states, no blank/hanging page;
  6. `npm run e2e:fake` + `npm run test:e2e` (hermetic `e2e/support/fake-supabase.mjs`; `npm run build:e2e` first when rebuilding) — auth journey green, no provider writes;
  7. `npm run preflight` where the phase requires it (phase 38 entry / meeting code);
  8. **regression re-run per phase:** re-run 1–4 in full after each phase's changes before the next phase — a red gate blocks the next phase, never averaged away;
  9. **audit gate (final):** Wave 6 unit 6E full §4 gate + cumulative REG matrix + milestone audit + cleanup (see below).
- Host Node `24.18.0` failing the runtime gate (`^24.22.1` / undici `>=7.30.1`) is an environment failure: resync the host, never edit the gate. `npm ci` must sync to locked `next 16.4.6` before build (stale `16.4.3` caused `SecurityFatalError`).
- Gates/formatters are skipped for *plan-writing only*; every execution unit *runs* its commands above.

## Wave 1 — Website outage diagnosis and passing local baseline

**Dependency:** none. **Starts with website outage diagnosis, then passes the local baseline.** Units are file-disjoint (each owns one new `.planning` record; no code files).

### Unit 1A — Outage diagnosis (hosting vs code)
- **Owns:** `.planning/outage-diagnosis.md` (new).
- **Change:** Record the hosting-vs-code ruling from n1: hosting = `HTTP/2 402` `x-vercel-error: DEPLOYMENT_DISABLED` on `/` and `/ming/kb` (billing/deployment disabled, owner/billing item, no code fix claims restoration); code = reproduce local build + `next start` smoke green on compliant Node after environment resync (Node `24.22.3`, `npm ci` to `16.4.6`). Distinguish the two environmental resync failures (F1 host Node `24.18.0` vs `scripts/build.mjs` gate; F2 stale `node_modules/next` `16.4.3`) from any code failure; state "no code failure found so far" or name the exact code failure with its route/file.
- **Verify:** `node scripts/build.mjs --check-runtime` exit 0 on `~/.local/node24/bin/node` v24.22.3; record of the live `402` shape (header + route) vs local smoke shape; no repo code edited.
- **Depends on:** none.

### Unit 1B — Local baseline reproduction
- **Owns:** `.planning/baseline-reproduction.md` (new).
- **Change:** Reproduce the n1 baseline in verify order (build → test → lint → typecheck → smoke) and record command + exit code + counts in the `verification-matrix.md` format (lint exit 0; typecheck exit 0; 4870/4870; build exit 0 ~115.7s; smoke `/`·`/book`·`/news` 200, unknown route 404 controlled). Do not fix anything here; report discrepancies vs n1 verbatim.
- **Verify:** the five commands of steps 1–5 above, on Node 24.22.3 after `npm ci`; outputs saved as command/exit/count rows.
- **Depends on:** none (parallel with 1A; reads the same tree read-only).

### Unit 1C — Edge-case harness inventory
- **Owns:** `.planning/edge-harness-inventory.md` (new).
- **Change:** Inventory the n5 design before any code changes: EC-01..EC-44 → phase → Issue (`SPE-34646..SPE-34661`) → verifying command map (from n2 + n5 §3), the hermetic harness (`e2e/support/fake-supabase.mjs` control overrides + request recording), and which REG rows already have an n1-baseline pass (REG-06/15/34) vs design-only. No code, no gate claims.
- **Verify:** cross-check every EC row cites its n2 phase + verifying command; `grep` for each `site_*`/`__control` entry point the fake exposes; record the list.
- **Depends on:** none (parallel with 1A/1B).

**Wave 1 gate:** 1A ruling recorded + 1B green (or exact failing command named) + 1C inventory complete. No Wave 2 work starts on a red baseline.

---

## Wave 2 — In-room cues and PAL/Knowledge-Base local hardening (phases 34, 38)

**Dependency:** Wave 1 green. **ROADMAP order inside this wave:** phase 34 then phase 38 (discuss → plan → execute each; execute steps may run in parallel only on file-disjoint files below).

### Unit 2A — Phase 34: In-Room Presentation Cues and Speech Guard (SPE-34646)
- **Owns:** `.planning/milestones/v2.2-phases/34-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md` (phase dir), plus only the Tavus tool/webhook + in-room cue code files named in its own `PLAN.md` (existing: `app/api/tavus/webhook/route.ts`, `lib/tavus-tool-body.ts` area and their `*.test.ts`). Must not touch KB/manifest files owned by 2B.
- **Change (mocked only, n3 targeted):** `screenVideo` start opens chapter PiP, stop closes; cue by `document_id` opens that chapter, unknown id keeps current (EC-01/REG-01); stop with no session is a no-op (EC-02/REG-02); spoken price/date/effort/team-size never reaches transcript/captions; graceful loading/empty/error states on the cue leg; PII-safe `hop` log (error name only).
- **Verify:** unit commands `npm run lint`, `npm test`, `npm run build`, `npm run preflight`; full verify order 1–5 + regression re-run (8); EC-01/EC-02 new failing-edge tests; `next start` smoke of the room journey.
- **Depends on:** Wave 1.

### Unit 2B — Phase 38: PAL Re-provisioning and Knowledge Base, local scope only (SPE-34647)
- **Owns:** `.planning/milestones/v2.2-phases/38-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md` (phase dir), plus only `/ming/kb` manifest/chapter + preflight code files named in its own `PLAN.md` (`scripts/preflight.mjs` invocation only — gate is not edited). Must not touch Tavus webhook/cue files owned by 2A.
- **Change (mocked only, no provider write):** missing chapter renders the index without a dead link (EC-03/REG-03); `/ming/kb` manifest + chapter readiness checks locally; **not** live PAL re-provisioning / `--check` / Convex env writes — criteria 1–2/5 stay owner-live and are recorded as `blocked` with resume command per n2.
- **Verify:** `npm run preflight`, `npm run lint`, `npm test`; full verify order 1–5 + regression re-run (8); EC-03 test; local smoke of `/ming/kb` (200 or controlled 404, never blank).
- **Depends on:** Wave 1.

**Wave 2 gate:** both units green on verify order; each phase's CONTEXT/PLAN/SUMMARY complete; STATE/ROADMAP updated only now (see §Per-phase record steps).

---

## Wave 3 — Owner-live local hardening, mocked only (phases 39, 40, 41, 42)

**Dependency:** Wave 2 green. These phases are `blocked` for their live steps (n2: SPE-34648..SPE-34651); this wave hardens only the locally observable legs with mocked integrations and records the live remainder as blocked with its resume command. ROADMAP order: 39 → 40 → 41 → 42.

### Unit 3A — Phase 39: Production SMS Enablement, local legs (SPE-34648)
- **Owns:** `.planning/milestones/v2.2-phases/39-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the SMS inbound route + consent copy files named in its `PLAN.md` (existing `app/api/sms/inbound` area and its tests).
- **Change:** local/mock only — `/api/sms/inbound` `X-Twilio-Signature` verification logic, consent text ending `Reply STOP to opt out`, server-side secret handling; no real `TWILIO_FROM` number, no real SMS. Live number/phone/criteria stay `blocked`.
- **Verify:** `npm run build`, `npm run preflight`; full verify order 1–5 + regression re-run (8); mocked signature accept/reject tests (401/403 as already specified in-tree).
- **Depends on:** Wave 2.

### Unit 3B — Phase 40: Live Intro Call and Email Round Trip, local legs (SPE-34649)
- **Owns:** `.planning/milestones/v2.2-phases/40-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only `app/api/meetings/route.ts` and the `/book` leg files named in its `PLAN.md` (disjoint from 3A's SMS files).
- **Change:** local/mock only — `/book` validation (missing email/phone/consent → 422/400, no Convex call; EC-04/REG-04), `convexCall` strict path 503 on `ConvexUnavailable`/`ConvexTimeout` with `{hop:"convex", error}` PII-safe log (EC-19/20, REG-18/19), mail-failure leg never claims "email sent" (EC-23/REG-23); no live call, no live email.
- **Verify:** `npm run build`, `npm run preflight`; full verify order 1–6 + regression re-run (8); offline-mode smoke (`NEXT_PUBLIC_CONVEX_OFFLINE=1` → 503).
- **Depends on:** Wave 2.

### Unit 3C — Phase 41: Real-Device and Glass Sign-off, hermetic legs (SPE-34650)
- **Owns:** `.planning/milestones/v2.2-phases/41-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the stage/call-bar layout + hermetic e2e files named in its `PLAN.md` (`e2e/` specs, `scripts/audit/` invocation only — audit gate not edited).
- **Change:** hermetic only — stage/call-bar layout, ≥44px targets, glass-tint readability asserts against the fake harness; real iPhone/Android devices stay `blocked`.
- **Verify:** `npm run test:e2e`, `npm run audit:mobile`; full verify order 1–6 + regression re-run (8); 320–1920px overflow guard green.
- **Depends on:** Wave 2.

### Unit 3D — Phase 42: Opt-out, Quiet Hours, Newsletter and Verification Closeout, local legs (SPE-34651)
- **Owns:** `.planning/milestones/v2.2-phases/42-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the opt-out/quiet-hours/newsletter files named in its `PLAN.md` (disjoint from 3A/3B route files).
- **Change:** local/mock only — STOP opt-out honoured incl. post-call plan text, post-20:00 Sydney suppression, fake `site_newsletter_lookup → {status:"none"}` shows "Not subscribed" empty state with no send (EC-05/REG-05), mocked send 500 never claims "sent" (EC-24/REG-24); nine-step QA script + deferred-phase `/gsd-verify-work` stay owner/live.
- **Verify:** `npm run build`, `npm run preflight`; full verify order 1–6 + regression re-run (8).
- **Depends on:** Wave 2.

**Wave 3 gate:** all four units green locally; live criteria for 39–42 recorded `blocked` (never synced as complete); STATE/ROADMAP updated only after each unit's local verification.

---

## Wave 4 — Wording, build plans, and news stages (phases 44, 45, 47)

**Dependency:** Wave 3 green (ordered after the live-loop phases per ROADMAP). ROADMAP order: 44 → 45 → 47.

### Unit 4A — Phase 44: Just Ming wording, code legs (SPE-34652)
- **Owns:** `.planning/milestones/v2.2-phases/44-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the greeting/wording + greeting-test files named in its `PLAN.md` (old assertions deleted, not re-pinned).
- **Change:** Ming named without SI-host phrasing site-wide except disclaimers; live greeting grade + D-14 keep decision stay owner items (`blocked`).
- **Verify:** `npm run lint`, `npm test`, `npm run preflight`; full verify order 1–5 + regression re-run (8).
- **Depends on:** Waves 1–3.

### Unit 4B — Phase 45: Product Example Build Plans (SPE-34653)
- **Owns:** `.planning/milestones/v2.2-phases/45-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the five product-plan + `/plans/<slug>` files named in its `PLAN.md` (disjoint from 4A/4C).
- **Change:** five product plans (`omega-prime`, `agent-substrate`, `agent-swarm`, `purple-team`, `ming`) with draft/first-slice/questions/shapes/flow/PDF/mock, generic plans unchanged, prompts <5,000 tokens; unknown `/plans/<unknown>` → controlled 404 (EC-17/REG-16); EX-03 already executed 2026-10-15, not re-run.
- **Verify:** `npm run lint`, `npm test`, `npm run build`; full verify order 1–5 + regression re-run (8); smoke unknown plan slug.
- **Depends on:** Waves 1–3.

### Unit 4C — Phase 47: News Stage Parity (SPE-34654)
- **Owns:** `.planning/milestones/v2.2-phases/47-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the news stage/card/routing files named in its `PLAN.md` (disjoint from 4A/4B).
- **Change:** `/news` + `/news/[slug]` rigs distinct; scene-key content binding with fallback; zero text intrusion (non-hero, 4 sizes); landing-pair formation; click ping preserved; product-card classes; unknown slug → 404 controlled (EC-06/REG-06, already n1-baseline), empty `/news/` → index empty state (EC-43).
- **Verify:** `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`; full verify order 1–6 + regression re-run (8); geometry test green.
- **Depends on:** Waves 1–3.

**Wave 4 gate:** all three green; 44's live grade/D-14 recorded `blocked`; STATE/ROADMAP updated only after local verification.

---

## Wave 5 — Product pages, mobile legibility, auth foundations (phases 51, 52, 53)

**Dependency:** Wave 4 green. ROADMAP order: 51 → 52 → 53.

### Unit 5A — Phase 51: USSR Stack Product Pages (SPE-34655)
- **Owns:** `.planning/milestones/v2.2-phases/51-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only `lib/repos.ts`, product-page, `/tools/realm`, structured-data/sitemap files named in its `PLAN.md`.
- **Change:** `lib/repos.ts` sole source for repo URL/visibility/licence/version/agent count; renamed repos linked; Agent Substrate private/no-GitHub-URL; `/tools/realm` sourced facts, rig, structured data, sitemap + docs entries; missing fact → partial render (EC-18/REG-17), missing sitemap entry → omitted explicitly (EC-44); owner items 1–5 stay `blocked`.
- **Verify:** `npm run lint`, `npm test`, `npm run build`; full verify order 1–5 + regression re-run (8).
- **Depends on:** Waves 1–4.

### Unit 5B — Phase 52: Mobile Legibility and Fit (SPE-34656)
- **Owns:** `.planning/milestones/v2.2-phases/52-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only card/bubble/chip CSS + mobile layout files named in its `PLAN.md`.
- **Change:** card text WCAG AA (4.5:1 / 3:1 large) at 320–1920px; no bubble/chip overflow, no sideways scroll at 320–1920px or 200% text (EC-08/REG-08); ≥44px targets ≤768px; owner decisions P5/2/3/4/P6 stay `blocked`.
- **Verify:** `npm run audit:mobile`, `npm run test:e2e`, `npm run lint`, `npm test`; full verify order 1–6 + regression re-run (8); audit harness zero defects.
- **Depends on:** Waves 1–4.

### Unit 5C — Phase 53: Auth Foundations and Test Harness (SPE-34657)
- **Owns:** `.planning/milestones/v2.2-phases/53-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only `app/api/auth/event/route.ts`, `lib/auth/core/*`, login split, and `e2e/support/` files named in its `PLAN.md` (disjoint from 5A/5B); `e2e/support/fake-supabase.mjs` edits only inside this unit.
- **Change:** one exhaustive error-code union + Supabase/callback/wallet normalizers; in-app-browser detection (fail-open); validated short-lived secret-free pending state; redacted server logging (malformed JSON → 400 with `authLog` redacted, EC-09/REG-09; oversized body → 413, EC-10/REG-10); hermetic Playwright harness (5 methods, desktop + 390x844, fake Supabase); device/dashboard/provider checks stay `blocked`.
- **Verify:** `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`; full verify order 1–6 + regression re-run (8).
- **Depends on:** Waves 1–4.

**Wave 5 gate:** all three green; STATE/ROADMAP updated only after each unit's local verification (5C before Wave 6 auth work, which depends on its harness).

---

## Wave 6 — Auth methods, integration/docs, final milestone audit and cleanup (phases 54, 55, 56, 57)

**Dependency:** Wave 5 green (esp. 5C's harness). ROADMAP order: 54 → 55 → 56 → 57, then the audit unit.

### Unit 6A — Phase 54: Google and X Sign-in on Mobile (SPE-34658)
- **Owns:** `.planning/milestones/v2.2-phases/54-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only `/auth/start/google`, `/auth/start/x` + callback files named in its `PLAN.md`.
- **Change:** server-started PKCE same-tab links; callback error→code mapping; in-app "Open in your browser" notice; missing `code`/`error` → error→code, no session (EC-11/REG-11); real-phone Gmail/X stays `blocked`.
- **Verify:** `npm run lint`, `npm test`, `npm run test:e2e`; full verify order 1–6 + regression re-run (8).
- **Depends on:** Waves 1–5.

### Unit 6B — Phase 55: Wallet Sign-in on Mobile (SPE-34659)
- **Owns:** `.planning/milestones/v2.2-phases/55-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the wallet registry/picker + `signInWithWeb3` files named in its `PLAN.md` (disjoint from 6A).
- **Change:** curated open-in-wallet registry from canonical origin + excluded-wallet reasons; no injected wallet (320px) → registry + reasons listed, no sign attempt (EC-12/REG-12); message-only signing (Ethereum + Solana); zero wallet code in initial `/login` bundle; Reown project + wallet relay stay `blocked`.
- **Verify:** `npm run lint`, `npm test`, `npm run test:e2e`; full verify order 1–6 + regression re-run (8).
- **Depends on:** Waves 1–5.

### Unit 6C — Phase 56: Text Sign-in Readiness (SPE-34660)
- **Owns:** `.planning/milestones/v2.2-phases/56-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only the phone/OTP UI + sender/allow-list files named in its `PLAN.md` (disjoint from 6A/6B).
- **Change:** mobile ergonomics (16px, OTP autofill, cooldown, expiry, masking); distinct Supabase phone-error messages + explained unconfigured state; empty OTP → no request sent, expired/cooldown/disallowed → distinct message, no number/code logging (EC-11/EC-13, REG-11/13); dated sourced decision record; Turnstile + provider stay `blocked`.
- **Verify:** `npm run lint`, `npm test`, `npm run test:e2e`; full verify order 1–6 + regression re-run (8).
- **Depends on:** Waves 1–5.

### Unit 6D — Phase 57: Auth Integration, Identity and Documentation (SPE-34661)
- **Owns:** `.planning/milestones/v2.2-phases/57-*/CONTEXT.md`, `PLAN.md`, `SUMMARY.md`, plus only login wiring + `AUTH-SETUP.md` + `docs/auth` + `ensureMember` files named in its `PLAN.md` (disjoint from 6A–6C).
- **Change:** login wired/accessible/measured with bundle sizes; `ensureMember` idempotent with labelled member per method (double call → one row, EC-14/REG-14); Convex compatibility documented, auth doctor names-only; `AUTH-SETUP.md` + `docs/auth` match reality; AID-07/device/dashboard gaps listed, stay `human-needed`/`blocked`.
- **Verify:** `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`; full verify order 1–6 + regression re-run (8).
- **Depends on:** Waves 1–5 (and 6A–6C for integration coherence).

### Unit 6E — Final milestone audit and cleanup (SPE-34645 closeout)
- **Owns:** `.planning/milestone-audit.md` (new) and `.planning/queued-failures.md` (created only if sync items fail; see below) — no code files; owns final `.planning/STATE.md` / `.planning/ROADMAP.md` update step (below).
- **Change:** (1) Re-run the **audit gate**: full verify order 1–6 for the whole tree on Node 24.22.3, explicitly matching every cumulative REG row (REG-01..REG-43) and EC row to its last-passing evidence — a row's `Last-passing phase` is filled only from this run or a named earlier unit's run, never by assertion; (2) **local smoke tests** of critical journeys from fresh `.next` (`/`, `/book`, `/news` 200; unknown route 404; touched journeys in loading/empty/error/partial-failure); (3) sweep the tree for stale/contradictory records and remove throwaway scripts; (4) confirm every owner-live/human-needed criterion is still `blocked`/`human-needed` with its resume command, never marked complete; (5) confirm no hosting-restoration claim anywhere.
- **Verify:** audit-gate run (steps 1–8 in full, once more end-to-end) + `npm run audit:mobile` + `npm run audit:visual` for layout; evidence recorded as command + exit code + counts.
- **Depends on:** Units 6A–6D and all Waves 1–5.

**Wave 6 gate (milestone gate):** 6A–6D green + 6E audit green. Only after this gate does the milestone close.

---

## Per-phase record steps (every unit)

For each phase in ROADMAP order (34, 38, 39, 40, 41, 42, 44, 45, 47, 51, 52, 53, 54, 55, 56, 57):

1. **CONTEXT.md** (`discuss`): gather phase context — ROADMAP Success Criteria verbatim, n2 Issue row, n5 EC rows for the phase, owned-file list, mocked-only boundary, assumption-with-defaults from n4. Record any grey-area that would change an API/schema/user-visible behavior as a hard pause (none expected per n4 §9).
2. **PLAN.md** (`plan`): per-item plan — change, owned files, failing-edge test(s) first, graceful-state target (loading/empty/error/partial per n3 §3), evidence commands. Minimal-refactor exception (if any) must name the dominant pattern that failed, the criterion it cannot meet, and the smallest seam — per n3 §5. Repo-wide rewrites are never authorised.
3. **SUMMARY.md** (`execute`): what changed, per-criterion result (command + exit + counts, verification-matrix format), deferred/blocked items with resume command, no hosting claim.
4. **STATE.md + ROADMAP.md update (only after local verification):** update STATE Current Position / Deferred Verification and ROADMAP checkboxes from the SUMMARY evidence only. A `human_needed` row is reported as deferred with its resume command, never as passed. Never edit these two files before the unit's verify-order gate is green.
5. **Linear + Notion traceability sync (existing mechanisms only, no new integration):**
   - **Linear:** parent SPE-34645 + children SPE-34646..SPE-34661; graph `ut-e827e3fee4-1ff0d672` SPE-35592 (root) → SPE-35593, SPE-35594, SPE-35595, SPE-35596, SPE-35597 (this plan). Writes via the existing Linear MCP tooling (`save_issue` connector `cb-957c05c70ed8` already in use for this graph).
   - **Notion:** Agent Task Graph collection `be3418f0-d2d8-411b-8677-fa8a95ee63be` (existing mechanism; n1 task `41fbc1a0c7ae816e8e15c1f07acc3401` is distinct and is not reused as the collection).
   - **Idempotency key (n5 §5.2):** `idempotency-key = <issue> + "|" + <sub-issue> + "|" + <target-status> + "|" + <phase>` (example `SPE-34645|SPE-34649|blocked|40`). Look up the key before writing; same key at same target status → skip the write. Never a random/timestamped key.
   - **Status-change rule (n5 §5.4, binding):** a Linear/Notion status changes only after the phase's §4 gate has passed locally and its evidence is recorded. Unverified/`blocked`/human-needed items sync only as their true status (`blocked`/`human-needed`) with the resume command named. No status change claims hosting restoration.
   - **Retry/backoff (n5 §5.3):** retry only failed sync items, exponential base 5s doubling, cap 5 min, max 5 attempts per item per session; respect `retryable` (`lib/auth/core/messages.ts`) where typed.
   - **Queued-failure record (n5 §5.4):** each un-synced item is appended to `.planning/queued-failures.md` (owned by Unit 6E / the sync step) with `idempotency-key`, issue, sub-issue, target status, phase, last error name only (PII-safe per `lib/auth/core/log.ts` `redact()`), attempt count, next retry time. Items are retried from the record, never re-derived.

## Dependency map (later waves depend on earlier ones)

```
Wave 1 (1A, 1B, 1C) ──> Wave 2 (2A:34, 2B:38) ──> Wave 3 (3A:39, 3B:40, 3C:41, 3D:42)
  ──> Wave 4 (4A:44, 4B:45, 4C:47) ──> Wave 5 (5A:51, 5B:52, 5C:53)
  ──> Wave 6 (6A:54, 6B:55, 6C:56, 6D:57, 6E audit+cleanup)
```

- Within a wave, units are parallel-safe (file-disjoint owned files above); across waves, strictly ordered.
- Wave 6's 6A–6D depend on 5C (hermetic harness) and 6D on 6A–6C; 6E depends on everything.
- **Red gate blocks the next wave:** any failing build/test/lint/typecheck/smoke in a unit blocks its dependents; it is never averaged away (n3 §6).

## Completeness statement

This plan assigns every ROADMAP closeout phase in ROADMAP order to exactly one unit (34/38 → Wave 2; 39/40/41/42 → Wave 3; 44/45/47 → Wave 4; 51/52/53 → Wave 5; 54/55/56/57 → Wave 6) and every n2 child SPE-34646..SPE-34661 plus every graph node SPE-35592..SPE-35597 to its wave/unit above. It invents no Linear/Notion IDs, routes, or workspace IDs. Owner-live and human-needed criteria remain open and blocked; no hosting restoration is claimed; this file itself is a plan (gates skipped per assignment) and claims no pass beyond the n1 baseline already in `.planning/verification-matrix.md`.
