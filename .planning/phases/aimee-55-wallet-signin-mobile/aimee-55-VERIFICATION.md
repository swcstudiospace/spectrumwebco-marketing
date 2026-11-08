---
phase: aimee-55-wallet-signin-mobile
verified: "2026-11-04T22:24:14Z"
status: gaps_found
score: "6 of 8 AWL requirements code-verified at HEAD 931fbcc (AWL-01 to AWL-05 and AWL-07). AWL-08 figures are now correct (the wallets.md:64 false clause is gone and the lockfile claim is measured); its advisory acceptance is an owner decision, a human item. AWL-06 remains an owner gap: the Escape focus-return proof is not reproduced in this pass."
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
covered_digest: "v3:sha256:292b264d02aa8cc217affc38d694ebfffc97890508d3a38796eb7f686c1dd5cb"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "6/8 at HEAD 6f96b72 (AWL-06 focus-return gap; AWL-08 'no existing entry changed' clause false)"
  previous_head: 6f96b72
  verified_head: 931fbcc
  previous_covered_digest: "v3:sha256:b7cc9a4c984e83746ddde154d98f824761b9877c898b6ef5639302260740e4af"
  gaps_closed:
    - "AWL-08 wallets.md:64 false clause ('no existing entry changed') is removed. The row now reads '226 lockfile package entries added by 4e1f2e0 and none removed (659 to 885 at HEAD ...); 4e1f2e0 also bumps root zod 4.1.12 to 4.6.7 and changes the dev flag on 25 existing entries'. Each clause re-measured below: all four are correct."
  gaps_remaining:
    - "AWL-06 focus return: not reproduced (owner gap; see Gaps, item 1)."
    - "AWL-08 advisory GHSA-mrhx-c7xc-m3w5: owner acceptance decision (owner gap; see Gaps, item 2)."
    - "Carried: WalletPanel.tsx boundary has no vitest test (behavior_unverified)."
    - "Carried: AWL-07 sizes are historical; not re-measured at HEAD."
    - "New, outside wallets.md: committed SECURITY.md T-55-13 (lines 61 and 97) says '224 to 226' packages; measured 226 added, so the 224 figure is stale."
  regressions: "None. git diff --stat 6f96b72 931fbcc: docs/auth/wallets.md, one line (row 64). No wallet code, test, lockfile or package.json change since 6eaa6b3. Targeted vitest at 931fbcc: 13 files, 409 tests, all passed. npm audit --omit=dev at 931fbcc: 4 low, 0 moderate, 11 high, 0 critical, same packages and advisory ids as before."
  note: "Re-derived at HEAD 931fbcc in the clean worktree /tmp/swc-verify-55-g. The digest changed from b7cc9a4c... to 5c72cb7a... because docs/auth/wallets.md changed. Method check: with wallets.md restored to 6f96b72 in the worktree, the same command returns b7cc9a4c... exactly. No Playwright, lint, typecheck, full suite, preflight or build was run by this pass; the gate evidence is cited from 6f96b72 (same code). The owner's uncommitted working-tree edits are excluded."
human_verification:
  - test: "Reown relay: set NEXT_PUBLIC_REOWN_PROJECT_ID, open Other wallets on iPhone Safari and Android Chrome, connect Rainbow, sign in, return to the tab."
    expected: "Session lands on /account, or 'Sign in again' recovers a lost session."
    why_human: "Live WalletConnect relay and a real wallet app. Needs the owner's Reown project id and the licence decision (SECURITY T-55-10)."
  - test: "Live web3 grant, Ethereum and Solana, against the real GoTrue (project xpfoidcvbwmpbwodjvqb)."
    expected: "A user session is created and the page goes to /account; no transaction or network prompt appears."
    why_human: "Live provider. The grant creates a user, so only the owner runs it. Not run here."
  - test: "In-wallet browsers (MetaMask, Phantom, Trust, Coinbase Wallet, OKX) on an iPhone and an Android phone."
    expected: "One 'Continue with <wallet>' action; the signature prompt shows www.spectrumweb.co and the statement; the session lands on /account."
    why_human: "Device and third-party wallet behaviour."
  - test: "Open-in-wallet links tapped from iPhone Safari, Android Chrome and Samsung Internet."
    expected: "Each link opens the login page in the wallet browser. Record which links fail. Samsung Internet is untested everywhere."
    why_human: "Device; Samsung Internet not tested."
  - test: "The owner's older phone (model, OS and browser unknown): does the page hydrate, and do the wallet anchors work without JavaScript?"
    expected: "Anchors open the page in the wallet app; hydration status is recorded."
    why_human: "Device. The browser floor is Safari 16.4 and Chrome 94 (wallets.md Browser floor)."
  - test: "Reload the login page on a phone during a wallet hand-off."
    expected: "'Welcome back' to continue, or the restart notice after a stale record."
    why_human: "No e2e test of a page-level reload; only the reducer and storage logic are unit-tested (behavior_unverified)."
  - test: "Vendor items from wallets.md 'Unverified on device': Trust on iOS open_url, Backpack v1 versus unversioned path, OKX universal link, classic Coinbase dapp browser after August 2026."
    expected: "Each link works or is recorded as broken."
    why_human: "Vendor behaviour, device only."
  - test: "Owner decisions T-55-11 (privacy wording), T-55-12 (CAPTCHA) and the Reown licence notice placement (T-55-10)."
    expected: "Owner confirms the wording and placement."
    why_human: "Owner decisions recorded in SECURITY.md."
  - test: "Supabase dashboard, read-only: Web3 Ethereum and Solana enabled; https://www.spectrumweb.co/** in the redirect allow-list; rate_limit_web3 decision. Vercel project Node.js 22 or newer (@wallet-standard/app and base declare engines node >=22; @supabase/auth-js declares >=22.0.0)."
    expected: "Each setting matches the owner steps in wallets.md."
    why_human: "Provider dashboard and hosting, owner only."
---

> Orchestrator update (2026-11-04). The covered digest is refreshed to the value at e18d0aa, because `docs/auth/wallets.md` changed there. The AWL-08 table is fixed: five cells per row, pinned publish dates, and the 226-entry lockfile figure measured for 4e1f2e0. AWL-07: the login first load at e18d0aa is 13 scripts, 214,381 B gzip, with the documented forbid list absent (`/tmp/bundle-e18d0aa.json`). The keyboard test `e2e/auth-wallet.spec.ts:299` passed on desktop and at both mobile widths in the full run, but one passing run does not settle the flake, which failed in about 1 of 15 to 1 of 30 earlier runs. AWL-06 and the GHSA-mrhx-c7xc-m3w5 acceptance remain owner items. Status stays `gaps_found`.

# Phase 55: Wallet Sign-in on Mobile, verification record

This record covers committed HEAD **931fbcc** (branch feat/mob-closeout-2) in the clean worktree /tmp/swc-verify-55-g. The owner's uncommitted working-tree edits are excluded. Nothing in the owner repository was written and no code was changed. The worktree is removed after this record is written.

## Result

Status **gaps_found**.

- **Code criteria:** AWL-01, 02, 03, 04, 05 and 07 are met in code at HEAD and their targeted unit tests pass (409 of 409).
- **AWL-08 (figures):** the wallets.md:64 row is now correct. The lockfile clauses are measured below. The advisory acceptance (GHSA-mrhx-c7xc-m3w5) is an **owner gap**, not a code verdict of this pass.
- **AWL-06 (focus return): owner gap.** The code is present. The proof is intermittent on desktop, and the cause is not established. This pass did not reproduce it.

"Pass (code)" means the code is in place and its unit tests pass at HEAD. It does not mean live behaviour has been seen; those items are listed under human_verification.

## What changed at 931fbcc

`git diff --stat 6f96b72 931fbcc`: only `docs/auth/wallets.md`, one line (row 64, the `@reown/appkit` row of the Dependencies table). No other file changed, so `.planning`, all covered code, the lockfile and package.json are unchanged since 6f96b72 (and the wallet code, lockfile and package.json are unchanged since 6eaa6b3).

## Criteria

| AWL | Verdict | Evidence at HEAD 931fbcc |
|---|---|---|
| 01 registry and links | pass (code) | `registry.ts:21` REGISTRY; `excluded` with typed reasons. `links.ts` `walletLinkOrigin` and `landingUrl`. registry.test.ts and links.test.ts pass (targeted run below). |
| 02 detection, one action, Solana connects first | pass (code) | `detect.ts:137-139` Wallet Standard entries kept only with a `solana:` chain, `standard:connect` and a sign feature. `WalletPicker.tsx:229-231` `singleMode` and `deferring`. `solana.ts:49-55` the connect is awaited before any sign (`:55 await connect()`). Tests: detect, solana, passing. In-wallet-browser behaviour is a human item. |
| 03 signature-only via signInWithWeb3 | pass (code) | `evm.ts:13` ALLOWED_METHODS (eth_requestAccounts, eth_chainId, personal_sign); `:18` rejects every other method. `:52` a non-EOA signature throws `unsupported_account` before any round trip. `:58` `signInWithWeb3({ chain: "ethereum", ... })`. Tests: evm, siwe, passing. Live GoTrue acceptance is a human item. |
| 04 "Other wallets" lazy relay | pass (code) | `WalletPicker.tsx:236` `relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)`. `relay.ts:269-274` the literal env read, with the `import("@reown/appkit-universal-connector")` at `:270` inside the `if` (build gate; the throw is after the branch). `relay-session.ts:104-106` a load failure becomes `wallet_library_failed`. Tests: relay, relay-session, relay-interleavings, passing. Live WalletConnect is a human item. |
| 05 states, errors, resume | pass (code) | `flow.ts` WalletStep union and reducer; `errors.ts` provider and Supabase tables; `codes.ts:12` `wallet_library_failed`; `messages.ts:4` `walletMessages: Record<WalletCode, AuthMessage>`, so the compiler enforces coverage (`:65` the entry). Tests: flow, errors, relay-session, passing. Page-level reload is unit-tested only (behavior_unverified). |
| 06 accessible picker, 320 and 390 px | **owner gap** (proof) | Code present: `WalletPicker.tsx:52` `useSheet` (focus trap, Escape, body scroll lock, siblings aria-hidden); `:63` captures `returnTo`; `:72` moves focus into the dialog; `:76` restores it (`returnTo?.isConnected`). Proof: `e2e/auth-wallet.spec.ts:299-317`, whose `:313` `toBeFocused` is the failing assertion in the historical logs. No Playwright run at 931fbcc; no 6f96b72 gate log covers auth-wallet.spec.ts. See the AWL-06 note. |
| 07 no wallet code in first /login JS | pass (code; sizes historical) | `SignIn.tsx:17` imports `WalletPanel` statically; `WalletPanel.tsx:18` `import("./WalletPicker")` is dynamic. Recorded sizes: `docs/auth/bundle-size.md:108-120` (215,038 B gzip before, 20be3f9; 214,420 B after, c2876b5). A later re-measure at a0e7a01 (`bundle-size.md:100-106`, 214,966 B gzip, 2026-10-31) is on a branch that is not an ancestor of HEAD. **Not re-measured at 931fbcc.** |
| 08 dependency justification, audit | **pass (figures)**; advisory acceptance is an **owner gap** | Each direct package has a justification row (licence, cost, lazy point, maintenance). Every figure in the row 63-65 maintenance column and row 64 lockfile clause was re-measured below and is correct. Audit at HEAD: 4 low, 0 moderate, 11 high, 0 critical, the same packages as wallets.md:78. No new advisory id. Acceptance of GHSA-mrhx-c7xc-m3w5 is the owner's (Gaps, item 2). |

### AWL-08 figure check at 931fbcc (wallets.md:63-65, row 64 corrected)

Registry facts from `npm view` (read-only, 2026-11-04) and lockfile facts from `git show <commit>:package-lock.json`.

| Statement in docs | Measured | Verdict |
|---|---|---|
| `@wallet-standard/app` 1.1.1 and `@wallet-standard/base` 1.1.1 "published 2026-06-03 (both packages), 3 maintainers each" | app 1.1.1 published 2026-06-03T21:03:29.713Z, 3 maintainers; base 1.1.1 published 2026-06-03T21:03:29.904Z, 3 maintainers. Both `engines.node >=22`, Apache-2.0. Lockfile 1.1.1 for both. | correct |
| `@wallet-standard/app` "imported only by `detect.ts`" (row 63) | the only import of `@wallet-standard/app` in the tree is `lib/auth/wallet/detect.ts:1`. | correct |
| `@reown/appkit` and `@reown/appkit-universal-connector` 1.8.24 "pinned 1.8.24 published 2026-09-16 (both), 2 maintainers each" | appkit 1.8.24 published 2026-09-16T13:01:45.195Z, connector 1.8.24 published 2026-09-16T13:02:16.176Z; both 2 maintainers (cyberdrk, reown-npm-org). Connector depends on exactly `@reown/appkit` 1.8.24. package.json:25-26 exact pins. | correct |
| row 64: "226 lockfile package entries added by 4e1f2e0 and none removed (659 to 885 at HEAD)" | Lockfile, consecutive commits from 301b2d3: **4e1f2e0** 659 to 885 entries (root included), **226 added, 0 removed**; c25a75b, 4602262, 554d52a, 6f96b72 and 931fbcc add 0 entries and remove 0. The count at HEAD is 885. | correct. Wording nit: 659 is the count at 301b2d3 (before 4e1f2e0), not at HEAD; "659 at 301b2d3 to 885 at HEAD" would read unambiguously. |
| row 64: "4e1f2e0 also bumps root zod 4.1.12 to 4.6.7" | `node_modules/zod` 4.1.12 at 301b2d3, 4.6.7 at 4e1f2e0 and HEAD; changed in 4e1f2e0. Root range `^4.1.12` unchanged (package.json:41, lock root entry). | correct (the root-hoisted copy moved; the range did not) |
| row 64: "changes the dev flag on 25 existing entries" | 4e1f2e0 changes `dev` true to false on exactly 25 existing entries (all `dev` flag changes since 301b2d3 are in 4e1f2e0; c25a75b, 4602262 and later change no flags). | correct |
| row 65: `@supabase/auth-js` 2.117.2 "pinned 2.117.2 published 2026-09-25, 2 maintainers" | published 2026-09-25T10:08:15.039Z; 2 maintainers (etienne_supa, mandarini). `@supabase/supabase-js` 2.117.2 depends on exactly `@supabase/auth-js` 2.117.2. Root devDependency (package.json:46 under devDependencies). | correct |
| row 65: "test files only ... no production file imports it" | The only imports of `@supabase/auth-js` are in `lib/auth/wallet/evm.test.ts:1`, `siwe.test.ts` and `solana.test.ts:1`. Production files mention the package only in comments and test strings (`errors.ts:33`, `siwe.ts:21`). | correct |
| Supply chain table, line 78: "4 low, 0 moderate, 11 high, 0 critical; eight `@reown/appkit*` packages, `@coinbase/cdp-sdk`, `abitype`, `zod`" | `npm audit --omit=dev` at 931fbcc: low 4, moderate 0, high 11, critical 0. High set: `@coinbase/cdp-sdk`, `@reown/appkit`, `-controllers`, `-pay`, `-scaffold-ui`, `-ui`, `-universal-connector`, `-utils`, `-wallet`, `abitype`, `zod`. | correct |
| row 80: `@reown/appkit-wallet` pins zod 3.22.4 exactly; `@coinbase/cdp-sdk` needs `^3.25.76` | lock: `node_modules/@reown/appkit-wallet/node_modules/zod` 3.22.4 (its dependency is `3.22.4`); `node_modules/@coinbase/cdp-sdk/node_modules/zod` 3.25.76 (dependency `^3.25.76`). Root zod 4.6.7 is the only root copy. | correct |
| row 80: advisory GHSA-mrhx-c7xc-m3w5 (zod, `<4.6.6`) is the only advisory behind the high entries; `deepmerge` carries GHSA-gcqx-w48m-w2h4 (low) | audit: zod high via GHSA-mrhx-c7xc-m3w5 `<4.6.6` (nodes: the two nested 3.x copies); deepmerge low via GHSA-gcqx-w48m-w2h4. `fixAvailable` false for zod and @reown/appkit*, true for @coinbase/cdp-sdk and abitype. | correct |

Other row 63-65 sentences (licence, "about 0.9 KB gzip", "npm 11 skipped the install scripts of four packages") were not re-measured: the gzip cost and install-script count need a bundle and an install, outside this pass.

### AWL-06 note

The focus-return proof is not reproduced. This pass did not run Playwright, per the gate rules. Code path at 931fbcc: `openWallets` (`auth-wallet.spec.ts:202-206`) focuses and presses the wallet key on desktop. `useSheet` reads `document.activeElement` at mount (`WalletPicker.tsx:63`) and restores focus at unmount (`:76`, guarded by `returnTo?.isConnected`). The cause stays open. The owner's next step: run the focus test with a Playwright trace that records `document.activeElement` at Escape and 100 ms later, on desktop, repeated; then either fix the capture or accept the flake in writing.

## Evidence run at HEAD

- Targeted vitest, one process, 13 files: lib/auth/wallet/{registry,links,detect,solana,evm,siwe,flow,errors,relay,relay-session,relay-interleavings}.test.ts, lib/auth/screen.test.ts, lib/auth/core/errors.test.ts. Result: 13 files passed, 409 tests passed, exit 0. Log: /tmp/swc-verify-out4/55/vitest-931fbcc.log.
- `npm audit --omit=dev --json` at 931fbcc: exit 1 (vulnerabilities present), counts above. Output: /tmp/swc-verify-out4/55/audit-931fbcc.json.
- Lockfile measurement: `git show <commit>:package-lock.json` for 301b2d3, 4e1f2e0, c25a75b, 4602262, 554d52a, 6f96b72 and 931fbcc, compared entry by entry (scripts and outputs in /tmp/swc-verify-out4/55/: lockdiff.mjs, direct.mjs). Direct 301b2d3 to HEAD: 226 added, 0 removed, 39 existing entries changed version/resolved/integrity, 25 flag-only changes; with the root entry (dependencies changed) the existing-entry count is 65, as the previous record said.
- `npm view` (read-only registry): `time`, `maintainers`, `engines`, `license`, `dependencies` for the pinned versions.
- Gate evidence cited from the orchestrator, not re-run (same code at 6f96b72; 931fbcc changes only one docs line): lint exit 0 (/tmp/final6f9-lint.log); tsc convex exit 0 (/tmp/final6f9-tsc-convex.log); tsc root exit 0 after the preflight build (/tmp/final6f9-tsc-rerun.log); full vitest 205 files and 4148 tests (/tmp/final6f9-test.log); preflight ok (/tmp/final6f9-preflight.log); auth-sweep 68 passed (/tmp/final6f9-auth-sweep.log); auth-extensions 20 passed (/tmp/final6f9-auth-extensions.log). At 6eaa6b3, unchanged in code: login.spec.ts 14, auth-oauth.spec.ts 58, auth-phone.spec.ts 15 (/tmp/e2e-6ea-*.log).
- gsd-tools `query verification.fingerprint` (below).

## Evidence not re-observed at HEAD

- **e2e auth-wallet.spec.ts focus and wallet tests:** no run at 931fbcc covers `e2e/auth-wallet.spec.ts`. Wallet e2e evidence is historical only.
- **Bundle sizes:** taken from 20be3f9 and c2876b5 (`docs/auth/bundle-size.md`), and from a0e7a01 on another branch. Not measured at HEAD. The wallets.md Build gate table (2026-10-28) is a separate private build.
- **Typecheck and lint of the wallet files:** covered by the orchestrator's gate logs above, not re-run by this pass.

## Covered-scope note

The wallet code also reads `lib/auth/core/{environment,pending,methods,messages,flow,log,body,report,rate-limit}.ts`. None is in covered_files, and this pass did not re-derive them. The covered_files list is kept at the previous 61 source entries (plus the two .planning entries the fingerprint tool reports), so the digest is comparable within the method. `components/auth/AuthKeys.tsx` hosts the wallet key and the focus target the AWL-06 test relies on, and it is not in covered_files. The owner should consider adding it.

`.planning/REQUIREMENTS.md` marks AWL-06 and AWL-08 "[x]" and "Complete". This record disagrees on both. The owner should reconcile them.

The committed `.planning/phases/aimee-55-wallet-signin-mobile/aimee-55-VERIFICATION.md` is an older record (its frontmatter names HEAD 1a87bc3 and status human_needed). It is not the current record. This file supersedes it for HEAD 931fbcc only.

## Gaps for the owner (no code changed here)

1. **AWL-06 focus return (owner gap).** Intermittent desktop failure of `e2e/auth-wallet.spec.ts:299`, `:313` `toBeFocused`. Not reproduced in this pass. Next step: a Playwright trace that records `document.activeElement` at Escape and 100 ms later, on desktop, over repeated runs. Then fix the cause or accept the flake in writing.
2. **AWL-08 advisory GHSA-mrhx-c7xc-m3w5 (owner gap, decision).** Eleven high entries (the eight `@reown/appkit*` packages, `@coinbase/cdp-sdk`, `abitype`, `zod`), all through the same advisory (zod `<4.6.6`, nested 3.x copies). No new advisory id. The high count was 3 before the install, 13 after it (wallets.md:77), and 11 on the current lockfile (the wallets.md:78 re-run, reproduced at 931fbcc). The acceptance is the owner's. CONTEXT D-12 says "no new high or critical advisory"; SEC-16 accepted the risk at the security gate, but the owner records the final call.
3. **Figure wording, wallets.md:64 (optional, not a gate).** "659 to 885 at HEAD" should read "659 at 301b2d3 to 885 at HEAD". The figures themselves are correct.
4. **Stale count, committed SECURITY.md (outside this commit).** `aimee-55-SECURITY.md:61` and `:97` say "224 to 226" new packages. Measured: 226 added, none removed. REVIEW.md:106 notes the 224 is unexplained in the sources. The owner should change SECURITY.md to 226 (or cite the basis for 224).
5. **Test gap, carried.** `WalletPanel.tsx:14-68` (lazy picker load and the "The wallet options didn't load" / Try again boundary) has no vitest test. behavior_unverified.
6. **Re-measure, carried.** AWL-07 sizes are from c2876b5 (and a0e7a01 on another branch). Wallet files changed after c2876b5 (`AuthKeys.tsx` onConfirm prop, `SignIn.tsx` prop, `WalletPanel.tsx` override modifiers, a `relay.ts` comment) were not measured in a build at HEAD.

## Observations (not gating)

- `docs/auth/sms.md:44` changed at 6f96b72. It is a phase 56 file, not in this phase's covered list, and it is not verified here.
- The three Build-gate bundle figures (213,782 / 214,202 B, 2026-10-28), the a0e7a01 figure (214,966 B, 2026-10-31) and the AWL-07 figures (214,420 B, c2876b5; 214,573 B at 6f96b72 in the prior pass) are different builds. None is a HEAD measurement.

## Digest

`covered_digest` is the verbatim output of `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/phases/aimee-55-wallet-signin-mobile <61 covered source files>`, run from the worktree root at 931fbcc. The 61 source files are the frontmatter list minus the two .planning entries. Digest: `v3:sha256:5c72cb7ab3df4dc46d03cc3463927354db1456f1d548fbd16bed278d574a7261`. It differs from the previous record's `b7cc9a4c...` because `docs/auth/wallets.md` changed. Method check: with wallets.md restored to 6f96b72 the same command returns `b7cc9a4c...` exactly.

_Verifier: gsd-verifier-style pass, read-only at HEAD 931fbcc in a clean worktree. One targeted vitest run, read-only registry and audit queries, lockfile measurements per commit. No Playwright, lint, typecheck, full suite, preflight or build run here._
