---
phase: aimee-57-auth-integration-identity-docs
slug: auth-integration-identity-docs
status: gaps_found
nyquist_compliant: false
wave_0_complete: true
created: "2026-11-26"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate57 Nyquist refresh
refresh_correlation: validate57-2026-11-26
---

# Phase 57 — Nyquist validation (fresh over the current tree)

Fresh VALIDATION.md reconstructed over the **current tree** at HEAD
`c476797` from `.planning/milestones/v2.2-REQUIREMENTS.md` AID-01..AID-07
(lines 199–207), `aimee-57-01-PLAN.md`, `aimee-57-02-PLAN.md`,
`aimee-57-01-SUMMARY.md`, `aimee-57-02-SUMMARY.md`,
`aimee-57-VERIFICATION.md` (`human_needed` at `bb70a9a`, 11/12 truths),
`aimee-57-REVIEW.md` and `aimee-57-SECURITY.md`. There was no prior
`aimee-57-VALIDATION.md` in this phase dir before this file; the prior
`aimee-57-VERIFICATION.md` report is stale at HEAD (see below). Nothing
outside this file was created or modified.

`gsd-tools query verification.status` for this dir reports **stale**
with moved files `.env.example`, `aimee-57-02-SUMMARY.md`, `README.md`,
`components/auth/SignIn.tsx`, `components/auth/wallet/WalletPicker.tsx`
plus `docs/auth/README.md`, `lib/auth/core/use-auth-flow.ts`,
`lib/content.ts`, `lib/repos.ts` among others. The recent fix commits
`b94595a` (focus clamp + busy release in `use-auth-flow`), `3cd9959`
(callback guard), `75764c4` (wallet fixes), `c476797` (test-only lens)
landed in adjacent files and supersede the shared staleness baseline
for their surfaces but do not change this phase's scope. This refresh
does not re-bind the verification digest; it re-derives the Nyquist map
from the current sources and targeted runs at HEAD.

Verdict: **PARTIAL (`nyquist_compliant: false`, `status: gaps_found`)**.
Every AID requirement has an automated behavioural core that was
re-run green at HEAD (lib/members idempotency, screen/doctor/docs
guards, sign-out and member routes, tsc exit 0), but four standing
items are recorded below and **not** waived: (GAP-T11) the full-suite
gate is open — the full run at `e18d0aa` has two failures including a
phase-48 test, so the keyless-build + full vitest + full Playwright
legs were not re-executed here; (GAP-G5) the library-marker `--forbid`
list decision stays with the owner; (GAP-FLAKE) the
`e2e/auth-phone.spec.ts:109` flake decision stays with the owner;
(GAP-SIGN) the AID-07 owner sign-off stays open. Device/dashboard
legs (owner checklist matrix, real wallet apps, live OAuth round
trips, backfill, live doctor run) remain manual per VERIFICATION
`human_verification` and are not claimed as passing. A `true` claim
would fabricate coverage for legs this refresh did not observe.

Scope note: COVERAGE/FIX-02/FIX-03 are phase 34 identities and are
deliberately not pulled into this phase.

## Gate evidence (this auditor, at HEAD c476797)

- `npx vitest run lib/members.test.ts lib/members-identity.test.ts
  lib/auth/screen.test.ts lib/auth/doctor.test.ts lib/auth/docs.test.ts
  app/auth/signout/route.test.ts app/auth/member/route.test.ts
  lib/auth/core/record-member.test.ts lib/auth/core/use-auth-flow.test.ts
  components/auth/SignIn.dom.test.tsx lib/env-example.test.ts` →
  **11 files, 106 tests, all passed** (2.53 s test time, 3.98 s wall).
- `npx tsc --noEmit` → **exit 0, no diagnostics**.
- `npx playwright test e2e/auth-sweep.spec.ts e2e/auth-extensions.spec.ts
  e2e/login.spec.ts e2e/auth-phone.spec.ts --list` → **117 tests
  enumerated in 4 files**. Enumerated only; **not executed** —
  execution needs a keyless/`build:e2e` build + server and is the wave
  gate's (also GAP-T11).
- Read-only source greps at HEAD: `rg -n "getUserIdentity" convex/`
  exit 1 (no match — Convex still reads no identity); `rg -n
  "lib/auth-methods"` over app/components/lib/scripts/e2e/docs/
  AUTH-SETUP.md/README.md exit 1 (deleted module not cited).
- `node scripts/auth-doctor.mjs --help` → exit 0, usage documents
  names-only output and read-only behaviour. Live read-only run not
  performed here (owner leg, GAP below).
- `git diff --stat bb70a9a..HEAD` over phase-57 owned paths shows
  only adjacent review-fix changes (SignIn, WalletPicker,
  use-auth-flow, wallet registry/detect/relay, owner-checklist) —
  no member-write, doctor or doc-guard logic changed, so the
  `bb70a9a` code evidence carries to this HEAD for AID-02..05.
- Not run: full `npx vitest run`, `npm run lint`, keyless
  `npm run build`, e2e execution — left to the orchestrator's wave
  gates. The full run at `e18d0aa` (two failures incl. phase-48) is
  carried as GAP-T11, not asserted as HEAD proof either way.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (`lib/**/*.test.ts`, `app/**/*.test.ts`, `components/**/*.test.tsx`); @playwright/test on bundled Chromium (`testDir: "e2e"`) |
| **Config file** | `vitest.config.mts`, `playwright.config.ts` |
| **Quick run command** | `npx vitest run lib/members.test.ts lib/members-identity.test.ts lib/auth/screen.test.ts lib/auth/doctor.test.ts lib/auth/docs.test.ts app/auth/signout/route.test.ts app/auth/member/route.test.ts lib/auth/core/record-member.test.ts lib/auth/core/use-auth-flow.test.ts components/auth/SignIn.dom.test.tsx lib/env-example.test.ts` |
| **Full suite command** | `npx vitest run` && `npm run test:e2e` (orchestrator wave gates; e2e enumerated 117, not executed, in this refresh) |
| **Estimated runtime** | Targeted vitest 11 files / 106 tests about 2.5 s at HEAD |
| **Live / provider harness** | None in the repo. Real-phone, hosted-project and dashboard legs have no runnable test file (manual gaps below) |

## Requirement Verification Map

| Req | Behaviour at HEAD | Automated test (re-run green unless noted) | Status |
|-----|-------------------|---------------------------------------------|--------|
| AID-01 | One coherent login surface: key order Google, X, Email, Phone, Wallet (`SignIn.tsx:20`); one `role="status"` live region in the sign-in tree (`AuthStatus.tsx:102`); failure focus, stuck hand-off guard, `?wallet=1` opening the wallet panel, safe-area / 44 px / 16 px / reduced-motion rules in `components/auth/auth.css`; bundle measured before/after in `docs/auth/bundle-size.md` (re-measured at `ea6cda0`: 13 scripts, 232,534 B gzip, within 280,600 B, `forbidden: []` with the narrowed library-marker list — G5 below). | `lib/auth/screen.test.ts` + `components/auth/SignIn.dom.test.tsx` (in 106-test run); `e2e/auth-sweep.spec.ts` + `e2e/login.spec.ts` enumerated in 117-test list, not executed here | ✅ core green; device leg manual (GAP-T11/GAP-SIGN) |
| AID-02 | `ensureMember` (`lib/members.ts:63-86`): select fast path then `upsert(..., { onConflict: "id", ignoreDuplicates: true }).select("id")` (`INSERT … ON CONFLICT DO NOTHING`); welcome mail only from the creating call; never throws; logs via `authLog` without the user id. `identityLabel` (`lib/members.ts:45-59`): email → phone → X handle → wallet (chain + 6…4, never a `web3:…` slice) → `Member`. | `lib/members.test.ts` (sequential double call, five-way concurrent race → one row/one winner/one mail, email-less member, throwing client / rejecting mailer) + `lib/members-identity.test.ts` (labels per method) + `lib/auth/core/record-member.test.ts` + `app/auth/member/route.test.ts` — all in 106-test run | ✅ green (hosted-Postgres race + live keepalive stay manual per VERIFICATION `behavior_unverified_items`) |
| AID-03 | `docs/auth/convex.md` records no Convex function reads an identity today, no `convex/auth.config.ts`, exact custom-JWT config for later (ES256, issuer/JWKS, `applicationID: "authenticated"`), shared-project + build-deploys-Config risk. No Convex file changed. | Read-only greps at HEAD: `getUserIdentity` exit 1; `tsc -p convex/tsconfig.json` exit 0 at `bb70a9a` (carried; convex untouched since per diff) | ✅ green (no automated Convex unit test exists; verified by grep + empty diff) |
| AID-04 | `scripts/auth-doctor.mjs` over `lib/auth/doctor.ts`: pure checks over injected fetch/env; closed `DoctorReason` union; `PASS|WARN|FAIL <id> <reason>` lines, names only, exit 0/1/2; read-only allow-list (GET + POST to the two hook paths and the single Web3 probe). | `lib/auth/doctor.test.ts` (29 tests incl. "sends only GET, plus POST to the two hook paths and the single Web3 probe" and "never puts an environment value or response text into a rendered line") in 106-test run; `--help` exit 0 | ✅ core green; live run manual (owner) |
| AID-05 | `AUTH-SETUP.md` rewritten to live reality (phone-toggle order, CAPTCHA off, per-environment table, doctor command); `docs/auth/{README,architecture,mobile-troubleshooting,convex,owner-checklist,bundle-size}.md` + lane docs; `.env.example` lists every auth var (incl. `AUTH_SMS_SENDER`, `NEXT_PUBLIC_REOWN_PROJECT_ID`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`); owner checklist names each dashboard step incl. item 17 backfill. | `lib/auth/docs.test.ts` (links resolve, env names declared, no secret-shaped strings) + `lib/env-example.test.ts` in 106-test run | ✅ green; dashboard execution manual (owner) |
| AID-06 | Cross-method matrix `e2e/auth-sweep.spec.ts` (all five methods, desktop + 390×844 + 320×640, identity block one-profile-per-user) + desktop extension regression `e2e/auth-extensions.spec.ts` (zero/one/several providers, signature-only, keyboard/focus) + existing suites. | Enumerated in 117-test `--list` (sweep + extensions + login + phone), not executed here; historical evidence: sweep + login 82/82 at `ea6cda0`, full run 450/458 at `54d1d8c` with 8 fixed and re-run green (carried from VERIFICATION, not re-observed at HEAD c476797) | ⚠️ present, enumerated, not executed at HEAD (GAP-T11 — browser gate) |
| AID-07 | Gate half: tsc + targeted vitest green at HEAD (this refresh); lint/build/full-suite legs not re-run here and the full run at `e18d0aa` has two failures incl. a phase-48 test, so no gate pass is claimed. Every owner/phone/dashboard/credential item stays an explicit gap. | Targeted: 106/106 vitest + tsc exit 0 at HEAD. Full gate: GAP-T11 | ❌ open (GAP-T11 + GAP-SIGN) |

## Per-Plan Verification Map

| Task ID | Plan | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|-------------|-----------|-------------------|-------------|--------|
| 57-01-1 | 01 | AID-02 | unit | `npx vitest run lib/members.test.ts lib/members-identity.test.ts` | ✅ | ✅ green (in 106-file run) |
| 57-01-2 | 01 | AID-01 (sign-out) | unit | `npx vitest run app/auth/signout/route.test.ts` | ✅ | ✅ green (in 106-file run) |
| 57-01-3 | 01 | AID-01 (live region/CSS) | unit | `npx vitest run lib/auth/screen.test.ts` | ✅ | ✅ green (in 106-file run) |
| 57-01-4 | 01 | AID-01 (wiring) | unit-typecheck | `npx tsc --noEmit` + `components/auth/SignIn.dom.test.tsx` | ✅ | ✅ green (tsc exit 0; dom test in 106-file run) |
| 57-01-5 | 01 | AID-01 (bundle) | script (measured history) | `docs/auth/bundle-size.md` recipe | ✅ | ⚠️ historical (ea6cda0 figure carried; not re-measured at HEAD; G5 decision open) |
| 57-01-6 | 01 | AID-06 (matrix) | e2e | `npm run test:e2e -- e2e/auth-sweep.spec.ts` | ✅ | ⚠️ enumerated in 117, not executed at HEAD (GAP-T11) |
| 57-02-1 | 02 | AID-04 | unit | `npx vitest run lib/auth/doctor.test.ts` | ✅ | ✅ green (in 106-file run) |
| 57-02-2 | 02 | AID-05 (env/docs guard) | unit | `npx vitest run lib/auth/docs.test.ts lib/env-example.test.ts` | ✅ | ✅ green (in 106-file run) |
| 57-02-3 | 02 | AID-05 (AUTH-SETUP) | docs-guard | `lib/auth/docs.test.ts` (link resolution) | ✅ | ✅ green (in 106-file run) |
| 57-02-4 | 02 | AID-03 (convex doc) | grep/diff | `rg getUserIdentity convex` (exit 1); `git diff --stat … -- convex` (empty) | ✅ | ✅ green |
| 57-02-5 | 02 | AID-05 (README) | docs-guard | `lib/auth/docs.test.ts` | ✅ | ✅ green (in 106-file run) |
| 57-02-6 | 02 | AID-06 (extensions) | e2e | `npm run test:e2e -- e2e/auth-extensions.spec.ts` | ✅ | ⚠️ enumerated in 117, not executed at HEAD (GAP-T11) |
| 57-02-7 | 02 | AID-07 (gates) | full gate | `npm test`, keyless build, full Playwright | n/a | ❌ open (GAP-T11: full run at e18d0aa has two failures incl. phase-48 test) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky / gap*

Row accounting (13 rows): 8 re-run green at HEAD (vitest + tsc + greps),
2 present-but-not-executed (browser gates), 1 historical measurement,
2 open gates/decisions (GAP-T11, GAP-SIGN). No failing targeted test,
no missing artifact, and no broken key link was found on the current
tree. Key links re-verified: (1) `lib/members.ts` insert-on-conflict
semantics pinned by `lib/members.test.ts` fake-client assertion on
`{ onConflict: "id", ignoreDuplicates: true }`; (2) `SignIn.tsx` is
the composition root consuming `useAuthFlow` and `AuthFailure` from
`lib/auth/core`; (3) `actor` callers of `ensureMember` (account page,
callback, confirm) compile unchanged (tsc exit 0); (4) doctor
`assertAllowed` host/POST allow-list pinned by `doctor.test.ts`;
(5) `docs.test.ts` env-name guard covers `lib/auth`, `app/auth`,
`app/api/auth`, `components/auth`, `lib/sms.ts`, `lib/supabase`.

## Manual-Only Verifications

| Behaviour | Requirement | Why Manual | Test Instructions |
|-----------|-------------|------------|-------------------|
| Real-device sign-in matrix (owner's old phone, recent iPhone, recent Android; Google, X, Email, Text, 8 wallet rows; notch landscape, 200% text, VoiceOver/TalkBack, X with/without app, Gmail in-app tab) | AID-01, AID-06 | Real devices/OS/AT are outside the fake Supabase | Owner/device check per `docs/auth/owner-checklist.md` device matrix (all rows blank at HEAD). Expected: each method completes; single live region announced once |
| Real wallet app sign + deep-link return; "Other wallets" | AID-01, AID-06 | Requires a real wallet app and human signature approval | Sign in with a real wallet on iOS and Android. Expected: signature completes, visitor signed in, deep-link return works |
| Live OAuth + magic-link + wallet + text round trips landing on `/account`; then `site_profiles` row count | AID-02, AID-06 | Live provider/dashboard state; not run by this verifier | Sign in once per method on the live site; expected one row per user per method |
| Dashboard steps + live read-only `node --env-file=.env.local scripts/auth-doctor.mjs` | AID-04, AID-05 | Owner dashboard/credential steps | Complete `docs/auth/owner-checklist.md` items; expected doctor PASS/WARN lines matching recorded decisions |
| Member backfill (dry run, then `--apply`) | AID-05 | Owner runs with the service-role key against production | Dry run first (lists missing rows), then `--apply`; expected second dry run reports nothing to backfill |
| `POST /auth/member` keepalive survives real navigation on a deployed site (T12, VERIFICATION behavior item 3) | AID-02 | Unit tests mock fetch; no test asserts network survival | Sign in by text code and by one injected wallet on a deployed preview with network log open; expected POST sent before navigation, 204, one profile row |

## Standing items (external/manual — not waived)

| # | Item | Status at HEAD c476797 | Where written down |
|---|------|------------------------|--------------------|
| GAP-T11 | Full-gate (tsc, lint, vitest, keyless build, CI-parity) — the full run at `e18d0aa` has two failures including a phase-48 test, so this refresh claims no full-gate pass | **Open** — targeted legs green here (106/106, tsc exit 0); full run, lint and keyless build left to the orchestrator's wave gates | This file; `aimee-57-VERIFICATION.md` T11 (human_needed at bb70a9a) |
| GAP-G5 | T5 `--forbid` library-marker list decision: bare `walletconnect` matches the app identifier `walletConnectionFailure` in a first-load chunk; the narrowed library-marker list is in use by default | **Open** — owner to accept the narrowed list, rename the identifier, or require the bare word | `docs/auth/bundle-size.md`; VERIFICATION `owner_decisions` (T5 forbid word list) |
| GAP-FLAKE | T11 flake decision at `e2e/auth-phone.spec.ts:109` (scrollIntoViewIfNeeded + `tap({ force: true })`): the 2026-11-01 acceptance was against an older HEAD and does not carry forward; every auth-phone test passed in the 2026-11-18 full run at `54d1d8c`, which is evidence, not an acceptance | **Open** — owner must restate the decision against the current HEAD or decide the test needs a fix | VERIFICATION `owner_decisions` + `human_verification` (flake item) |
| GAP-SIGN | AID-07 / ROADMAP Phase 57 sign-off by the owner | **Open** — not signed by this record | VERIFICATION `owner_decisions` (AID-07 sign-off) |

## Warnings

- **W-1 (verification staleness):** `verification.status` is `stale`
  (9 moved files incl. `SignIn.tsx`, `WalletPicker.tsx`,
  `use-auth-flow.ts`, `.env.example`). The `bb70a9a` `human_needed`
  verdict does not bind HEAD `c476797`. Restoring a fresh digest
  requires the verifier re-run (`/gsd-execute-phase`), not this
  Nyquist refresh. This file re-reads the HEAD sources rather than
  trusting the old digest.
- **W-2 (T11 scope honesty):** the 106-test run covers the 11
  phase-57 unit test files only. Lane tests under
  `lib/auth/{oauth,sms,wallet}/` beyond `use-auth-flow` /
  `record-member`, and full-suite/lint/build/e2e execution were not
  re-run (orchestrator wave gates own them). Every green above means
  "re-run at HEAD in the 106-file vitest, tsc, or read-only grep
  unless noted".
- **W-3 (AID-06 browser gate):** `e2e/auth-sweep.spec.ts`,
  `e2e/auth-extensions.spec.ts`, `e2e/login.spec.ts`,
  `e2e/auth-phone.spec.ts` (117 tests enumerated) were not executed
  at HEAD in this refresh — execution needs a built server + fake
  Supabase and is a multi-minute browser gate. Historical pass
  evidence at `ea6cda0`/`54d1d8c` is carried from VERIFICATION and
  labelled as such, not asserted as HEAD proof.
- **W-4 (bundle figure age):** the last `/login` first-load measure
  is at `ea6cda0` (232,534 B gzip) per `docs/auth/bundle-size.md`;
  framework bumps after it (Next 16.4.6, dependency upgrades) are
  unmeasured and no new figure is claimed here. The G5 forbid-list
  decision remains the gating item for the AID-01 measurement leg.
- **W-5 (adjacent review fixes):** commits `b94595a`, `3cd9959`,
  `75764c4`, `c476797` touched `use-auth-flow`, callback, wallet
  picker/detect/registry and added `use-auth-flow.test.ts` +
  `SignIn.dom.test.tsx` (both included in the green 106-test run).
  They do not change any AID behaviour read here — member-write,
  doctor and docs-guard sources are byte-identical to `bb70a9a`
  except the noted adjacent files — but a byte-level change to those
  fix files re-opens the AID-01 focus/busy legs until the wave
  gates re-run.

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none outstanding)
- [x] No watch-mode flags
- [x] Feedback latency < 10s for vitest (2.5 s test time for 11 files)
- [ ] `nyquist_compliant: true` — **not set**: the automated cores are
  real (106/106 re-run at HEAD, tsc exit 0, e2e enumerated 117), but
  GAP-T11 (full gate, incl. the `e18d0aa` two-failure run), GAP-G5
  (forbid-list decision), GAP-FLAKE (`auth-phone.spec.ts:109`
  decision) and GAP-SIGN (AID-07 owner sign-off) were not closed
  here, and `verification.status` is `stale`.

**Approval:** gaps_found 2026-11-26 (fresh over HEAD `c476797`;
targeted vitest 11 files / 106 tests passed; tsc exit 0; e2e
enumerated 117, not executed; GAP-T11/GAP-G5/GAP-FLAKE/GAP-SIGN
carried as open standing items; manual device/dashboard/backfill/
doctor legs carried from `aimee-57-VERIFICATION.md` `human_needed`).
No prior VALIDATION.md sign-off to supersede;
`aimee-57-VERIFICATION.md` (`human_needed` at `bb70a9a`, 11/12
truths, T12 behaviour-unverified) is untouched by this refresh.

## Validation Audit 2026-11-26

| Metric | Count |
|--------|-------|
| Requirements re-derived (AID-01..AID-07) | 7 |
| Automated core re-run green at HEAD | 5 (AID-01 core, AID-02, AID-03, AID-04, AID-05) |
| Partial (code core green, browser/full-gate leg open) | 1 (AID-06: GAP-T11 browser gate) |
| Open gates/decisions | 2 (GAP-T11 full gate, GAP-SIGN owner sign-off) plus GAP-G5 (forbid list), GAP-FLAKE (auth-phone :109) |
| Escalated as implementation bugs | 0 |
| Implementation files modified | 0 (this file only) |
