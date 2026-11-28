---
phase: aimee-55-wallet-signin-mobile
reviewed: 2026-11-26
head: 928ea76
---

# Phase 55: Review Disposition

Disposition beside `aimee-55-REVIEW.md` (HEAD refresh, working tree at HEAD `928ea76` plus uncommitted Wave-6 changes). One row per finding ID, by severity. Statuses: `open` (must be fixed in a follow-up), `accepted` (deliberately left, with reason), `closed` (needs no action). No source files were edited by this review.

| ID | Severity | Title | Disposition | Evidence / owner |
|----|----------|-------|-------------|------------------|
| WR-01 | Warning | Relay `sign()` sync throw wedges sheet at "signing" until 90 s timeout | **open** — wrap `prepareEvm` + `requestSignature` in `sign()` (`relay-session.ts:131-140`) in try/catch routing to `fail(token, thrown, "signing")`, mirroring `start()` and the async EVM path | `relay-session.ts:131` rebuilds without catch; 90 s `SIGN_TIMEOUT_MS` is the only recovery; event-handler throw bypasses the `WalletPanel` render boundary |
| WR-02 | Warning | SUMMARY claims EC-12 e2e proof for excluded-reasons render; no e2e assertion exists | **open** — add a `[data-excluded]` assertion (all seven ids + copy) to the "without a wallet" e2e test (`e2e/auth-wallet.spec.ts:255` area) and downgrade the SUMMARY appendix to "unit-pinned, e2e pending" until it lands | `grep excluded\|Exodus\|Rabby e2e/auth-wallet.spec.ts` = empty; only pin is `registry.test.ts:42-47` (copy non-empty), which passes even if the component never mounts |
| WR-03 | Warning | "Not offered here" contradicts detected-wallet path (Brave/Rabby both offered and disclaimed) | **open** — scope `ExcludedWalletNotes` to the no-detected-wallets state and/or qualify the heading to "Not offered as an app link:"; filter out currently-detected ids as belt-and-braces | `WalletList.tsx:43-57` renders unconditionally when `origin` truthy (`WalletPicker.tsx:538`); `detect.ts` injects Brave (`braveSolana`) and EIP-6963 Rabby as detected buttons in the same sheet |
| WR-04 | Warning | `walletBrowserAction` falls back to `list[0]`, mislabelling the single "Continue with" action | **open** — return `null` when `env.walletBrowser` is set but unmatched, so the picker shows the full list instead of guessing | `detect.ts:237` `return own ?? list[0] ?? null`; single mode in `WalletPicker.tsx` then labels the button with the wrong wallet's name |
| WR-05 | Warning | Uncommitted tree mixes out-of-phase changes into claimed phase-55 scope | **open** — revert/land `package.json`/`package-lock.json` (rstack, `rspress`, `@tanstack/react-pacer`) and `docs/auth/README.md` (bundle-size link) under their owning lanes; state the exclusion in the phase-55 record | Working-tree diff adds 7 non-wallet devDeps absent from PLAN `files_modified` and SUMMARY dependency section; CONTEXT puts the `docs/auth` index in phase 57 "Out of scope" |
| WR-06 | Warning | Live-region copy chosen by string equality `liveText === stepText("nothing", name)` | **open** — branch on state (`state.step === "nothing" && state.notice !== "restart"`) rather than rendered-text equality | `WalletPicker.tsx:529-533`; equality flips silently on copy edits and duplicates the "No wallet is open…" line when `notice === "restart"` |
| IN-01 | Info | Config-shaped throws surface as `unexpected`, not `wallet_env_unsupported` | **accepted** — latent only (today's `auth.statement` is single-line, `site.url` valid); wrap validations in `WalletFlowError("wallet_env_unsupported")` when `siwe.ts` is next touched | `siwe.ts:24-30` plain `Error`/`TypeError` → `normalizeWalletError` → `unexpected` |
| IN-02 | Info | Solana disconnects only on success; failed grants leave connection live | **accepted** — deliberate per `solana.test.ts` pin (avoids a second approval) and harmless (adapter holds no keys, `quietly` swallows errors); document the relay asymmetry in `solana.ts` when next touched | `solana.ts:143` success-only disconnect; relay-path `fail()` always clears by design |

## Critical

None. No BLOCKER/CRITICAL defect was proven in the 22 phase files read at HEAD plus the uncommitted Wave-6 scope. Verified clean and recorded in `aimee-55-REVIEW.md`: signature-only allowlist, EIP-4361 lower-case address, Solana connect-before-sign, canonical-origin links (`safeNext`, https-only `walletLinkOrigin`), sanitised `next` before `location.assign`, icon sanitisation, never-throws error normalizer, lazy Reown import behind the literal env read (`next.config.ts:8`), no forbidden RPC methods, old dead-end copy deleted.

## Owner items (not findings, not waived)

Live phone, real-wallet, WebKit, live relay and live GoTrue web3 grant behaviour remain owner-only per `aimee-55-VERIFICATION.md` (`status: human_needed`); the uncommitted SUMMARY's "121/121 passed" unit claim was not re-run by this review (orchestrator gates own it). The Reown project id gate (`NEXT_PUBLIC_REOWN_PROJECT_ID` unset → no "Other wallets" surface, no Reown code in the build) is working as designed and is not a gap.

---

_Reviewed: 2026-11-26_
_Reviewer: gsd-code-reviewer (HEAD refresh, HEAD `928ea76`)_
_Depth: deep_
