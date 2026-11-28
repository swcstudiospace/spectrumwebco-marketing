---
phase: aimee-55-wallet-signin-mobile
status: secured
threats_open: 0
threats_open_non_blocking: 0
threats_total: 11
threats_closed: 11
asvs_level: 1
block_on: high
audited: 2026-11-26
refreshed_head: 928ea76ae5011db83d8ef6d53dc77f770f76578f
---

# Phase 55 Security Audit (retro-refresh): Wallet sign-in on mobile

**Verdict:** SECURED — all 11 PLAN threat mitigations verified present in code at HEAD `928ea76` (plus uncommitted Wave-6 pins, see below). No critical or high open threat. **ASVS level:** 1. **block_on:** high. **threats_open (blocking, severity ≥ high):** 0. **threats_open_non_blocking:** 0. **Unregistered flags:** none.

**Scope:** requirements AWL-01 to AWL-08 (wallet links, detection, signature-only SIWE/SIWS, lazy WalletConnect relay, flow persistence, picker, bundle, dependencies). Read: this PLAN.md `<threat_model>`, SUMMARY.md, VERIFICATION.md, plus implementation files at `928ea76` with Wave-6 worktree changes uncommitted in `components/auth/wallet/WalletList.tsx`, `components/auth/wallet/WalletPicker.tsx`, `lib/auth/wallet/registry.ts`, `docs/auth/README.md` (treated as claimed phase-55 code per assignment).

**Method:** source reading and adversarial grep at ASVS L1 (mitigation present in cited file). No builds, tests, or network calls. **No live provider was used:** Reown project id, wallet relay, and all on-device behaviour were not exercised (human items below) and are recorded, never pursued.

## Threat Verification — PLAN register (authoritative IDs)

| Threat ID | Category | Severity | Disposition | Status | Evidence (HEAD `928ea76`) |
|-----------|----------|----------|-------------|--------|------------------------------|
| T-55-01 | Spoofing (open-in-wallet link redirect / phishing) | high | mitigate | CLOSED | Origin fixed via `walletLinkOrigin(site.url)` (https or loopback only, else throw) in `lib/auth/wallet/links.ts:11-14`; `WalletList.tsx:25` uses it, returns `null` on throw. `landingUrl` passes `next` only through `safeReturnPath(next,"/account")` + `encodeURIComponent` (`links.ts:19`); `safeReturnPath` rejects `//`, backslash, whitespace, control chars, over-length (`lib/login-entry.ts:38-50`). Hostile `next` cases (`//evil.example`, backslash, CRLF) and non-https origins pinned in `links.test.ts:16-17,34`. |
| T-55-02 | Tampering (message domain/URI substitution; replay) | medium | mitigate (residual replay documented) | CLOSED | Domain/URI fixed to canonical origin; message built in `buildSiweMessage` (`siwe.ts:29-36`), issued fresh per `prepareEvm` (`evm.ts:42-44`) and rebuilt after 4 min via `PREPARED_MESSAGE_MAX_AGE_MS = 240_000` (`flow.ts:16`, enforced `relay-session.ts:132`); nonce 16 chars from `crypto.getRandomValues` with rejection sampling, no `Math.random` fallback (`siwe.ts:41-51`); signature never logged (no `console.*` in `evm.ts`/`siwe.ts`/`flow.ts`). Residual 10-min replay window documented ("Known limitation: replay window", `docs/auth/wallets.md:24`); no-server-nonce bridge documented. |
| T-55-03 | Spoofing (hostile EIP-6963 extension) | low | mitigate | CLOSED | Announcement used for display/order only (`detect.ts:82-88`); icons only via `sanitizeIcon` accepting `data:image/(png\|jpeg\|webp\|svg+xml)` ≤ 20 KB (`detect.ts:26,31-32`) rendered through `<img>` in the picker; user still approves signature in own wallet. |
| T-55-04 | Elevation of privilege (tx/approval/chain-switch) | high | mitigate | CLOSED | `ALLOWED_METHODS = ["eth_requestAccounts","eth_chainId","personal_sign"]` (`evm.ts:13`); `guardProvider` rejects all else before provider (`evm.ts:15-22`); `connectEvm`/`requestSignature` go through it (`evm.ts:32,51`); relay reuses same `requestSignature` path with `personal_sign`-only namespace (`relay.ts:15-17`). Negative tests refuse `eth_sendTransaction`, `eth_sendRawTransaction`, `wallet_switchEthereumChain`, `wallet_addEthereumChain`, `eth_signTypedData_v4`, `wallet_requestPermissions`, `eth_sign` (`evm.test.ts:138`); prod grep over `lib/auth` + `components/auth` returns only that test file. |
| T-55-05 | Spoofing (address casing → duplicate Supabase user) | medium | mitigate | CLOSED | Lower-cased on every EVM path: injected/relay `prepareEvm` returns `account.address.toLowerCase()` (`evm.ts:45`) and `buildSiweMessage` emits `address.toLowerCase()` (`siwe.ts:36`); address validated `^0x[a-fA-F0-9]{40}$` (`siwe.ts:5`). |
| T-55-06 | Information disclosure (relay hosts / licensed library) | medium | mitigate | CLOSED | Single dynamic import on tap only guarded by literal env read `if (process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)` (`relay.ts:269-270`); import is the only `@reown` occurrence in prod code (`relay.ts:7-8` comment). Hidden until set: picker gates on `relayConfigured(process.env.NEXT_PUBLIC_REOWN_PROJECT_ID)` (`WalletPicker.tsx:243`); build gate inlines `NEXT_PUBLIC_REOWN_PROJECT_ID` blank when unset (`next.config.ts:8`) so library leaves graph. Analytics/extras off: `features: { email:false, socials:false, onramp:false, swaps:false, analytics:false }` (`relay.ts:155`). Hosts documented in `docs/auth/wallets.md`; licence copies shipped `public/licenses/reown-appkit-license.md`, `public/licenses/walletconnect-community-license.md`; project id public by design. |
| T-55-07 | Information disclosure (address/signature/nonce leak) | medium | mitigate | CLOSED | Pending allow-list only: `persistStep` stores `{ step, wallet, chain }` (+ `returnTo`) via `newPending`/`savePending` validation (`flow.ts:272-273`, `core/pending.ts:30-45`); comment "Never an address, nonce, message or signature" (`flow.ts:271`). WalletConnect storage cleared after verification (`relay.ts:230`) and on sign-out without delaying POST (`SignOutForm.tsx:18`, `relay.ts:103`). No signing code routes through task/telemetry loggers; storage-shape test covers serialized record. |
| T-55-08 | Denial of service (`rate_limit_web3` 30/5min per IP) | low | accept | CLOSED (accepted — documented) | No probing: sole grants are `signInWithWeb3` in `evm.ts:58` and `solana.ts:137`, one per user action, retries only on tap. `rate_limit_web3` review + post-launch monitoring recorded as owner action (owner-checklist); accepted per PLAN disposition. |
| T-55-09 | Tampering (vulnerable/malicious dependency; Turbopack/pino build break) | medium | mitigate | CLOSED | Justification table + audit delta in `docs/auth/wallets.md:61-82` (before 4/0/18/2 → after 4/0/13/1; single new advisory id GHSA-mrhx-c7xc-m3w5, no reachable fix in nested zod 3.x, no `overrides`); owner exception recorded in `docs/security/dependency-exceptions.md` (2026-11-19, recheck 2026-12-19; picomatch GHSA-fc5q-39xc-vjpf withdrawn 2026-11-18). Pins exact `1.8.24` for both `@reown/appkit*` (`package.json`). Dynamic-import-only + Turbopack build recorded in SUMMARY/commit history. |
| T-55-10 | Denial of service (phone cannot hydrate / library load fails → stuck) | low | mitigate | CLOSED | Anchors are plain `<a>` exported for server markup via `WalletLinks` (`WalletList.tsx:22`), hook-free so links render without JS. Chunk-load failure contained: `WalletBoundary` in `WalletPanel.tsx:39,80-102` → `wallet_library_failed`, other methods untouched; relay load/start failure likewise `wallet_library_failed`. Page never depends on relay for first paint (relay lazy + gated, T-55-06). |
| T-55-11 | Repudiation (contract/passkey wallet cannot sign in, no reason shown) | low | mitigate | CLOSED | Signature-shape check `isEoaSignature` (0x + 130 hex) throws `unsupported_account` before any grant (`siwe.ts:60`, `evm.ts:52`); Solana via `signIn`/`signMessage` fallback throws `unsupported_account` when no signature path (`solana.ts:54,67`). User copy with next action: "We can only sign in with a standard wallet account. Try a different account or wallet." with action "Try another wallet" (`messages.ts:35-38`). |

### Mapping to prior audit rows (SEC-04, SEC-06/07/14/16, MOB-01/07)

Plan IDs are authoritative. Prior 16-row register mapped here: relay replay = PLAN T-55-02 residual (ACCEPTED, owner); leftover-session clearing = PLAN T-55-07 residual (CLOSED in `0c870d0`, sign-out wired `3d52053`); build gating/licence obligations = PLAN T-55-06 (built only when project id set, `7975fa0`); privacy wording (legal.ts naming WalletConnect/Turnstile) and CAPTCHA-off (`rate_limit_web3` as control) remain owner decisions recorded in `t55-10/11/12` notes from the prior audit — legal, not security-blocking, and unchanged at HEAD.

## Open (blocking) / Open (non-blocking)

None. `threats_open: 0`.

## Accepted Risks (carried, owner-accepted)

| ID | Risk | Severity | Accepted by |
|----|------|----------|-------------|
| T-55-02 residual | Signed SIWE/SIWS replayable within GoTrue ±10-min `Issued At` window (no server nonce; `Expiration Time` unenforced without `Not Before`) | medium inherent, low documented | Project owner; documented in `docs/auth/wallets.md:24` |
| T-55-08 | Carrier-shared IP exhausts `rate_limit_web3` (30/5 min) | low | Owner action 2 (review limit, monitor post-launch) |
| T-55-09 residual | One high advisory id (zod 3.x via Reown chain, GHSA-mrhx-c7xc-m3w5) with no in-range fix; exception until 2026-12-19 | low | Owner (dependency-exceptions.md 2026-11-19) |

## Wave-6 pins (uncommitted, verified as part of phase)

`git diff` shows additive-only changes: `EXCLUDED_REASON_COPY` map (`registry.ts`) + `ExcludedWalletNotes` plain-text list (`WalletList.tsx`, names + reasons, no anchors — cannot become a sign attempt) + `WalletPicker` renders it in the `nothing` step. No mitigation removed; no new entry points, storage, or outbound calls introduced.

## External / human items (recorded, not pursued — no live provider)

1. **Reown project:** owner sets `NEXT_PUBLIC_REOWN_PROJECT_ID` and domain allow-list in the Reown dashboard; until then "Other wallets" stays hidden and the library is not built in.
2. **Wallet relay (human):** live connect → sign → return-tab recovery from Safari/Chrome with a real WalletConnect wallet; one simulated-WC headless run is the only code-level evidence.
3. **On-device (human):** link taps, one-action prompt inside wallet browsers, `pagehide`/bfcache, clock skew, and whether wallets warn on `metadata.url` mismatch. No phone, real wallet, or WebKit was used by implementers or this audit; `metadata.url` is canonical (`relay.ts:109`) while the library may substitute page origin on the client — message domain stays canonical (T-55-02).

## Summary.md Threat Flags

SUMMARY.md carries no `## Threat Flags` section; no unregistered flags to map. New attack surface introduced by this phase (EIP-6963/Wallet Standard announcements, WalletConnect relay, deep-link hosts) is fully covered by PLAN T-55-01, T-55-03, T-55-06.

**threats_open:** 0
