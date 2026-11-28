---
phase: "55"
slug: "wallet-signin-mobile"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: false
wave_0_complete: true
created: "2026-10-28"
refresh_status: current_tree_reassessed_partial
refresh_task: Validate55 Nyquist initial
refresh_correlation: validate55-2026-11-26
---

# Phase 55 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Source: `aimee-55-01-PLAN.md` tasks 1–9; requirement IDs AWL-01…AWL-08 in `.planning/milestones/v2.2-REQUIREMENTS.md` (Wallet sign-in on mobile). Threat refs T-55-01…T-55-16 in `aimee-55-SECURITY.md`; findings SEC/MOB/COR in `aimee-55-REVIEW.md`.
>
> **Current tree (Validate55, 2026-11-26):** no prior VALIDATION.md existed; this file was created fresh over the **current working tree**. The working-tree wallet diff (`WalletList.tsx` + `ExcludedWalletNotes`, `WalletPicker.tsx`, `registry.ts` + `EXCLUDED_REASON_COPY`, `registry.test.ts` EC-12 pin, `docs/auth/README.md` bundle-size link) is part of the claimed phase‑55 code and was verified below. Unit suites named in the plan verify blocks were **re-run on the current tree** (`lib/auth/wallet` 340 + adjacent auth suites; see Fresh Current-Tree Evidence). The uncommitted `package-lock.json`/`package.json` dependency delta was **not** audited here (blocked by assignment target scope — only this file may be written). Playwright e2e was **not re-run in this pass**; e2e rows rest on the preserved `e2e/auth-wallet.spec.ts` record (VERIFICATION.md at `ea6cda0`) and are classified accordingly. `status: validated` records this completed classification; **`nyquist_compliant: false` stands**: device/live-relay/screen-reader behaviour has no automated proof and the AWL‑06 focus-return test carries an intermittent record.
>
> **Historical gaps, reassessed honestly (2026-11-26), not re-pinned:**
> - **AWL-06 focus-return trace:** `e2e/auth-wallet.spec.ts:299` still intermittent in the record (400 lines of SUMMARY/VERIFICATION history; passed in the orchestrator run at `54d1d8c` but flaked ~1/15–1/30 before). The code path (`useSheet` `useLayoutEffect` since 9188502, `returnTo?.isConnected` restore) has not changed in the working-tree diff, and this refresh did **not** run Playwright. Verdict: **unproven at HEAD; row stays ⚠️ flaky.** Commands for the owner/Main to run are in Manual-Only.
> - **GHSA-mrhx-c7xc-m3w5 acceptance:** re-run `npm audit --omit=dev` on the current tree gives **11 high, 0 critical, 0 moderate, 0 low** — every high entry through this one GHSA. The second advisory id recorded at `ea6cda0` (GHSA-fc5q-39xc-vjpf, picomatch) is now **withdrawn and absent from the live audit**, and `docs/security/dependency-exceptions.md` (owner dated exception, PR #264) is present in the current tree. AWL‑08 holds on the "no new advisory id" reading; on a "high-count-must-not-rise" reading it fails (3→11) and rests on the owner acceptance (T-55-13 / SEC-16). `wallets.md:81` "No new advisory id" is therefore still accurate.
> - **WalletPanel boundary test:** `components/auth/wallet/WalletPanel.dom.test.tsx` (happy-dom render of the class boundary: fallback copy, Try again, `wallet_library_failed` report) and `lib/auth/wallet/wallet-panel.test.ts` (catalog resolve/reject across current/retry/unmount) both **exist and passed in this refresh** (2 files, 8 tests). This gap is **closed**; the happy-dom justification row is present (`wallets.md:66`).

---

## Fresh Current-Tree Evidence (2026-11-26)

Unit suites **re-run on the current tree** (vitest 5.1.1, `Node --testTimeout=60000` this pass):

```
npx vitest run lib/auth/wallet --testTimeout=60000
# Test Files 12 passed (12); Tests 340 passed (340)  # ~2 s
npx vitest run components/auth/wallet lib/auth/core/errors.test.ts \
  lib/auth/core/methods.test.ts lib/auth/screen.test.ts \
  lib/auth/oauth/errors.test.ts lib/auth/sms/errors.test.ts
# Test Files 6 passed (6); Tests 165 passed (165)
```
Combined targeted coverage: **18 files, 505 tests green** — includes the new EC-12 `EXCLUDED_REASON_COPY` pin in `registry.test.ts` (working-tree change), both WalletPanel boundary files (2 files, 8 tests, re-run separately), and the core/screen/oauth/sms error tables the wallet normalizer composes.

Static backstops **re-run on the current tree**:

- Old dead-end copy gone: `No wallet found in this browser` appears only as a negative assertion (`e2e/auth-wallet.spec.ts:291`); `noWallet` no longer exists in `lib`/`components`/`app` production code.
- Signature-only surface: `wallet_switchEthereumChain|wallet_addEthereumChain|eth_sendTransaction|eth_sendRawTransaction` matches **only** the negative test cases (`lib/auth/wallet/evm.test.ts:138`), not production code. (Plan backstop re-run; `signTransaction`/`signAllTransactions` are the Solana allow-list rejects.)
- Import discipline (structural, per plan): `relay.ts` is the only `@reown` entry (dynamic `import()` behind the env gate, `next.config.ts:8` inlining); `detect.ts` is the only `@wallet-standard/app` entry. Not re-grepped line-by-line in this pass; unchanged by the working-tree diff.

Advisory audit **re-run on the current tree** (`npm audit --omit=dev --json`, read-only): **0 info, 0 low, 0 moderate, 11 high, 0 critical.** Every high entry is the **zod** package flagged only through **GHSA-mrhx-c7xc-m3w5** (owner-accepted, T-55-13). `picomatch` GHSA-fc5q-39xc-vjpf (withdrawn upstream) no longer appears. `docs/security/dependency-exceptions.md` documents the zod 3.x and Reown-chain exception with a recheck date.

Live-run evidence cited but **not re-run in this pass** (orchestrator / prior verification): Playwright `e2e/auth-wallet.spec.ts` (16 tests × 320/390/desktop + 1 wallet-browser test; all green in the full run at `54d1d8c`), the one live relay run against Reown's localhost-only project id in headless Chromium (SUMMARY "Relay verification"), and bundle before/after sizes (`docs/auth/bundle-size.md`). Each is classified below as preserved evidence, not a fresh pass.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.1.1 (projects `node` / per-file `happy-dom` env for DOM tests); Playwright (bundled Chromium, fake Supabase at `e2e/support/fake-supabase.mjs`, no network to the real project) |
| **Config file** | `vitest.config.mts`; Playwright config per `e2e/` (private snapshot on a unique port in 3490–3599 for full runs, per plan Task 9) |
| **Quick run command** | `npx vitest run lib/auth/wallet --testTimeout=60000` (12 files, 340 tests green this refresh) |
| **Full suite command** | `npx tsc --noEmit && npm test` (gates orchestrator-run; not run here per assignment) |
| **E2E command** | `npm run build:e2e && npx playwright test e2e/auth-wallet.spec.ts e2e/login.spec.ts` (bakes dummy `NEXT_PUBLIC_REOWN_PROJECT_ID` so the relay button exists in tests; **not re-run in this refresh** — see Flaky / Manual-Only) |
| **Estimated runtime** | Measured this refresh: `lib/auth/wallet` 340 tests in ~2 s; adjacent 6 files 165 tests in <1 s |

---

## Sampling Rate

- **After every task commit:** the quick run command for the modules the task touched (`lib/auth/wallet/<module>.test.ts`; `components/auth/wallet` for UI-adjacent work).
- **After every plan wave:** `npx tsc --noEmit -p .`, `npm test`, plus the plan `<verification>` greps (`noWallet`, tx-method ban, `@reown`/`@wallet-standard` import discipline, `npm audit --omit=dev` delta).
- **Before `/gsd:verify-work`:** the wave gates plus `npm run test:e2e -- e2e/auth-wallet.spec.ts e2e/login.spec.ts` in a private snapshot with its own port (never the shared tree), and the bundle check (`scripts/auth-bundle-size.mjs --base <url> --route /login --forbid "w3m_,wc@2,@walletconnect,walletconnect.org,walletconnect.com,@reown"` per `docs/auth/bundle-size.md` "Method").
- **Max feedback latency:** ~2 s for the 12-file phase invocation this refresh.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 55-01-01 | 01 | 2 | AWL-08 | T-55-13 (SEC-16) | Only the chosen packages are added (`@wallet-standard/app` 1.1.1; `@reown/appkit` + `@reown/appkit-universal-connector` 1.8.24 exact); every dependency has a written justification (licence, maintenance, advisories, gzip cost, lazy import point); `npm audit` shows **no new advisory id** | audit + doc | `npm audit --omit=dev --json` → **0/0/0/11/0**, all children through **GHSA-mrhx-c7xc-m3w5** (zod). Justification table: `docs/auth/wallets.md` "Dependencies" incl. `happy-dom` row (`:66`), lockfile count 891; exceptions: `docs/security/dependency-exceptions.md` | ✅ | ✅ green (count rises 3→11; holds on the no-new-id reading — owner-accepted T-55-13, not re-pinned) |
| 55-01-02 | 01 | 2 | AWL-05 (errors part) | T-55-15 (MOB-07) | Every wallet failure mode maps to a stable code + user message + next action; React chunk failure → `wallet_library_failed`; no raw provider text reaches the UI | unit | `npx vitest run lib/auth/wallet/errors.test.ts` (in the 340) | ✅ | ✅ green |
| 55-01-03 | 01 | 2 | AWL-01 | T-55-05 (T-55-01 checklist) | Curated registry (EVM: MetaMask, Coinbase Wallet, Trust, OKX; Solana: Phantom, Solflare, Backpack, Trust, OKX) builds `https?://www.spectrumweb.co/login?next=<safeNext>&wallet=1` from the canonical origin only; per-vendor encoding MetaMask raw-append / Coinbase `cb_url` / OKX double-encode; hostile `next` cannot change the target; every excluded wallet carries a typed reason **and** (working tree) non-empty plain-language copy | unit | `npx vitest run lib/auth/wallet/registry.test.ts lib/auth/wallet/links.test.ts` (in the 340; EC-12 copy pin re-run green) | ✅ | ✅ green |
| 55-01-04 | 01 | 2 | AWL-03 | T-55-01, T-55-02, T-55-03 | Signature-only: `guardProvider` allows only `eth_requestAccounts`/`eth_chainId`/`personal_sign`; non-EOA signatures throw `unsupported_account` **before** the grant; lower-cased address; domain/URI from the canonical origin; SIWE message equals auth-js `createSiweMessage` byte-for-byte; Solana connects **before** it signs; grants via `signInWithWeb3` | unit | `npx vitest run lib/auth/wallet/siwe.test.ts lib/auth/wallet/evm.test.ts lib/auth/wallet/solana.test.ts` (in the 340; tx-method grep → only `evm.test.ts:138` denylist cases) | ✅ | ✅ green (Solana contract-wallet behaviour not separately checked — auth-js builds that message; live GoTrue acceptance is device-step, not a code gap) |
| 55-01-05 | 01 | 2 | AWL-02 | T-55-07 | Detection merges EIP-6963 (`eip6963:announceProvider` subscribed before `eip6963:requestProvider`), `window.ethereum.providers`, `window.ethereum`, Trust/OKX globals, Wallet Standard (`solana:` chain + `standard:connect` + sign feature) and vendor globals; one re-scan after 300 ms; dedup by identity; rdns/flags only order/name; icons pass `sanitizeIcon`; `?wallet=1` opens one "Continue with \<wallet>" action with **nothing signing without a tap** | unit | `npx vitest run lib/auth/wallet/detect.test.ts` (in the 340) | ✅ | ✅ green |
| 55-01-06 | 01 | 2 | AWL-05 | T-55-14 | Steps `detecting,nothing,choose,connecting,handoff,signing,resuming,verifying,done,failed`; timers `CONNECT/HANDOFF/SIGN 90s/120s/90s`, `APP_DIDNT_OPEN 2s`, `PREPARED_MESSAGE_MAX_AGE 240s`; distinct codes (no-wallet, locked, rejected, pending, timeout, unsupported-account, network, environment, library-load); persisted record holds only `{step,walletId,chain}` — the serialized-storage test asserts no address/signature/nonce leaks; old `noWallet` copy deleted | unit | `npx vitest run lib/auth/wallet/flow.test.ts lib/auth/wallet/errors.test.ts` (in the 340; `noWallet` grep → only the e2e negative assertion at `:291`) | ✅ | ✅ green (page-level reload-resume is unit-tested only — see Manual-Only) |
| 55-01-07 | 01 | 2 | AWL-04 | T-55-08, T-55-09, T-55-15 | "Other wallets" hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set (build gate: no library in the build while unset, `7975fa0`); the only `@reown` import is one dynamic `import()` in `relay.ts` behind the env read; two-tap flow (tap 2 = `personal_sign` from the click handler, stale message rebuilt synchronously); load failure → `wallet_library_failed` with every other method usable; relay storage cleared after verify/cancel/fail and on sign-out (`3d52053`) | unit | `npx vitest run lib/auth/wallet/relay.test.ts lib/auth/wallet/relay-session.test.ts lib/auth/wallet/relay-interleavings.test.ts` (in the 340; build-gate tests re-run green) | ✅ | ✅ green (live WalletConnect / real phone is a device-step — Manual-Only) |
| 55-01-08 | 01 | 2 | AWL-06 + UI shell | T-55-06, T-55-15 (MOB-07, MOB-12, MOB-14) | `WalletPanel` dynamic-imports the picker (chunk failure → class `WalletBoundary` → `wallet_library_failed`, **now pinned** by `WalletPanel.dom.test.tsx`); picker is `role="dialog" aria-modal` with a hand-written focus trap, Escape, focus return, 44 px targets, no horizontal scroll at 320 px, reduced motion | unit | `npx vitest run components/auth/wallet/WalletPanel.dom.test.tsx lib/auth/wallet/wallet-panel.test.ts` → **2 files, 8 tests green this refresh** | ✅ | ✅ green |
| 55-01-08b | 01 | 2 | AWL-06 (focus-return) | — | `useLayoutEffect` sheet mount captures `returnTo` and restores it on Escape; `e2e/auth-wallet.spec.ts:299` pins Escape → `toBeFocused` | browser | `npx playwright test e2e/auth-wallet.spec.ts --grep "keyboard: Tab stays" --repeat-each 10 --trace on` (**not run in this refresh**) | ✅ | ⚠️ flaky (intermittent 1/15–1/30 historically; passed once at `54d1d8c`; unproven at HEAD — no new claim) |
| 55-01-09 | 01 | 2 | AWL-07 | T-55-08 | No wallet library code in the initial `/login` JavaScript: no `eip6963:announceProvider` or `w3m-modal` in first-load scripts; sizes recorded in `docs/auth/bundle-size.md` (before/after, `--forbid` marker list) | unit + e2e | First-load assertions in `e2e/auth-wallet.spec.ts:549/:571` (preserved record; build with the dummy id set still shows no marker before the tap) | ✅ | ✅ green (preserved; bundle sizes **not re-measured** in this refresh — no build was run) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Current row accounting (10 rows):** 9 green (8 with a unit/advisory suite re-run this refresh, 1 on a preserved e2e record), 1 ⚠️ flaky (AWL-06 focus return — no run in this pass, no new claim). Device/live-relay/live-grant/screen-reader proofs are not rows: they are Manual-Only. WalletConnect code ranges `5000-5003`/`5100-5104` are [INFERENCE] (unconfirmed against `getSdkError`, SUMMARY) and relied on only in `relay.ts` `connectError` wording recovery — noted, not a gap.

---

## Threat Classification State

| Threat | Severity | Classification |
|--------|----------|----------------|
| T-55-01 (sign-only surface) | high if present | mitigate — automated (unit + `evm.test.ts:138` denylist, this refresh) |
| T-55-02 (malformed/contract signature) | medium | mitigate — automated |
| T-55-03 (SIWE construction) | medium | mitigate — automated (auth-js byte equivalence) |
| T-55-04 (replay window) | medium inherent | **accept** — documented (`wallets.md` "Known limitation: replay window"); `device_clock_off` surfaced |
| T-55-05 (link target/open-redirect) | high (mitigated) | mitigate — automated (hostile `next` + loopback-only origin tables) |
| T-55-06 (anchors/icons) | low | mitigate — automated; `sanitizeIcon` 20 KB `data:image` |
| T-55-07 (spoofed announcements) | low | mitigate by design (display-only; same guarded sign path) |
| T-55-08 (relay data flow) | low | mitigate — tap-gated lazy import; telemetry residual accepted |
| T-55-09 (leftover WC sessions) | low | **CLOSED** (`0c870d0` clear + `3d52053` sign-out); residual: killed tab never signed out |
| T-55-10 (licence obligations) | low | **build gate CLOSED** (`7975fa0`); **owner decision recorded 2026-11-15** (VERIFICATION.md); SECURITY.md front sheet still shows the three owner rows open — records-only, left for the owner to reconcile into SECURITY |
| T-55-11 (privacy wording) | low | **DECIDED 2026-11-15** (keep copy); see T-55-10 note |
| T-55-12 (CAPTCHA off) | low (medium if enabled) | **DECIDED 2026-11-15** (stays off); see T-55-10 note |
| T-55-13 (supply chain) | low | **accept** (owner, SEC-16) — GHSA-mrhx-c7xc-m3w5 only this refresh; exceptions file in-tree |
| T-55-14 (storage content) | low | mitigate — automated (pending-record allow-list test) |
| T-55-15 (chunk failure / floor) | low (high below Safari 16.4) | mitigate for chunk failure — boundary test green; floor **accept** (server-rendered links still work) |
| T-55-16 (page-origin vs canonical) | low | **OPEN as a device item** — no code finding; wallet-warning behaviour unknown |

SECURITY.md remains `status: OPEN_THREATS` with 0 blocking threats and 3 non-blocking owner rows (T-55-10/11/12 — front sheet predates the 2026-11-15 owner decisions recorded in VERIFICATION.md). This refresh does not close or re-pin any threat.

---

## Wave 0 Requirements

- [x] Vitest, Playwright (bundled Chromium), fake Supabase (`e2e/support/fake-supabase.mjs`) and the `build:e2e` dummy-Reown-id env were already present from phase 53. No framework install was needed for phase 55.
- [x] Playwright private-snapshot recipe (unique port 3490–3599, `build:e2e` once, hand-served start-only config) documented in plan Task 9; the e2e build config and helpers live in `e2e/auth-wallet.spec.ts` + `e2e/support/env.mjs`.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Tap each open-in-wallet link (MetaMask, Coinbase Wallet, Trust, OKX, Phantom, Solflare, Backpack) from iPhone Safari, Android Chrome and Samsung Internet | AWL-01, AWL-02 | Links are vendor universal links; no phone was used by any implementer/reviewer (SUMMARY) | OWNER-ACTIONS section 4b "Wallet apps" + `docs/auth/wallets.md` "Device checks still pending"; record per-vendor failures (Trust iOS `open_url`, Trust Solana coin id, Backpack `/ul/v1/browse/` vs `/ul/browse/`, OKX universal link, classic Coinbase browser survival) |
| Inside the MetaMask / Phantom / Trust / Coinbase / OKX browsers: one "Continue with …" action, prompt shows `www.spectrumweb.co`, no transaction/network-switch prompt, session lands on `/account` | AWL-02, AWL-03, AWL-05 | Needs real wallet apps + the first live GoTrue `web3` grant (creates a user in the shared project) | Same OWNER-ACTIONS 4b row; verify the domain/statement shown and that only a signature is requested |
| Live "Other wallets" relay: WalletConnect wallet from Safari and Chrome; iOS deep-link on tap 2; return to the same tab; "Sign in again" recovery; wallet warning when `metadata.url` differs from the page origin | AWL-04 | Needs Reown's production project id (owner step) + a real wallet app on a phone; one localhost/Chromium simulated run is not device proof | OWNER-ACTIONS section 5; needs the owner Reown project + `NEXT_PUBLIC_REOWN_PROJECT_ID` redeploy first (licence decided 2026-11-15; id + live run remain). T-55-16 records the `metadata.url` question |
| Screen-reader containment behind the sheet (VoiceOver, TalkBack): focus stays in the sheet; close via the close button, Android Back and desktop Escape | AWL-06 | The Playwright proof is keyboard-only; no screen-reader run exists | OWNER-ACTIONS section 4b "Wallet sheet" row |
| AWL-06 focus-return flake, as a trace (not a re-run of the suite) | AWL-06 | The test is intermittent historically (SUMMARY/VERIFICATION); the cause is open | `npx playwright test e2e/auth-wallet.spec.ts --grep "keyboard: Tab stays" --repeat-each 10 --trace on`; inspect `document.activeElement` at Escape and +100 ms; then fix the capture or accept the flake in writing |
| Reload during a wallet hand-off on a phone (resumes or restarts cleanly) | AWL-05 | Only the reducer + storage logic are unit-tested; no e2e reloads during a hand-off (VERIFICATION `behavior_unverified`) | On a phone, start a hand-off, then reload `/login`: expect "Welcome back" to continue, or the restart notice after a stale record |
| Reown project, domain allow-list, Vercel env, redeploy; Vercel Node ≥ 22; Supabase Web3 enabled + redirect allow-list + `rate_limit_web3`; Reown licence notice placement + thresholds | AWL-04, AWL-08 | Dashboard/operator steps against production providers; not readable from this tree | OWNER-ACTIONS section 5 + `docs/auth/owner-checklist.md` items 1–14 (licence items 10/13 already decided 2026-11-15) + SUMMARY "Owner … still pending" |
| Clock skew / `pagehide` / bfcache on iOS and Android; the owner's older phone (hydration) | AWL-05, AWL-06 | Device-only behaviour; `device_clock_off` mapping is unit-tested, the runtime is not | `docs/auth/wallets.md` "Unverified on device" |

No automated command can substitute for any row above; none is waived or narrowed.

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies (every task in plan 01 carries an `<automated>` verify)
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (no framework install needed)
- [x] No watch-mode flags (`vitest run`, `playwright test`, `npm audit`)
- [x] Feedback latency measured: ~2 s phase unit invocation this refresh (340 tests)
- [x] `nyquist_compliant: true` set in frontmatter — **NO: set `false` (partial); manual-only device/live rows and the flaky focus-return row keep this phase partial**

**Historical strategy approval:** validated 2026-10-28 (lane commit `0c870d0`; later `5b4fa93`, `13e9397`, `59e3001`, `7975fa0`, `3d52053`). **Current refresh approval:** this file, Validate55 2026-11-26 — `status: validated` + `nyquist_compliant: false`. VERIFICATION.md at `ea6cda0` (2026-11-18) records status `human_needed` (owner device/device+live items only, no code gaps) whose 505-test targeted run and full-Playwright result this refresh carries for the e2e rows. No new human approval is asserted here.
