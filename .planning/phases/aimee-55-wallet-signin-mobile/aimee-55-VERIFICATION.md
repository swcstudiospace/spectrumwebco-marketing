---
phase: aimee-55-wallet-signin-mobile
verified: 2026-11-03T13:02:17Z
status: human_needed
score: 8/8 AWL requirements evidenced in code and in the gated unit suite at HEAD 1a87bc3 (AWL-01 to AWL-08); AWL-07 met under the owner's scope, with residuals recorded; e2e run at f0896de (157 of 158 passed, one pre-existing flake recorded); auth-extensions e2e, device, provider and owner items not verified
covered_files:
  - ".planning/phases/aimee-55-wallet-signin-mobile/aimee-55-01-PLAN.md"
  - ".planning/phases/aimee-55-wallet-signin-mobile/aimee-55-01-SUMMARY.md"
  - "app/api/auth/event/route.ts"
  - "app/auth/callback/route.ts"
  - "app/auth/start/[provider]/route.ts"
  - "app/login/page.tsx"
  - "components/account/SignOutForm.tsx"
  - "components/auth/EmailPanel.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/phone/PhonePanel.tsx"
  - "components/auth/wallet/WalletList.tsx"
  - "components/auth/wallet/WalletPanel.tsx"
  - "components/auth/wallet/WalletPicker.tsx"
  - "components/auth/wallet/WalletRelay.tsx"
  - "components/auth/wallet/wallet.css"
  - "docs/auth/bundle-size.md"
  - "docs/auth/wallets.md"
  - "e2e/auth-extensions.spec.ts"
  - "e2e/auth-phone.spec.ts"
  - "e2e/auth-sweep.spec.ts"
  - "e2e/auth-wallet.spec.ts"
  - "e2e/login.spec.ts"
  - "lib/auth/core/catalog.ts"
  - "lib/auth/core/errors.test.ts"
  - "lib/auth/core/errors.ts"
  - "lib/auth/core/login-failure.ts"
  - "lib/auth/core/types.ts"
  - "lib/auth/core/use-auth-flow.ts"
  - "lib/auth/oauth/errors.test.ts"
  - "lib/auth/oauth/errors.ts"
  - "lib/auth/screen.test.ts"
  - "lib/auth/screen.ts"
  - "lib/auth/sms/errors.test.ts"
  - "lib/auth/sms/errors.ts"
  - "lib/auth/wallet/codes.ts"
  - "lib/auth/wallet/detect.test.ts"
  - "lib/auth/wallet/detect.ts"
  - "lib/auth/wallet/errors.test.ts"
  - "lib/auth/wallet/errors.ts"
  - "lib/auth/wallet/evm.test.ts"
  - "lib/auth/wallet/evm.ts"
  - "lib/auth/wallet/flow.test.ts"
  - "lib/auth/wallet/flow.ts"
  - "lib/auth/wallet/links.test.ts"
  - "lib/auth/wallet/links.ts"
  - "lib/auth/wallet/messages.ts"
  - "lib/auth/wallet/registry.test.ts"
  - "lib/auth/wallet/registry.ts"
  - "lib/auth/wallet/relay-interleavings.test.ts"
  - "lib/auth/wallet/relay-session.test.ts"
  - "lib/auth/wallet/relay-session.ts"
  - "lib/auth/wallet/relay.test.ts"
  - "lib/auth/wallet/relay.ts"
  - "lib/auth/wallet/siwe.test.ts"
  - "lib/auth/wallet/siwe.ts"
  - "lib/auth/wallet/solana.test.ts"
  - "lib/auth/wallet/solana.ts"
  - "lib/content.ts"
  - "next.config.ts"
  - "package-lock.json"
  - "package.json"
  - "public/licenses/reown-appkit-license.md"
  - "public/licenses/walletconnect-community-license.md"
covered_digest: "v3:sha256:38f9401a3612a2b8a7cb1618a84a3bda51fdca26636cf904404ecd4c72c139e9"
behavior_unverified: 4
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: 7/8
  previous_head: 0c41656
  verified_head: 1a87bc3
  gaps_closed:
    - "AWL-07: wallet codes, the provider and Supabase code tables, and the wallet message copy are no longer in any first-load module of /login. Commit b84a355 loads them only through dynamic imports (lib/auth/core/errors.ts:52,105; lib/auth/screen.ts:22; components/auth/wallet/WalletPanel.tsx:80), and the server page resolves a wallet failure's copy (lib/auth/core/login-failure.ts:1,27). Sizes recorded in docs/auth/bundle-size.md:110-120: -618 B gzip. Decided under the owner's scope (codes and messages), with the residuals in the AWL-07 decision below."
  gaps_remaining:
    - "None in AWL-01 to AWL-08. Human verification items 1 to 7 remain open and are not counted as passes."
  risks_carried:
    - "AWL-07 residual (c): the WalletPanel shell (10,085 B gzip, docs/auth/bundle-size.md:117) stays in the first load. A literal reading of 'no wallet code' would keep AWL-07 open on it. Owner decision, accepted under the codes-and-messages scope; see the AWL-07 decision."
    - "AWL-07 residual (b): wallet copy in the first load (walletLinks, the panel loading literal, the boundary text). Outside the owner's scope of codes and messages; recorded, not counted."
    - "/account (outside AWL-07): components/account/SignOutForm.tsx:4 imports lib/auth/wallet/relay.ts, which reaches lib/auth/core/catalog.ts through lib/auth/wallet/errors.ts:1. Not measured. Before b84a355 the same route already carried the wallet table and messages (lib/auth/core/errors.ts imports at 20be3f9)."
    - "AWL-08: advisory acceptance is the owner's (human item 6). The audit figures are carried from the 25ab7e9 record and were not re-read in this pass."
    - "e2e flake, pre-existing and not a regression: e2e/auth-wallet.spec.ts:299 (desktop, keyboard: Tab stays in the sheet, Escape closes it and focus returns to the key) fails at line 313, where focus is not back on the wallet key after Escape. At f0896de it failed 3 times (full run 1 of 1; repeat runs 2 of 29). At the pre-change control 20be3f9 it failed 3 of 29 repeat runs. Recorded as a focus-return race after Escape on the wallet sheet. Not fixed here; the test is not claimed to pass at HEAD."
  regression_note: "Runtime changed since 25ab7e9: b84a355 (AWL-07 lazy catalog, the files listed above) and the G1 files on another lineage, which are not on the /login graph. The gated unit suite at 1a87bc3 passed (/tmp/gate-final.log:27-28). AWL-01 to AWL-06 cite files that did not change except components/auth/wallet/WalletPicker.tsx (one line added at line 6, so cited lines below it move by +1) and lib/auth/wallet/errors.ts:90 (the wallet classifier now uses the wallet table). Neither is a behavioral regression in code reading. e2e was run at f0896de for the four phase 55 specs: 157 of 158 passed. The one failure is the pre-existing focus-return flake in risks_carried, which the pre-change control also shows, so it is not counted as a regression. e2e/auth-extensions.spec.ts was not run."
---

# Phase 55: Wallet Sign-in on Mobile Verification Report

**Phase Goal:** Ethereum and Solana sign-in works on phones through open-in-wallet links, injected and in-wallet providers and a lazy WalletConnect catch-all, with a curated accessible picker and the login saved in Supabase (ROADMAP Phase 55; requirements AWL-01 to AWL-08, plan aimee-55-01).
**Verified:** 2026-11-03T13:02:17Z at HEAD `1a87bc3` (worktree `/tmp/swc-verify8`, `git status --short` empty at the start of this pass)
**Status:** human_needed
**Re-verification:** Yes. The prior record (gaps_found, 7/8) left AWL-07 open because wallet copy and codes were statically imported into the `/login` graph. Commit `b84a355` moved them behind dynamic imports, and `1a87bc3` recorded the after-state bundle. This pass decides AWL-07 on the cited evidence. AWL-08 is re-derived: no dependency has changed since 25ab7e9. The AWL-01 to AWL-06 rows keep their evidence, with the WalletPicker line numbers updated.

## Verification scope

- HEAD `1a87bc3` (`docs(auth): record AWL-07 /login after-state bundle and SSR parity`). Worktree `/tmp/swc-verify8`.
- Changed since the prior record's head (`git diff --name-only 25ab7e9 HEAD`): the AWL-07 runtime commit `b84a355` (`app/login/page.tsx`, `components/auth/{SignIn,EmailPanel}.tsx`, `components/auth/phone/PhonePanel.tsx`, `components/auth/wallet/{WalletPanel,WalletPicker}.tsx`, `lib/auth/core/{catalog,errors,login-failure,types,use-auth-flow}.ts`, `lib/auth/screen.ts`, `lib/auth/{oauth,sms,wallet}/errors.ts`, `app/api/auth/event`, `app/auth/{callback,start}`, and their tests and e2e specs); the four G1 files from the `efec1ea` lineage (`lib/blog.ts`, `lib/news.ts`, `lib/product-case-studies.ts`, `lib/content-lookup.test.ts`), which the client-graph walk below shows are not on `/login`; and the docs commit `1a87bc3` (`docs/auth/bundle-size.md`).
- Dependencies unchanged: `git diff --stat 25ab7e9 HEAD -- package.json package-lock.json next.config.ts docs/auth/wallets.md` is empty.
- Lineage check for the bundle figures. The doc's "after" commit `c2876b5` sits on branch `lane/awl-07-wallet-lazy` (parent `43c86a1`). It is not an ancestor of HEAD. `git diff --stat c2876b5 HEAD -- app components lib/auth lib/content.ts lib/http.ts lib/login-entry.ts lib/supabase convex/lib/site.ts` is empty, so the auth-relevant tree at HEAD equals the measured tree. The whole-tree difference between the two is `docs/auth/bundle-size.md` and the four G1 files. `git diff --stat 20be3f9 c2876b5` contains only AWL-07 auth files, tests and docs. The measured delta is therefore the AWL-07 change alone, and it applies to HEAD.
- Client-graph walk (read-only, this pass). Static imports were parsed from source, starting at `app/layout.tsx` and `app/login/page.tsx`. A module is in the client set when it is reached through a `"use client"` boundary. Dynamic `import()`, `import type` and type-only specifiers are excluded. Result: 47 client-set modules. Of the wallet-named modules, only `components/auth/wallet/WalletPanel.tsx` is in the set. `lib/auth/core/errors.ts` matches the pattern but its wallet reference is type-only. No `@reown`, `@walletconnect` or `@wallet-standard` package is in the set. External packages in the set are `@vercel/analytics/next`, `@vercel/speed-insights/next`, `next/dynamic`, `next/link`, `next/navigation`, `react` and `react-dom`. The same walk from `app/account/page.tsx` places `catalog.ts`, `wallet/codes.ts`, `wallet/messages.ts`, `wallet/errors.ts` and `wallet/relay.ts` in the account client set (see Problems).
- Gated unit suite at HEAD (orchestrator's run, read here, not re-run): `/tmp/gate-final-summary.txt` line 1 `PREFLIGHT_EXIT=0 head=1a87bc3`, and `/tmp/gate-final.log` lines 13, 18, 27, 28, 38, 289, 290.
- Fingerprint: 61 implementation files were passed to the tool. These are the prior record's 40 non-planning entries plus 21 files that `b84a355` changed on the login graph, in tests and in e2e. The tool adds the phase PLAN and SUMMARY itself, giving 63 entries (the prior record's list had the same two). The digest is in the frontmatter. The validation rerun is at the end of this file.
- Read-only commands used: `git -C /tmp/swc-verify8` with `rev-parse`, `log`, `status --short`, `show --stat`, `show <rev>:<path>`, `diff --stat` and `--name-only`, `branch -a --contains`, `tag --contains`, `cat-file -t`. The grep tool and read ranges over `/tmp/swc-verify8`. `sed`, `cat`, `awk` and `grep` reads. A `python3` static-import walk (read-only; its scratch output was removed afterwards). `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint` with cwd `/tmp/swc-verify8` and relative paths.
- Not run in this pass: npm, npx, node test or build runs, vitest, Playwright, `next build`, `npm audit`, standalone tsc, eslint, installs, servers, and any re-run of a probe or bundle measurement. The Playwright runs cited under E2E evidence were made by the orchestrator at `f0896de` and were read here. Nothing under `/root/src/repos/spectrumwebco-marketing` was read or written.
- Assignment note: the prior record's on-disk head fields read `previous_head: d7e58f0` and `verified_head: 25ab7e9`. The re-verification block uses `previous_head: 0c41656`, as the assignment specified.

## Evidence logs (cited lines)

| Log | Lines cited | What it shows |
|-----|-------------|---------------|
| `/tmp/gate-final-summary.txt` | line 1 `PREFLIGHT_EXIT=0 head=1a87bc3…` | Gated preflight exit 0 at HEAD. |
| `/tmp/gate-final.log` | 13 `ok lint`; 18 `ok typecheck:convex`; 27 `Test Files 205 passed (205)`; 28 `Tests 4148 passed (4148)`; 38 `CONVEX_DEPLOY_KEY not set: building Next.js only`; 289 `ok build`; 290 `gated commit 1a87bc3` | Lint, the convex typecheck, the full unit suite (wallet and auth tests included) and the Next build at HEAD. Not a standalone tsc of the app, and not e2e. |
| `docs/auth/bundle-size.md` | 110 (method: keyless production build, `next start`, Node v24.22.1, Next 16.4.3); 112 (before numbers); 113 (command); 114 (before markers); 116 (after numbers and delta); 117 (changed chunks); 118 (marker search over the 13 first-load files); 119 (residual copy); 120 (SSR parity) | AWL-07 before (`20be3f9`) and after (`c2876b5`) measurements. Read, not re-measured. |
| Client-graph walk (this pass) | Described under Verification scope | Which modules are in the `/login` first-load JavaScript, from source. |
| Source anchors (this pass) | Cited in each truth and in the AWL-07 decision | Imports and dynamic boundaries at HEAD. |
| `/tmp/e2e-head.log` (orchestrator run at `f0896de`) | line 67 `Running 158 tests using 1 worker`; 159 and 182 `✓` the keyboard test at 320x640 and 390x844; 205 `✘` 125 the desktop keyboard test; 250-254 `toBeFocused` failure (received inactive); 271 `at …auth-wallet.spec.ts:313:41`; 275 `1 failed`; 277 `157 passed (10.0m)` | Four phase 55 specs, one worker: 158 tests, 157 passed, 1 failed. |
| `/tmp/e2e-kb-head.log` (`f0896de`, three viewports, three repeats) | line 67 `Running 9 tests`; 73 `✘` desktop keyboard test; 88 `toBeFocused` failure; 113 `1 failed`; 115 `8 passed (1.4m)` | 9 executions: 8 passed, 1 failed. |
| `/tmp/e2e-kb-ctrl.log` (`20be3f9`, same command) | line 6 `Running 9 tests`; 24 `9 passed (1.5m)` | Control: 9 passed. |
| `/tmp/e2e-rep-head.log` (`f0896de`, desktop, twenty repeats) | line 67 `Running 20 tests`; 86 `✘` (run 6); 133 `toBeFocused` failure; 158 `1 failed`; 160 `19 passed (2.3m)` | 20 executions: 19 passed, 1 failed. |
| `/tmp/e2e-rep-ctrl.log` (`20be3f9`, desktop, twenty repeats) | line 6 `Running 20 tests`; 22, 25, 58 `✘` (runs 5, 6, 17); 151 `3 failed`; 155 `17 passed (2.7m)` | 20 executions: 17 passed, 3 failed. |

Not cited, by rule: `/tmp/walk-probe*.json` (orchestrator evidence for phase 50, not this phase); the prior chunk greps and `/tmp/chain-*.log` totals (at 488a767, not HEAD); `/tmp/npm-audit-current.json` (carried from the prior record, not re-read).

## E2E evidence (f0896de)

Source: orchestrator-produced Playwright runs, read here and not re-run. The orchestrator recorded them at `f0896de`. Every implementation file is the same at `f0896de` as at the verified head `1a87bc3`: `git -C /tmp/swc-verify10 diff --name-only 1a87bc3 f0896de` lists only the two verification records and `docs/auth/bundle-size.md` (text only; the covered digest still matches the frontmatter). The spec line numbers below were read in this pass; `e2e/auth-wallet.spec.ts` is not in that diff.

- Full run: the four phase 55 specs (`e2e/auth-wallet.spec.ts`, `e2e/auth-sweep.spec.ts`, `e2e/login.spec.ts`, `e2e/auth-phone.spec.ts`), one worker, at `f0896de`. 158 tests: 157 passed, 1 failed, in 10.0 min. Of the 158, 61 are in `e2e/auth-wallet.spec.ts`: 60 passed, 1 failed. The failure is `e2e/auth-wallet.spec.ts:299`, "wallet sign-in, desktop › keyboard: Tab stays in the sheet, Escape closes it and focus returns to the key". Its assertion at line 313, `toBeFocused` on the wallet key, failed: received inactive. The same test passed at 320x640 and 390x844 in that run. The relay cases ("nothing of the relay loads before the tap…", "a relay that fails to load says so…"), the 44 px case and the reduced-motion case all passed.
- Repeat runs of the same test at `f0896de`: three viewports times three repeats, 8 passed and 1 failed; desktop times twenty repeats, 19 passed and 1 failed. Pooled, 2 of 29 failed.
- Control at `20be3f9`, the pre-change commit: three viewports times three repeats, 9 passed; desktop times twenty repeats, 17 passed and 3 failed. Pooled, 3 of 29 failed.
- All six failed executions across the five runs (the full run's one, the two repeat failures at HEAD, and the control's three) are at `auth-wallet.spec.ts:313`.
- Attribution: the same test fails at the pre-change control `20be3f9`, so the flake predates AWL-07. It is recorded as a pre-existing focus-return race after Escape on the wallet sheet (risks_carried). It is not counted as a regression, it is not fixed here, and the test is not claimed to pass at HEAD. Counting the full-run failure too, HEAD fails 3 of 30 executions of this test; the control has no full run. At these counts the HEAD and control rates cannot be told apart.
- Not run: `e2e/auth-extensions.spec.ts`. It stays unverified.

## Goal Achievement

### Observable Truths

Rows 1 to 6 cite files that have not changed since 25ab7e9, except `components/auth/wallet/WalletPicker.tsx` (one line added at line 6, so the cited lines below it are now +1) and `lib/auth/wallet/errors.ts` (the wallet classifier, now at line 90). The prior e958d1c line numbers are restated at HEAD for those cited lines.

| # | Truth (requirement) | Status | Evidence (HEAD `1a87bc3`) |
|---|---------------------|--------|---------------------------|
| 1 | **AWL-01** Curated registry builds open-in-wallet links from the canonical origin; excluded wallets are listed with reasons | ✓ VERIFIED (code; gated suite) | `lib/auth/wallet/registry.ts:35` `SOLANA_ORDER`; `:39` typed `ExcludedReason`; `:42-50` `excluded` list (`ended`, `no_documented_link`, `contract_account`, `nothing_to_link`, `solana_only_unmaintained`, `chain_not_live`). `lib/auth/wallet/links.ts:10` origin comment; `:14` throws for a non-https origin; `:18-20` `landingUrl` takes its guard from `@/lib/login-entry` as `safeReturnPath(next, "/account")` (`lib/login-entry.ts:38`); `:31` Coinbase `cb_url`; `:36` Trust `coin_id` 60 or 501. `registry.ts` and `links.ts` are not in the 25ab7e9→HEAD diff. `links.test.ts` and `registry.test.ts` are in the gated suite. |
| 2 | **AWL-02** Detection: EIP-6963 and legacy providers (Ethereum); Wallet Standard and globals (Solana); one action inside a wallet browser; Solana connects before it signs | ✓ VERIFIED (code; gated suite). e2e: the injected, EIP-6963 and Wallet Standard cases in `e2e/auth-wallet.spec.ts` passed at f0896de (E2E evidence) | `lib/auth/wallet/detect.ts:137-139` Wallet Standard kept only with a `solana:` chain, `standard:connect` and a sign feature; `:196` `watchWallets`; `:212` `eip6963:announceProvider`; `:214` `ethereum#initialized`; `:219` `eip6963:requestProvider`; `:224-229` cleanup. `detect.ts` is unchanged. `detect.test.ts` is in the gated suite. `e2e/auth-extensions.spec.ts` not run. |
| 3 | **AWL-03** Signature-only sign-in through `signInWithWeb3`; domain and URI from the canonical origin; no transaction, approval or network switch; an unverifiable account fails with a clear code | ✓ VERIFIED (code; gated suite) | `lib/auth/wallet/evm.ts:13` `ALLOWED_METHODS = eth_requestAccounts, eth_chainId, personal_sign`; `:15-22` `guardProvider` rejects everything else before the provider sees it; `:57-58` `verifyEvm` calls `signInWithWeb3({chain: "ethereum", message, signature})`. `lib/auth/wallet/solana.ts:135` `signInSolana`; `:137` `client.auth.signInWithWeb3`. The refusal test is `evm.test.ts:138` (prior record). Both files are unchanged. |
| 4 | **AWL-04** "Other wallets" catch-all lazy-loads a WalletConnect relay, hidden until `NEXT_PUBLIC_REOWN_PROJECT_ID` is set, two taps to sign in, library-load failure leaves other methods usable | ✓ VERIFIED (code; gated suite). e2e with a dummy id passed at f0896de (E2E evidence); the one simulated live run: not re-observed | Gate: `components/auth/wallet/WalletPicker.tsx:236` `relayAvailable = relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)`; `:533` `relayAvailable && state.chain === "ethereum" ? <RelayEntry …>`. `lib/auth/wallet/relay.ts:1` `import type` of `@reown/appkit-universal-connector` (erased); `:11-13` `relayConfigured`; `:267` `createRelay`; `:269` the env literal read; `:270` `await import("@reown/appkit-universal-connector")`, the only library load, dynamic. `next.config.ts:8` defines the variable, blank when unset. `relay.test.ts` is in the gated suite. |
| 5 | **AWL-05** Distinct states and errors; old "no wallet found" copy deleted; reload during hand-off resumes or restarts cleanly | ✓ VERIFIED (code; gated suite). Real reload on a device: human item | `lib/auth/wallet/flow.ts:7` `WalletStep` (detecting, nothing, choose, connecting, handoff, ready, signing, resuming, verifying, done, failed); `:156` `relay_lost` moves `ready` or `signing` to `resuming`; `:165` returning from the wallet app to `resuming`; `:212` "Looking for your wallets…"; `:286` a saved hand-off resumes when the wallet is available. `components/auth/wallet/WalletPicker.tsx:539` one `role="status"` region. Changed since the prior record: `lib/auth/wallet/errors.ts:90` now maps Supabase-shaped errors with `supabaseFailure(…, walletSupabaseCodes)` (the wallet table, statically from `lib/auth/core/catalog.ts` at `:1`), in place of `fromSupabaseError`. The mapping is covered by `lib/auth/wallet/errors.test.ts` in the gated suite. `flow.test.ts` and `relay-session.test.ts` are in the gated suite. |
| 6 | **AWL-06** Picker is a dialog with focus trap, Escape and focus return; wallet names as text; live region; 44 px targets; no horizontal scroll at 320 px; reduced motion; proven by mock-provider Playwright at 320 and 390 | ✓ VERIFIED (code). Playwright at 320 and 390 passed at f0896de for the keyboard, 44 px and reduced-motion cases; the desktop Escape focus return is the recorded flake; screen-reader behaviour not verified | `WalletPicker.tsx:129` `role="dialog" aria-modal="true" aria-labelledby tabIndex={-1}`; `useSheet` `:52-117`: `:69` HEADER, MAIN and FOOTER get `aria-hidden` while open; `:72` focus the dialog; `:76` return focus to the opener; `:93` Escape closes; `:98` Tab wraps; `:539` live region. Playwright result: E2E evidence. Screen reader: human item. |
| 7 | **AWL-07** No wallet code in the initial `/login` JavaScript; the wallet chunks load when the panel opens; sizes before and after recorded | ✓ MET under the owner's scope (codes, tables and messages lazy; sizes recorded). Residuals (b) and (c) recorded, not counted; see the AWL-07 decision | Static graph at HEAD (client-graph walk, this pass). The wallet code names, tables and messages are not in the client set. `lib/auth/core/errors.ts:5` is `import type { WalletCode }` (erased); `:52` `await import("./catalog")` for the copy of a failure with no sync copy; `:104-105` `loadWalletTable` is `await import("./catalog")`. `lib/auth/core/catalog.ts:9-10` (the wallet codes and messages) is reached only dynamically (`components/auth/wallet/WalletPanel.tsx:80`; `lib/auth/screen.ts:22`; `errors.ts:52,105`), statically from the picker (`WalletPicker.tsx:6`, inside its lazy chunk), and from the server (`lib/auth/core/login-failure.ts:1`). `app/login/page.tsx:6` imports `parseLoginFailure` from `login-failure.ts`, which is a server module and is not in the client set; it attaches the resolved copy (`login-failure.ts:27`). The lazy panel: `components/auth/SignIn.tsx:17` static import of the shell; `:114-116` renders the panel only when `panel === "wallet"`; `components/auth/wallet/WalletPanel.tsx:18` `import("./WalletPicker")` on mount of the loader. Sizes: `docs/auth/bundle-size.md:112` before 215,038 B gzip, 13 scripts; `:116` after 214,420 B gzip, 13 scripts, delta −618 B gzip; `:117` the per-chunk movement; `:118` no wallet code name, message text, `providerErrorCodes`, `supabaseCodes`, `walletMessages` or `relayCopy` in the 13 first-load files. |
| 8 | **AWL-08** Every new dependency has a written justification; `npm audit` shows no new high or critical advisory | ✓ VERIFIED (justification; audit carried from the prior record) | Justification: `docs/auth/wallets.md:65` gives the `@supabase/auth-js` 2.117.2 devDependency row; `:69` gives the reason (the runtime copy ships through `@supabase/supabase-js` ^2.117.2, which requires exactly 2.117.2). `docs/auth/wallets.md` and `package.json` are unchanged since 25ab7e9 (`git diff --stat 25ab7e9 HEAD` on those paths is empty). Pin: `package.json:46` `"@supabase/auth-js": "2.117.2"`. The audit counts (low 4, moderate 0, high 11, critical 0; no `@supabase/auth-js` or `next` entry) are carried from the 25ab7e9 record and were not re-read in this pass. Owner acceptance of the existing advisories stays open (human item 6). |

**Score:** 8 of 8 AWL requirements are evidenced in code and in the gated unit suite at HEAD. AWL-07 is met under the owner's scope, with residuals recorded. The e2e runs at f0896de are recorded under E2E evidence: one pre-existing flake. The auth-extensions e2e spec, device, provider and owner items are not verified.

### AWL-07 decision

**Scope applied.** The owner chose to lazy-load the wallet codes and messages. The assignment states this scope, and it is the scope applied here. ROADMAP SC4 reads "No wallet code is in the initial /login bundle", and the literal reading is noted under residual (c). The owner accepted residual (c) under this scope: owner decision, accepted under the codes-and-messages scope.

**Criteria applied:**

- **C1. Wallet codes, the provider and Supabase code tables, and wallet message copy are absent from every first-load module of `/login`.** MET. Evidence: the client-graph walk (none of `lib/auth/wallet/codes.ts`, `lib/auth/wallet/messages.ts`, `lib/auth/core/catalog.ts` is in the client set); `errors.ts:5` type-only; `errors.ts:52,105` dynamic; `docs/auth/bundle-size.md:118` (marker search over the 13 first-load files: none found; the same search finds the markers in lazy chunks `0e9ol-s2rps2w.js`, `16p4va-jdowxn.js`, `2gg4icrjn7537.js`, so the search is live). The measured chunk `2k36n76gf6fhq.js` (5,760 B gzip, the table and messages) is gone (`:117`).
- **C2. Wallet libraries, adapters, relay and detection logic are absent from first-load JavaScript.** MET at source level. Evidence: the client-graph walk puts none of `lib/auth/wallet/{detect,evm,solana,siwe,relay,relay-session,flow,registry,links,messages,errors}.ts`, `WalletPicker.tsx` or `WalletRelay.tsx` in the client set. `relay.ts:1` is type-only, and `relay.ts:270` is dynamic. No `@reown`, `@walletconnect` or `@wallet-standard` package is in the client set. Gap in evidence: the bundle-level `--forbid` check was run for the a0e7a01 build (`docs/auth/bundle-size.md:105`), not for the AWL-07 after build. The source-level walk stands in for it here; the bundle check was not re-run.
- **C3. The wallet chunks load when the panel opens.** MET. Evidence: `SignIn.tsx:114-116` renders `WalletPanel` only when `panel === "wallet"`; `WalletPanel.tsx:18` imports the picker on mount of the loader; `docs/auth/bundle-size.md:118` names the lazy chunks that hold the wallet markers. One exception is by design: `SignIn.tsx:39` opens the wallet panel on load when the link came from a wallet app (`openWallet && methods.wallet`). The picker loads at page load in that case, because the panel opens at page load.
- **C4. Sizes before and after are recorded with the same command and build method.** MET. Evidence: `docs/auth/bundle-size.md:110-116`. The auth-relevant tree at HEAD equals the measured `c2876b5` tree (see Verification scope).

**Residuals and how they were counted:**

- **(a) Wallet codes, table and messages in the first load:** none. This is C1, not a residual.
- **(b) Wallet copy in the first load:** recorded, not counted. The owner's scope names codes and messages, not copy. The copy is: `lib/content.ts:1366-1368` (`auth.methods` wallet labels, rendered as keys by `AuthKeys.tsx:125`); `lib/content.ts:1392` `walletLinks` ("No wallet here? Open this page in a wallet app"), rendered at `SignIn.tsx:122-125` when JavaScript has not hydrated; `WalletPanel.tsx:29` "Opening your wallet options…" (`docs/auth/bundle-size.md:119` measured it in `2w3ugiym6-gd9.js`); `WalletPanel.tsx:54` "The wallet options didn’t load." and `:63` "Try again", the boundary fallback. The last two are not named by the doc. They are in the same module as the measured literal, so they sit in the same chunk [INFERENCE from module membership; not byte-checked]. The SSR HTML also carries the resolved failure copy for a wallet error URL, through the inline flight payload (`login-failure.ts:27`; `docs/auth/bundle-size.md:120`, +175 B for `wallet_locked`). That is HTML, not JavaScript.
- **(c) The WalletPanel shell in the first load:** recorded, not counted under the owner's scope. Evidence: `SignIn.tsx:17` is a static import of `./wallet/WalletPanel`, so `WalletPanel.tsx` is in the client set, and its chunk is 10,085 B gzip (`docs/auth/bundle-size.md:117`, 4.7 % of the 214,420 B total). The shell's static imports are `react` and `@/lib/auth/core/errors` (`WalletPanel.tsx:3-4`, the second already in the `/login` graph) and a type import of `use-auth-flow` (`:5`). Its wallet-specific imports are dynamic: `WalletPanel.tsx:18` (the whole picker, which holds detection, the adapters, Wallet Standard, the relay UI and the relay library) and `:80` (the catalog). The shell holds no code name, table, message, adapter, relay or library. It is the lazy boundary that renders the wallet key's panel and starts the picker load. Strict-letter risk: if "no wallet code" is read to cover any wallet-named component, this shell keeps AWL-07 open. Closing that reading would mean loading `WalletPanel` through `next/dynamic` from `SignIn.tsx` with a non-wallet placeholder. That change is not built or measured here. Owner decision, accepted under the codes-and-messages scope: the shell stays in the first load.

**Net effect (stated exactly):** −618 B gzip (214,420 − 215,038; `docs/auth/bundle-size.md:112,116`). Raw −2,591 B (689,546 − 692,137). HTML gzip +3 B (68,557 − 68,554). Composition, by first-load file (`:117`): −5,760 (`2k36n76gf6fhq.js`, gone) + 4,973 (`176v7rsfmbze8.js`, the non-wallet remainder of the errors module) + 169 (`2w3ugiym6-gd9.js` 10,085 minus `0-ibdyn0uvjlt.js` 9,916) = −618. The wallet-specific part removed from the first load is about 787 B gzip (5,760 − 4,973), using the doc's split; that split was not measured separately. The owner's note stands: the wallet table and messages were small, so this change buys little in bytes and mainly meets the requirement's letter.

**Status:** AWL-07 is met under the owner's scope. It is not met under the literal reading in residual (c), and residual (c) is accepted: owner decision, accepted under the codes-and-messages scope.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/wallet/{registry,links}.ts` | Curated data, pure link builders | ✓ VERIFIED (code) | `registry.ts:35-50`; `links.ts:10-36`. Unchanged since 25ab7e9. |
| `lib/auth/wallet/{siwe,evm,solana}.ts` | Signature-only sign-in adapters | ✓ VERIFIED (code) | `evm.ts:13-22`, `:57-58`; `solana.ts:135-140`. Unchanged. |
| `lib/auth/wallet/{detect,flow,errors,codes,messages}.ts` | Detection, reducer, normalizer, copy | ✓ VERIFIED (code) | `detect.ts:137-229`; `flow.ts:7`; `errors.ts:1,90`; `codes.ts:1-14,20-34`; `messages.ts:4` (`walletMessages`), `:75` (`relayCopy`). None of these is in the `/login` client set. |
| `lib/auth/core/{catalog,login-failure,errors}.ts` | Wallet table, server copy for URL failures, client error mapping | ✓ VERIFIED (code) | `catalog.ts:9-10,28-35`; `login-failure.ts:1,15-16,27` (server); `errors.ts:5,10-12,52,104-105`. |
| `lib/auth/wallet/relay.ts`, `relay-session.ts` | Only importer of `@reown`, dynamic, gated | ✓ VERIFIED (code) | `relay.ts:1` (type), `:270` (dynamic); `:267-276`. |
| `components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx`, `wallet.css` | Lazy panel, dialog picker, server-renderable links, relay UI | ✓ VERIFIED (code) | `WalletPanel.tsx:18,80`; `WalletPicker.tsx:129` (dialog), `:236`, `:533`, `:539`; `WalletList.tsx:1-5` (no `"use client"`; server-rendered from `app/login/page.tsx:4`). |
| `components/auth/SignIn.tsx` | Renders the wallet panel on demand | ✓ VERIFIED (code) | `:17` static shell import (residual (c)); `:114-116` render gate; `:122-125` `walletLinks` fallback. |
| `components/account/SignOutForm.tsx` | Sign-out clears WalletConnect storage | ✓ VERIFIED (wiring); end-to-end not verified | `SignOutForm.tsx:4` import of `relay.ts`; the form is on `/account` only (`app/account/page.tsx:181`). |
| `public/licenses/{reown-appkit,walletconnect-community}-license.md` | Verbatim licence copies | Carried forward | The `cmp` result from the 2026-10-31 run is not re-run. |
| `e2e/auth-wallet.spec.ts`, `e2e/auth-extensions.spec.ts`, `e2e/login.spec.ts`, `e2e/auth-phone.spec.ts`, `e2e/auth-sweep.spec.ts` | Playwright guards | ◐ Four specs RUN at f0896de (157 of 158 passed); `e2e/auth-extensions.spec.ts` NOT RUN | Changed in `b84a355` (imports, one guard each). See E2E evidence; one keyboard test flakes (risks_carried). |
| `docs/auth/wallets.md`, `docs/auth/bundle-size.md` | Matrix, justification, bundle, CSP, device checklist | ◐ AWL-08 justification complete; AWL-07 bundle recorded; some text stale (see Anti-Patterns) | `wallets.md:65-69` (justification); `bundle-size.md:110-120` (AWL-07 record). |
| `package.json`, `package-lock.json`, `next.config.ts` | Justified packages; env define for the gate | ✓ AWL-08 closed for auth-js; unchanged since 25ab7e9 | `package.json:46` (`@supabase/auth-js` 2.117.2); `next.config.ts:6-8` define. |
| `lib/content.ts` | Copy | ✓ Changed copy only (prior record); wallet copy in the first load per residual (b) | `:1366-1368`, `:1392`. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `app/login/page.tsx` | wallet failure copy | `page.tsx:6` → `login-failure.ts:1` → `catalog.ts` | ✓ WIRED on the server only | `login-failure.ts` is not in the client set. The resolved copy reaches the page as data (`:27`). |
| `errors.ts` (copy lookup) | wallet table | dynamic `errors.ts:52`, `:105` → `catalog.ts` | ✓ WIRED dynamic | Only a code that the sync lanes cannot decide reaches it. |
| `WalletPanel.tsx` | `WalletPicker.tsx` | `import("./WalletPicker")` `WalletPanel.tsx:18` | ✓ WIRED dynamic | The picker chunk is fetched on mount of the loader. |
| `WalletPanel.tsx` | catalog | `import("@/lib/auth/core/catalog")` `WalletPanel.tsx:80` | ✓ WIRED dynamic | Failure path only. |
| `screen.ts` | catalog | `import("./core/catalog")` `screen.ts:22` | ✓ WIRED dynamic | Hand-off with nothing to resume. |
| `SignIn.tsx` | `WalletPanel` | `SignIn.tsx:17` (static), `:114-116` (render gate) | ✓ WIRED; shell in first load | Residual (c). |
| `relay.ts` | `@reown/appkit-universal-connector` | `relay.ts:270` | ✓ WIRED dynamic | `relay.ts:1` is type-only. |
| `WalletPicker.tsx` relay entry | `NEXT_PUBLIC_REOWN_PROJECT_ID` | `WalletPicker.tsx:236`, `:533` | ✓ WIRED | Ethereum only. |
| `app/account` sign-out | `clearRelayStorage` | `SignOutForm.tsx:4`; `relay.ts` → `wallet/errors.ts:1` → `catalog.ts` | ✓ WIRED in code | `/account` only; not measured (see Problems). |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `WalletPicker.tsx` list | `wallets` | `watchWallets` (`detect.ts:196`) over the live window and the Wallet Standard registry | Yes in code | ✓ FLOWING (code) |
| EVM grant | `message`, `signature` | `prepareEvm`, then the wallet's `personal_sign` (`evm.ts:57-58`) | Yes in unit tests | ✓ FLOWING (unit) |
| Relay account | `RelayAccount` | `UniversalConnector` session (`relay.ts:270`) | One simulated live run recorded by the prior record; not re-observed | ◐ NOT VERIFIED at HEAD |
| Failure text (URL) | `message` on the failure | `login-failure.ts:27` (server) | Yes; type-forced complete | ✓ FLOWING (code) |
| Failure text (hand-off) | copy | `errors.ts:52` → `catalog.ts` | Yes in code | ✓ FLOWING (code) |

### Behavioral Spot-Checks

| Behavior | Source | Result | Status |
|----------|--------|--------|--------|
| Gated unit suite at HEAD (lint, convex typecheck, tests, Next build) | `/tmp/gate-final.log:13,18,27,28,289,290`; `/tmp/gate-final-summary.txt:1` | `Test Files 205 passed (205)`; `Tests 4148 passed (4148)`; `ok build`; `PREFLIGHT_EXIT=0` | ✓ PASS (gate totals; not re-run) |
| Login client graph has no wallet catalog, codes, messages or libraries | Client-graph walk, this pass | Client set: 47 modules; no wallet module other than the `WalletPanel.tsx` shell | ✓ PASS (static) |
| Login chunks carry no wallet code names or messages | `docs/auth/bundle-size.md:118` (measured at `c2876b5`; auth tree equal to HEAD) | Not found in the 13 first-load files | ✓ PASS (carried measurement) |
| Login route size before and after | `docs/auth/bundle-size.md:112,116` | 215,038 → 214,420 B gzip; −618 B | ✓ RECORDED (not re-measured) |
| Refusal of transaction and switch methods | `evm.ts:13-22` allow-list and guard; refusal test at `evm.test.ts:138` (prior record) | Not re-run | ✓ PASS (code); test row carried |
| Licence copies identical | Not re-run | — | NOT VERIFIED at HEAD |

### Probe Execution

No probe scripts are declared for this phase; skipped.

### Requirements Coverage

| Requirement | Description | Status | Evidence |
|-------------|-------------|--------|----------|
| AWL-01 | Curated registry, canonical-origin links, excluded list | ✓ SATISFIED (code; gated suite) | Truth 1 |
| AWL-02 | EIP-6963 and Wallet Standard detection | ✓ SATISFIED (code; gated suite); auth-wallet e2e cases passed at f0896de; auth-extensions e2e not run | Truth 2 |
| AWL-03 | Signature-only `signInWithWeb3`; clear code for unverifiable account | ✓ SATISFIED (code; gated suite) | Truth 3 |
| AWL-04 | Lazy relay catch-all hidden until project id set; failure leaves other methods usable | ✓ SATISFIED (code; gated suite); relay e2e cases passed at f0896de; one simulated live run not re-observed | Truth 4 |
| AWL-05 | Distinct states and errors; reload resumes or restarts | ✓ SATISFIED (code; gated suite); real reload is a human item | Truth 5 |
| AWL-06 | Dialog, trap, Escape, focus return, live region, 320 px | ✓ SATISFIED (code); Playwright at f0896de passed at 320 and 390 except the desktop focus-return flake; screen reader not verified | Truth 6 |
| AWL-07 | No wallet code in initial `/login` JS; the wallet chunks load on panel open; sizes recorded | ✓ SATISFIED under the owner's scope (codes, tables, messages lazy); residuals (b) and (c) recorded | Truth 7; AWL-07 decision |
| AWL-08 | Dependencies justified; no new high or critical advisory | ✓ SATISFIED (justification; audit carried from the prior record) | Truth 8. Owner acceptance of the existing advisories is human item 6. |

Orphaned requirements: none. All eight AWL IDs are in the plan and in ROADMAP Phase 55.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `lib/auth/core/errors.ts` | 5-6 (prior) | Wallet table and messages statically imported by the login error module | ✓ Resolved | Now type-only at `:5`; dynamic at `:52,105`. |
| `lib/auth/wallet/errors.ts` | 1 | Static import of `lib/auth/core/catalog.ts` (the whole table) | ℹ️ Info | Lazy-lane only for `/login`. It is on `/account` through `relay.ts` (see Problems). |
| `components/auth/wallet/WalletPanel.tsx` | 4, 18, 80 | Shell statically imports `errors.ts`; the picker and catalog are dynamic | ⚠️ Warning (residual (c)) | The shell is in the first load (10,085 B gzip). Owner decision, accepted under the codes-and-messages scope. |
| `components/auth/wallet/WalletPanel.tsx` | 29, 54, 63 | Wallet copy in the shell | ℹ️ Info (residual (b)) | Not in the owner's scope. |
| `docs/auth/bundle-size.md` | 116 | Cites `c2876b5` as the after commit | ⚠️ Warning (docs) | `c2876b5` is on `lane/awl-07-wallet-lazy`, not an ancestor of HEAD. The HEAD commit with the same auth tree is `b84a355`. Not edited (docs are out of scope for this pass). |
| `docs/auth/bundle-size.md` | 27, 74 | Says `lib/auth/wallet/messages.ts` is first-load text (`relayCopy`, `licences`) | ⚠️ Warning (docs) | Stale at HEAD: the client-graph walk puts `messages.ts` outside `/login`. Not edited. |
| `docs/auth/wallets.md` | 101 | Byte figures measured on Next 16.3.6 | ⚠️ Warning (docs) | Carried from the prior record. |
| `lib/auth/wallet/evm.test.ts` | 138 | Forbidden method names in a refusal test | ℹ️ Info | Expected. |
| `lib/auth/wallet/registry.ts` | 42 | `excluded` read only by tests and docs | ℹ️ Info | Intended by AWL-01. |
| `package.json` | 46 | Devdependency pinned exactly (`2.117.2`) while `@supabase/supabase-js` uses a caret | ℹ️ Info | Not a defect: the exact pin is the reason given at `docs/auth/wallets.md:69`. |

## Human Verification Required

These are owner, device, provider or assistive-technology acts. None is marked passed.

1. **Reown and WalletConnect Community Licence, Reown project ID, allow-list, logo and thresholds (owner).** Accept the licence terms, create the Reown project, set `NEXT_PUBLIC_REOWN_PROJECT_ID`, add production and preview domains to the allow-list, decide on branding and privacy wording. The catch-all is offered only after this. **Open.**
2. **Real wallet apps and deep links (device).** Tap each open-in-wallet link from iOS Safari, Android Chrome and Samsung Internet, and in MetaMask, Phantom, Trust, Coinbase and OKX in-app browsers. Expected: one "Continue with" action, the canonical domain in the prompt, landing on `/account`. **Open.**
3. **Relay on a phone, and reload during a real hand-off (device).** iOS Safari tap 2 after the async read, return to the right tab, a suspended page, Android Chrome with MetaMask and Trust, a reload mid-hand-off. The only live run used a simulated wallet in headless desktop Chromium. **Open.**
4. **Real Supabase web3 grant (owner and provider).** Enable Web3 Ethereum and Solana and add `https://www.spectrumweb.co/**` to the redirect allow-list, then sign in once. The first grant creates a real user. **Open.**
5. **VoiceOver, TalkBack and old phones (device).** The sheet at 320 px; whether the owner's older phone parses and hydrates the page (floor Safari 16.4 / Chrome 94). ROADMAP SC3 names screen-reader operation. **Open.**
6. **AWL-08 advisory acceptance (owner decision).** Eleven packages are flagged high, all through GHSA-mrhx-c7xc-m3w5 (zod, range `<4.6.6`), per the prior record's audit. The figures are carried, not re-read here. The acceptance decision is the owner's. **Open.**
7. **Sign-out clears WalletConnect storage end to end (browser).** Sign in with a relay session, sign out, and check `wc@2`, `@appkit` localStorage and `WALLET_CONNECT_V2_INDEXED_DB`. No e2e seeds the library's state. **Open.**
8. **AWL-07 reading of ROADMAP SC4 (owner decision).** Decide whether "no wallet code" covers the WalletPanel shell (residual (c), 10,085 B gzip). If it does, the shell must move behind a dynamic import and the bundle re-measured. **Accepted.** Owner decision, accepted under the codes-and-messages scope; the shell stays in the first load. This is a scope decision; it is not counted as a pass or a failure.

## Unverified Items

- `e2e/auth-extensions.spec.ts` at HEAD: not run; no log. The other four phase 55 specs ran at `f0896de` (see E2E evidence): 157 of 158 passed, with the recorded keyboard flake.
- Bundle-level `--forbid` marker check on the AWL-07 after build. `docs/auth/bundle-size.md:105` covers a0e7a01 only. The source-level walk covers C2 here.
- Bundle sizes at HEAD: not re-measured. `docs/auth/bundle-size.md:110-116` is the measurement at `c2876b5`, whose auth-relevant tree equals HEAD's.
- Byte contents of the WalletPanel shell's boundary text (`WalletPanel.tsx:54,63`) in the first-load chunk: [INFERENCE from module membership].
- Standalone `tsc` of the app: not run. The Next build in the gate (`/tmp/gate-final.log:289`) is the only type-check evidence. `next.config.ts` sets no `typescript.ignoreBuildErrors`.
- `npm audit` figures: carried from the prior record. `/tmp/npm-audit-current.json` was not re-read in this pass.
- `/account` route client bundle: not measured after `b84a355`.
- Human items 1 to 8 above.

## Problems

- Doc: `docs/auth/bundle-size.md:116` cites commit `c2876b5` as the after-state. That commit is on `lane/awl-07-wallet-lazy` and is not an ancestor of HEAD. The HEAD commit with the same auth tree is `b84a355`. Not edited.
- Doc: `docs/auth/bundle-size.md:27` and `:74` describe `lib/auth/wallet/messages.ts` as first-load text. That was true at an earlier build (2f6cd82/914669a). At HEAD, `messages.ts` is outside the `/login` client set. Not edited.
- `/account`: `components/account/SignOutForm.tsx:4` imports `lib/auth/wallet/relay.ts`, which reaches `lib/auth/core/catalog.ts` through `lib/auth/wallet/errors.ts:1` (static, after `b84a355`). The walk from `app/account/page.tsx` confirms it. Before `b84a355`, `lib/auth/core/errors.ts` (20be3f9, imports at `:5-6`) already imported the wallet codes and messages statically, so this route already carried them. The net change to `/account` is not measured. It is outside AWL-07.
- Scratch files: the walk used `/tmp/awl07-graph.py` and `/tmp/awl07-graph-out.json` (and an account variant), all outside the worktree. They were removed after use. Only this record was written in the worktree.
- Assignment wording: the prior record's head fields read `d7e58f0`/`25ab7e9`; this record uses `previous_head: 0c41656` as instructed. The owner may want the two reconciled.

## Gaps Summary

No AWL requirement is open. AWL-07 is met under the owner's scope (codes, tables and messages lazy; sizes recorded; −618 B gzip). One decision remains with the owner: the AWL-08 advisory acceptance (human item 6). Residual (c), the WalletPanel shell, is accepted: owner decision, accepted under the codes-and-messages scope (human item 8). The e2e runs at f0896de are recorded (157 of 158 passed; one pre-existing flake, not counted as a regression). `e2e/auth-extensions.spec.ts`, the device, provider and remaining owner items remain open and are not counted as passes. Status is `human_needed`.

## Fingerprint validation

- Tool output (run 1, cwd `/tmp/swc-verify8` at HEAD 1a87bc3, relative paths, 61 implementation files): `covered_digest` `v3:sha256:427e5f63ff8c37a2df3241c08d973760d0ce7877b1e06c70e9760a4b60d5c376`, before the bundle-doc text correction at `41acdf8`. `covered_files` as written in the frontmatter (63 entries: the phase PLAN and SUMMARY, which the tool adds, and the 61 files).
- Recomputed at HEAD `ae8c75f` (relative paths, cwd the repository): after `41acdf8` changed text only in `docs/auth/bundle-size.md` (lines 27, 74 and 116; no measured value changed), the digest is `v3:sha256:38f9401a3612a2b8a7cb1618a84a3bda51fdca26636cf904404ecd4c72c139e9`. The frontmatter carries this value. The verdicts were reached at 1a87bc3 and no verdict changed.
- Validation: the tool was rerun on the record's 61 non-`.planning` entries, quotes stripped. It returned 63 entries, identical in order to `covered_files` in the frontmatter, and its `covered_digest` equals the frontmatter value.

_Verifier: gsd-verifier (refresh at HEAD 1a87bc3; AWL-07 decided on source and cited evidence; fingerprint via `gsd-tools query verification.fingerprint`, run with relative paths from /tmp/swc-verify8)._
