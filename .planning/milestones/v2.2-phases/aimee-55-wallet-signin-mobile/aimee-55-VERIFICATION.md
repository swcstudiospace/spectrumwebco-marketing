---
phase: aimee-55-wallet-signin-mobile
verified: "2026-11-15T00:24:52Z"
status: gaps_found
score: "6 of 8 AWL requirements code-verified at HEAD 8356f06 (AWL-01 to AWL-05 and AWL-07). AWL-08: figures verified and the GHSA-mrhx-c7xc-m3w5 acceptance is owner-recorded (SECURITY T-55-13), but happy-dom, a new devDependency, has no written justification (gap). AWL-06: the focus-return proof still needs a live run (owner gap)."
covered_files:
  - ".planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/aimee-55-01-PLAN.md"
  - ".planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/aimee-55-01-SUMMARY.md"
  - "app/api/auth/event/route.ts"
  - "app/auth/callback/route.ts"
  - "app/auth/start/[provider]/route.ts"
  - "app/login/page.tsx"
  - "components/account/SignOutForm.tsx"
  - "components/auth/AuthKeys.tsx"
  - "components/auth/EmailPanel.tsx"
  - "components/auth/SignIn.tsx"
  - "components/auth/phone/PhonePanel.tsx"
  - "components/auth/wallet/WalletList.tsx"
  - "components/auth/wallet/WalletPanel.dom.test.tsx"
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
  - "lib/auth/core/methods.ts"
  - "lib/auth/core/record-member.ts"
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
  - "lib/auth/wallet/wallet-panel.test.ts"
  - "lib/content.ts"
  - "next.config.ts"
  - "package-lock.json"
  - "package.json"
  - "public/licenses/reown-appkit-license.md"
  - "public/licenses/walletconnect-community-license.md"
covered_digest: "v3:sha256:86b6d56cc49c483d1f8b329d601a9ee73c1c46e53a18e3812e968171911e47b2"
behavior_unverified: 2
overrides_applied: 0
re_verification:
  previous_status: gaps_found
  previous_score: "6/8 at HEAD 931fbcc (AWL-06 focus-return gap; AWL-08 advisory acceptance pending owner)"
  previous_head: 931fbcc
  verified_head: 8356f06
  previous_covered_digest: "v3:sha256:292b264d02aa8cc217affc38d694ebfffc97890508d3a38796eb7f686c1dd5cb"
  gaps_closed:
    - "AWL-08 advisory acceptance: owner decision recorded for GHSA-mrhx-c7xc-m3w5 in aimee-55-SECURITY.md T-55-13 ('ACCEPTED (SEC-16) by the project owner, 2026-11-15', line 61). This is a decision, not a code change."
    - "SECURITY.md stale package count: T-55-13 now says 226 packages (lines 61 and 97); no '224' remains. Measured: 226 production lockfile entries added since 301b2d3, none removed."
    - "WalletPanel picker boundary (carried gap): WalletPanel.dom.test.tsx (added in 7469606) covers the fallback copy, Try again, and the wallet_library_failed report. Its pass is not observed in this pass (behavior_unverified)."
    - "AWL-08 wallets.md:64 false 'no existing entry changed' clause: still corrected at HEAD."
  gaps_remaining:
    - "AWL-06 focus return: the live Playwright trace is still required (owner gap; Gaps, item 1). The useSheet focus code changed since 931fbcc: mount and unmount moved from useEffect to useLayoutEffect (WalletPicker.tsx:53, introduced by 9188502)."
    - "AWL-08 justification: happy-dom 21.0.4 (devDependency, package.json:54) has no written justification in docs/auth/wallets.md (Gaps, item 2)."
    - "AWL-08 table stale: wallets.md:64 says 885 lockfile entries at HEAD; HEAD has 891. wallets.md:80 says fixAvailable is false for every @reown/appkit* package; @reown/appkit-scaffold-ui reports true."
    - "AWL-07 not measured at HEAD. PhonePanel.tsx (phase 56, statically imported by SignIn.tsx:15) now imports record-member.ts, so first-load bytes changed after the last recorded measurement."
    - "Dead fields: AuthMethods.relay and AuthMethods.captcha (methods.ts:84) have no reader in components, lib or app (Gaps, item 4)."
    - "Carried: a page-level reload during hand-off is unit-tested only (behavior_unverified)."
  regressions: "None established by inspection. Covered wallet code changed since 931fbcc only in WalletPicker.tsx (useSheet layout effect; recordMember on the verified branches), WalletPanel.tsx (catalog-failure guard) and methods.ts (relay and captcha flags). The net diff of every other covered wallet module is empty. No test was run in this pass, so no regression is observed, only found absent by reading."
  note: "The pin 931fbcc is not an ancestor of main HEAD 8356f06 (merge-base 46022624; 931fbcc sits on feat/mob-closeout-2). 'Changed since the pin' is therefore a content diff between two branch tips, not a history walk. Re-derived at HEAD 8356f06 with a clean tree (git status empty). The phase directory moved to .planning/milestones/v2.2-phases/; the old .planning/phases path does not exist. No tests, Playwright, lint, typecheck or build were run in this pass."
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
    why_human: "Owner decisions still open in aimee-55-SECURITY.md (lines 88 to 90)."
  - test: "Supabase dashboard, read-only: Web3 Ethereum and Solana enabled; https://www.spectrumweb.co/** in the redirect allow-list; rate_limit_web3 decision. Vercel project Node.js 22 or newer (@wallet-standard/app and base declare engines node >=22; @supabase/auth-js declares >=22.0.0)."
    expected: "Each setting matches the owner steps in wallets.md."
    why_human: "Provider dashboard and hosting, owner only."
  - test: "Keyboard focus return in the picker, desktop: run e2e/auth-wallet.spec.ts 'keyboard: Tab stays in the sheet' repeatedly with a Playwright trace that records document.activeElement at Escape and 100 ms later."
    expected: "Focus lands on the wallet key after Escape on every run; if it does not, the cause is found and fixed, or the flake is accepted in writing."
    why_human: "Intermittent in earlier runs (about 1 in 15 to 1 in 30). One passing run in the full suite does not settle it. Needs a live browser run on HEAD 8356f06."
---

> Verifier update (2026-11-15, HEAD 8356f06). Re-derived at HEAD from a clean tree. The GHSA-mrhx-c7xc-m3w5 acceptance is recorded as an owner decision in aimee-55-SECURITY.md T-55-13. AWL-06 focus return still needs a live run. Status stays `gaps_found`, for AWL-06 and the happy-dom justification gap.

# Phase 55: Wallet Sign-in on Mobile, verification record

This record covers committed HEAD **8356f06** (branch main, clean tree). The pin of the previous record, **931fbcc** (branch feat/mob-closeout-2), is not an ancestor of HEAD; the "since the pin" statements below are content comparisons between the two branch tips. Nothing in the repository was written and no code was changed.

## Result

Status **gaps_found**.

- **Code criteria:** AWL-01, 02, 03, 04, 05 and 07 are met in code at HEAD. Their targeted unit tests were last run at 931fbcc (409 of 409 passed); their files are unchanged net, so that result is carried, not re-run here.
- **AWL-08:** the figures are verified. The advisory acceptance (GHSA-mrhx-c7xc-m3w5) is now an owner decision, recorded in aimee-55-SECURITY.md T-55-13. **Open gap:** `happy-dom` 21.0.4 is a new devDependency with no written justification in `docs/auth/wallets.md`, and AWL-08 requires one for every new dependency.
- **AWL-06 (focus return): owner gap.** The code is present and changed since the pin (useLayoutEffect). The intermittent proof was not reproduced in this pass and needs a live run on HEAD.

"Pass (code)" means the code is in place and its unit tests pass at 931fbcc, the tree the unchanged files still come from. It does not mean live behaviour has been seen; those items are listed under human_verification.

## What changed since the pin 931fbcc

Content diff `git diff --stat 931fbcc 8356f06` over the phase paths, net of commits that reverted each other:

Wallet code and tests:
- `components/auth/wallet/WalletPicker.tsx`: `useSheet` mount and unmount moved from `useEffect` to `useLayoutEffect`, so focus moves before paint (introduced by 9188502). Imports `recordMember` and calls it on the two verified branches (`:199` relay, `:395` injected), before `window.location.assign(next)` (introduced by 78b8d07, phase 57).
- `components/auth/wallet/WalletPanel.tsx`: a failure-attempt guard so a late catalog import cannot report a stale failure (`:74`, introduced by 9188502). The boundary now renders at `:39`, the fallback copy at `:54`, Try again at `:63`.
- `components/auth/wallet/WalletPanel.dom.test.tsx`: new (7469606). happy-dom per-file environment (`:1`); tests the fallback, Try again, and the `wallet_library_failed` report.
- `lib/auth/wallet/wallet-panel.test.ts`: new. Covers the catalog resolve and reject outcomes across current, retry and unmount.
- `lib/auth/core/methods.ts`: adds `relay` and `captcha` flags (`:84`), and `reownProjectId` and `turnstileSiteKey` to the env with literal `process.env` reads (07a2c3d). No component, lib or app file reads `.relay` or `.captcha` (grep at HEAD). Only `methods.test.ts` (updated net) pins them.
- `lib/auth/core/record-member.ts`: new (78b8d07). Best-effort `POST /auth/member` with `keepalive`, 3-second timeout.

Net-identical since the pin (empty `git diff --stat`): `registry.ts`, `links.ts`, `detect.ts`, `evm.ts`, `siwe.ts`, `solana.ts`, `flow.ts`, `errors.ts`, `codes.ts`, `messages.ts`, `relay.ts`, `relay-session.ts`, every wallet `*.test.ts` already listed, `WalletList.tsx`, `WalletRelay.tsx`, `wallet.css`, `SignIn.tsx`, `AuthKeys.tsx`, `e2e/auth-wallet.spec.ts`, `e2e/auth-extensions.spec.ts`.

Other changes in the covered set:
- `package.json`: adds devDependency `happy-dom` `^21.0.4` (line 54). Introduced by 7556383 (the listing lane); used by `WalletPanel.dom.test.tsx` and `components/listing/ListingGrid.dom.test.tsx`.
- `package-lock.json`: +73 lines, 6 new dev entries (happy-dom 21.0.4, `entities` 7.0.1 nested, `whatwg-mimetype`, `@types/whatwg-mimetype`, `@types/ws`, `buffer-image-size`). Zero production entries changed since the pin.
- `docs/auth/wallets.md`: row 64 wording (still 885 at HEAD; now 891, see AWL-08 table). `docs/auth/bundle-size.md`: new notes for 8e74a2a and 1b393b5, neither an ancestor of HEAD.
- `components/auth/phone/PhonePanel.tsx` (phase 56, statically imported by `SignIn.tsx:15`): imports `recordMember` and calls it on success. Not wallet code, but it changes the `/login` first-load JavaScript.
- `next.config.ts`: comment wording only. The build gate (`:8`, `NEXT_PUBLIC_REOWN_PROJECT_ID` define) is unchanged.
- `e2e/login.spec.ts`: +3 -2, unrelated to the wallet blocks. The two superseded wallet blocks (D-19) are absent at HEAD; the file mentions the wallet key only in key-presence checks (`:40`, `:44`).
- `lib/content.ts`: the `noWallet` string is absent (grep).

## Criteria

| AWL | Verdict | Evidence at HEAD 8356f06 |
|---|---|---|
| 01 registry and links | pass (code) | `registry.ts:21` REGISTRY; `registry.ts:42` `excluded` with typed reasons. `links.ts:11` `walletLinkOrigin`, `links.ts:19` `landingUrl`. Net diff since the pin: none. |
| 02 detection, one action, Solana connects first | pass (code) | `detect.ts:137-139`: Wallet Standard entries are kept only with a `solana:` chain, `standard:connect` and a sign feature. `WalletPicker.tsx:232` `singleMode` and `:234` `deferring` (moved from `:229-231`). `solana.ts:55` `await connect()` before any sign. Net diff in detect and solana: none. In-wallet-browser behaviour is a human item. |
| 03 signature-only via signInWithWeb3 | pass (code) | `evm.ts:13` ALLOWED_METHODS (`eth_requestAccounts`, `eth_chainId`, `personal_sign`); `evm.ts:18` rejects every other method. `evm.ts:52` a non-EOA signature throws `unsupported_account` before any round trip. `evm.ts:58` `signInWithWeb3({ chain: "ethereum", ... })`. No `captchaToken` in `lib/auth/wallet` or `components/auth/wallet` (T-55-12). Live GoTrue acceptance is a human item. |
| 04 "Other wallets" lazy relay | pass (code) | `WalletPicker.tsx:239` `relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)`, moved from `:236`. `WalletRelay.tsx:11` reads the same variable for `PROJECT_ID`. `relay.ts:269-270`: the literal env read guards the `import("@reown/appkit-universal-connector")`. `relay-session.ts:104-106`: a load failure becomes `wallet_library_failed`. Build gate `next.config.ts:8`. Net diff in relay and relay-session: none. Live WalletConnect is a human item. |
| 05 states, errors, resume | pass (code) | `flow.ts:7` WalletStep union; `errors.ts` normalizer; `codes.ts:12` `wallet_library_failed`; `messages.ts:4` `Record<WalletCode, AuthMessage>` (the compiler enforces coverage), entry at `messages.ts:65`. The old copy is gone: `noWallet` absent from lib, components, app and e2e; "No wallet found in this browser" appears only as a negative assertion at `e2e/auth-wallet.spec.ts:291`. D-19 done: `e2e/login.spec.ts` holds no old wallet block. Page-level reload is unit-tested only (behavior_unverified). |
| 06 accessible picker, 320 and 390 px | **owner gap** (proof) | Code: `WalletPicker.tsx:53` `useSheet` (focus trap; Escape at `:95`; body scroll lock; siblings `aria-hidden`); `:65` captures `returnTo`; `:74` moves focus into the dialog; `:78` restores it (`returnTo?.isConnected`). Changed since the pin: the mount and unmount effect is `useLayoutEffect` (introduced by 9188502). Proof: `e2e/auth-wallet.spec.ts:299-317` (test at `:299`, Escape at `:311`, `toBeFocused` at `:313`), unchanged since the pin; no run at HEAD in this pass. See the AWL-06 note. |
| 07 no wallet code in first /login JS | pass (code; sizes not measured at HEAD) | `SignIn.tsx:17` imports `WalletPanel` statically (the shell). `WalletPanel.tsx:18` `import("./WalletPicker")` and `WalletPanel.tsx:85` `import("@/lib/auth/core/catalog")` are dynamic. `lib/auth/core/errors.ts` imports (lines 1-8) carry no wallet message module; its `WalletCode` import is type-only and erased. Recorded sizes (`docs/auth/bundle-size.md`): 20be3f9 before, 215,038 B gzip; c2876b5 after, 214,420 B. 8e74a2a: 13 scripts, 214,381 B, with a content check that none contains `reown`, `appkit`, `walletconnect`. 1b393b5: 13 scripts, 214,410 B, with no `--forbid` run. None of these commits is an ancestor of 8356f06. Not measured at HEAD. |
| 08 dependency justification, audit | **figures pass; advisory accepted (owner); justification gap** | Production audit at HEAD: 4 low, 0 moderate, 11 high, 0 critical; the same packages and the same GHSA-mrhx-c7xc-m3w5 path as wallets.md:78. Advisory acceptance: owner decision recorded (SECURITY T-55-13). New since the pin: `happy-dom` 21.0.4 devDependency (`package.json:54`) with 6 dev lock entries; no written justification in `wallets.md`. Dev-inclusive audit is identical at the pin and at HEAD (4 low, 8 moderate, 11 high, 0 critical), so happy-dom adds no advisory. |

### AWL-08 figure check at 8356f06 (wallets.md:63-65, :78, :80)

Lockfile facts from `package-lock.json` at each commit (script `/tmp/v55/lockdiff.mjs`). Registry facts for `happy-dom` from `npm view` (read-only). Audit facts from `npm audit` run in a temporary directory built from the commit's `package.json` and `package-lock.json`.

| Statement in docs | Measured at 8356f06 | Verdict |
|---|---|---|
| row 63 `@wallet-standard/app` 1.1.1, "imported only by `detect.ts`" | `detect.ts:1` is the only import; `package.json:31` `^1.1.1`. Registry facts (published 2026-06-03, 3 maintainers) were queried at 931fbcc, not again here. Production lock entries unchanged since the pin. | correct (not re-queried) |
| row 64 `@reown/appkit` and connector pinned exactly at 1.8.24 | `package.json:25-26` exact `1.8.24`. | correct |
| row 64 "226 lockfile package entries added by 4e1f2e0 and none removed (659 at 301b2d3 ...)" | From 301b2d3 to HEAD: 659 to 891; 232 added, of which 226 production (the 4e1f2e0 set) and 6 dev (happy-dom family); 0 removed; 39 existing entries changed version, resolved or integrity; 25 flag-only dev changes. The 226 production figure holds. | correct for 226 |
| row 64 "885 at 4e1f2e0 and HEAD" | HEAD has 891 entries. The 6 dev entries came in with happy-dom (7556383, 7469606). 885 is correct for 4e1f2e0 only. | **stale: change to 891 at HEAD** |
| row 65 `@supabase/auth-js` 2.117.2, "test files only" | The three imports are `evm.test.ts:1`, `siwe.test.ts:1`, `solana.test.ts:1`; `package.json:46` exact `2.117.2`. | correct |
| row 78 prod audit 4 low, 0 moderate, 11 high, 0 critical | 4 low, 0 moderate, 11 high, 0 critical; the same 11 entries. | correct |
| row 80 `fixAvailable` false for `zod` and `@reown/appkit*`, true for `@coinbase/cdp-sdk` and `abitype` | `@reown/appkit-scaffold-ui` reports `fixAvailable: true`. The other `@reown/appkit*` and `zod` report false; `@coinbase/cdp-sdk` and `abitype` report true. | **one package wrong: `@reown/appkit-scaffold-ui`** |
| row 80 `@reown/appkit-wallet` pins zod 3.22.4; `@coinbase/cdp-sdk` needs `^3.25.76` | Production lock unchanged since the pin, and the pin measured these. Not re-measured here. | correct at the pin; unchanged |
| happy-dom (no row) | MIT; `engines.node >=20.0.0`; one maintainer listed (`davidortner`); last modified 2026-10-20. Dependencies: `ws` ^8.21.0, `entities` ^7.0.1, `whatwg-mimetype` ^3.0.0, `buffer-image-size` ^0.6.4, `@types/ws`, `@types/whatwg-mimetype`, `@types/node` >=20. | **missing row** |

Not re-measured: the gzip cost in row 63 ("about 0.9 KB gzip") and the install-script count in row 64 need a bundle and an install, outside this pass.

### AWL-06 note

The focus-return proof is not reproduced. This pass ran no Playwright, per the rules. Code path at 8356f06: `openWallets` (`e2e/auth-wallet.spec.ts:202-206`) focuses and presses the wallet key on desktop. `useSheet` reads `document.activeElement` at mount (`WalletPicker.tsx:65`) and restores focus at unmount (`:78`, guarded by `returnTo?.isConnected`). It now runs in `useLayoutEffect` (since 9188502), so the earlier intermittent runs (at 931fbcc) and any run at HEAD are different code. The cause stays open. The owner's next step: run the focus test on HEAD with a Playwright trace that records `document.activeElement` at Escape and 100 ms later, on desktop, repeated; then either fix the capture or accept the flake in writing.

## Evidence run at HEAD

- Read-only git at 8356f06: `git status --porcelain` (empty); `git merge-base --is-ancestor 931fbcc 8356f06` (exit 1, not an ancestor); `git diff --stat 931fbcc 8356f06` over the phase paths; `git grep -n` for every anchor in the criteria table.
- `npm audit --omit=dev --json` at 8356f06: exit 1; 4 low, 0 moderate, 11 high, 0 critical. Output `/tmp/v55/audit-prod-8356f06.json`.
- `npm audit --json` (all dependencies) at 8356f06 and at 931fbcc: both 4 low, 8 moderate, 11 high, 0 critical. The 8 moderates are eslint, typescript-eslint and minimatch dev-tooling findings present at both commits. Outputs `/tmp/v55/audit-all-8356f06.json`, `/tmp/v55/audit-all-931fbcc.json`.
- Lockfile diff, `/tmp/v55/lockdiff.mjs`: 301b2d3 to 8356f06: 659 to 891, 232 added (226 production, 6 dev), 0 removed, 39 changed, 25 flag-only. 931fbcc to 8356f06: 885 to 891, 6 dev added, 0 production changed, 0 removed.
- `npm view happy-dom@21.0.4 license engines`, `time.modified`, `maintainers`, `dependencies` (read-only registry).
- gsd-tools `query verification.fingerprint` (below).
- Not run in this pass: vitest, tsc, lint, Playwright, build, bundle measurement. The gate evidence cited by the previous pass is for 6f96b72 and is not re-cited as HEAD evidence.

## Evidence not re-observed at HEAD

- **e2e auth-wallet.spec.ts focus and wallet tests:** no run at 8356f06. Wallet e2e evidence is historical only.
- **Unit tests at HEAD:** the 13-file targeted set from 931fbcc (`lib/auth/wallet/{registry,links,detect,solana,evm,siwe,flow,errors,relay,relay-session,relay-interleavings}.test.ts`, `lib/auth/screen.test.ts`, `lib/auth/core/errors.test.ts`) is unchanged net, but `lib/auth/core/methods.test.ts` changed and two new files (`components/auth/wallet/WalletPanel.dom.test.tsx`, `lib/auth/wallet/wallet-panel.test.ts`) have never been run in this record.
- **Bundle sizes:** taken from 20be3f9, c2876b5, 8e74a2a and 1b393b5 (`docs/auth/bundle-size.md`). Not measured at HEAD; the changed `PhonePanel.tsx` changes the first load.
- **Typecheck and lint:** `methods.ts` changed its exported `AuthMethods` type. The one literal that builds it without the new fields (`screen.test.ts:53`) is typed through `Pick<AuthMethods, ...>` (`screen.ts:42`), so it still compiles by inspection. Not run.

Commands for the orchestrator to run (not run here):
- `npx vitest run --project node components/auth/wallet/WalletPanel.dom.test.tsx lib/auth/wallet/wallet-panel.test.ts lib/auth/core/methods.test.ts lib/auth/screen.test.ts lib/auth/core/errors.test.ts lib/auth/wallet`
- `npx tsc --noEmit` at the repo root.
- `npx playwright test e2e/auth-wallet.spec.ts --grep "keyboard: Tab stays" --repeat-each 10 --trace on`
- Keyless production build at HEAD, then `node scripts/auth-bundle-size.mjs --base <url> --route /login --forbid "w3m_,wc@2,@walletconnect,walletconnect.org,walletconnect.com,@reown"`, as in bundle-size.md's "Method".

## Covered-scope note

The covered list now includes `lib/auth/core/methods.ts`, `lib/auth/core/record-member.ts`, `components/auth/AuthKeys.tsx` (the wallet key and the focus target the AWL-06 test relies on; the previous record asked for it), `components/auth/wallet/WalletPanel.dom.test.tsx` and `lib/auth/wallet/wallet-panel.test.ts`. The phase directory path is corrected to `.planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/`.

The wallet code also reads `lib/auth/core/{environment,pending,body,report,rate-limit,log,flow,messages}.ts`. None of them is in covered_files, and this pass did not re-derive them. `lib/auth/core/flow.ts` and `messages.ts` have no net change since the pin (not in the diff stat); `rate-limit.ts` changed (3 lines, outside wallet scope). `components/auth/phone/PhonePanel.tsx` is covered, but its phase 56 change is not evaluated here beyond the first-load note.

`.planning/REQUIREMENTS.md` still marks AWL-06 and AWL-08 "[x]" and "Complete" (lines 177 and 179; table rows 454 and 456). This record disagrees on both. The owner should reconcile them after the AWL-06 proof.

## Gaps for the owner (no code changed here)

1. **AWL-06 focus return (owner gap).** Intermittent desktop failure of `e2e/auth-wallet.spec.ts:299`, `:313` `toBeFocused`. Not reproduced in this pass, and the focus code changed since the pin (useLayoutEffect, 9188502). Next step: the Playwright trace in the human_verification item, on HEAD, over repeated runs. Then fix the cause or accept the flake in writing.
2. **AWL-08 justification for happy-dom (gap).** `happy-dom` 21.0.4 (`package.json:54`) is a new dependency with no row in `docs/auth/wallets.md`. Add a justification row (licence MIT; devDependency only; used by `WalletPanel.dom.test.tsx` and `ListingGrid.dom.test.tsx`; lazy point: test-only, not in any bundle; engines `>=20`; maintenance from `npm view`). Also correct row 64's "885 at HEAD" to 891 and row 80's `fixAvailable` list to include `@reown/appkit-scaffold-ui`.
3. **AWL-08 advisory acceptance (closed by owner decision).** GHSA-mrhx-c7xc-m3w5 is accepted per aimee-55-SECURITY.md T-55-13 (`ACCEPTED (SEC-16) by the project owner, 2026-11-15`). No new advisory id; 11 high entries, all through this one GHSA; `fixAvailable: false` for zod and the `@reown/appkit*` packages (except scaffold-ui, see item 2). CONTEXT D-12 ("no new high or critical advisory") is satisfied on the advisory-id reading and accepted on the GHSA path by the owner.
4. **Dead fields `AuthMethods.relay` and `.captcha` (methods.ts:84).** Nothing reads them. Either wire the picker to them so there is one source for the AWL-04 gate, or remove them (the clean-cutover rule). Owner or implementer decision.
5. **AWL-07 at HEAD.** Keyless build and a bundle check with `--forbid` at 8356f06. The 1b393b5 entry recorded no forbid run; `PhonePanel.tsx` has changed the first load since 8e74a2a.
6. **Tests at HEAD.** Run the commands listed under "Evidence not re-observed at HEAD". The new DOM test and the new wallet-panel test have never been run in this record.
7. **REQUIREMENTS.md** AWL-06 and AWL-08 status disagrees with this record (see the covered-scope note).
8. **Owner decisions still open (human):** T-55-10 (Reown licence notice placement), T-55-11 (privacy wording), T-55-12 (CAPTCHA). Recorded at aimee-55-SECURITY.md lines 88-90.
9. **Test environment (CONTEXT D-18).** D-18 says "Vitest node project only (no jsdom)". The DOM test sets `happy-dom` per file (`WalletPanel.dom.test.tsx:1`), and the listing lane does the same. Owner: record the deviation in CONTEXT or change the approach.

## Observations (not gating)

- `docs/auth/mobile-troubleshooting.md:21` names "No wallet found" as a symptom label. That is documentation, not product copy, and the product string is gone. Docs lane.
- `WalletPicker.tsx:199` and `:395` call `void recordMember()` immediately before `window.location.assign(next)`. `record-member.ts` sets `keepalive: true` so the request can outlive navigation. No e2e assertion covers the `/auth/member` call from a wallet sign-in in this pass.
- `SignOutForm.tsx:18` clears relay storage on submit. `relay.test.ts:57-90` tests `clearRelayStorage` itself. No test covers the `SignOutForm` wiring, which matches the SECURITY note.
- The line numbers of `WalletPicker.tsx` moved since the pin (`useSheet` `:52` to `:53`; focus-return `:76` to `:78`; relay gate `:236` to `:239`). The previous record's line numbers were from 931fbcc and are not valid at HEAD.

## Digest

`covered_digest` is the verbatim output of `node /root/.agents/gsd-core/bin/gsd-tools.cjs query verification.fingerprint .planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile <66 covered source files>`, run from the repository root at 8356f06 with a clean tree. Digest: `v3:sha256:86b6d56cc49c483d1f8b329d601a9ee73c1c46e53a18e3812e968171911e47b2`. The 66 source files are the frontmatter list minus the two `.planning` entries. The previous digest (`v3:sha256:292b264d...` in the prior frontmatter, `5c72cb7a...` in the prior body at 931fbcc) is not comparable: the covered set and the phase path changed.

_Verifier: gsd-verifier-style pass, read-only at HEAD 8356f06 (clean tree). Anchors by `git grep` and `git show`, read-only lockfile and audit measurements in temporary directories under /tmp/v55, npm view, fingerprint. No tests, Playwright, lint, typecheck or build run here._
