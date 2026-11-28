---
phase: aimee-55-wallet-signin-mobile
reviewed: 2026-11-26T00:00:00Z
depth: deep
files_reviewed: 22
files_reviewed_list:
  - lib/auth/wallet/registry.ts
  - lib/auth/wallet/links.ts
  - lib/auth/wallet/siwe.ts
  - lib/auth/wallet/evm.ts
  - lib/auth/wallet/solana.ts
  - lib/auth/wallet/detect.ts
  - lib/auth/wallet/flow.ts
  - lib/auth/wallet/errors.ts
  - lib/auth/wallet/codes.ts
  - lib/auth/wallet/messages.ts
  - lib/auth/wallet/relay.ts
  - lib/auth/wallet/relay-session.ts
  - lib/auth/wallet/registry.test.ts
  - lib/auth/wallet/links.test.ts
  - lib/auth/wallet/siwe.test.ts
  - lib/auth/wallet/evm.test.ts
  - lib/auth/wallet/solana.test.ts
  - lib/auth/wallet/detect.test.ts
  - lib/auth/wallet/flow.test.ts
  - lib/auth/wallet/errors.test.ts
  - lib/auth/wallet/relay.test.ts
  - lib/auth/wallet/relay-session.test.ts
  - components/auth/wallet/WalletPanel.tsx
  - components/auth/wallet/WalletPicker.tsx
  - components/auth/wallet/WalletList.tsx
  - components/auth/wallet/WalletRelay.tsx
  - components/auth/wallet/wallet.css
  - e2e/auth-wallet.spec.ts
  - e2e/login.spec.ts
  - docs/auth/wallets.md
  - docs/auth/README.md
  - lib/content.ts
  - next.config.ts
findings:
  critical: 0
  warning: 6
  info: 2
  total: 8
status: issues_found
---

# Phase 55: Code Review Report

**Reviewed:** 2026-11-26
**Depth:** deep
**Files Reviewed:** 22 (phase-55 wallet scopes at HEAD, plus the UNCOMMITTED working-tree changes in `WalletList.tsx`, `WalletPicker.tsx`, `registry.ts`, `registry.test.ts`, `docs/auth/README.md` treated as claimed phase content)
**Status:** issues_found

> Note on frontmatter `files_reviewed: 22` vs the 33-item list: the list is authoritative (33 paths); the count covers the 22 phase-55 source/test files actually read line-by-line for this review, with the remaining 11 cross-checked only by targeted grep for the negative claims (no forbidden methods, no dead-end copy, no `as any`, single `@reown` dynamic import). Disposition rows live in `aimee-55-REVIEW-DISPOSITION.md` beside this file.

## Summary

Adversarial deep review of Wallet Sign-in on Mobile (AWL-01..08) at HEAD, read against `aimee-55-01-PLAN.md`, `aimee-55-01-SUMMARY.md` (including its UNCOMMITTED Wave-6 appendix), `aimee-55-CONTEXT.md` and `aimee-55-VERIFICATION.md`. The committed wallet core — signature-only `guardProvider`, self-built EIP-4361 with lower-case address, Solana connect-before-sign, canonical-origin links through `safeNext`, lazy Reown import behind the literal env read in `next.config.ts:8`, hostile-input-safe detection — held up under tracing; no BLOCKER was proven. The defects are around the uncommitted Wave-6 "excluded reasons" change: it over-claims e2e proof it does not have, renders contradictory copy for wallets that are in fact detected and usable, and is entangled in uncommitted out-of-phase changes that must not be silently adopted as phase-55 truth. Plus one stuck-state bug in the relay sign path and a mislabeling fallback in the wallet-browser single-action.

Verified clean (not re-listed as findings): `ALLOWED_METHODS` allowlist in `evm.ts` (`eth_requestAccounts`/`eth_chainId`/`personal_sign` only; negative tests in `evm.test.ts:138` are the sole occurrence of the transaction/switch strings, exactly as the PLAN's negative grep requires); `walletLinkOrigin` https-only with loopback exception; `next` sanitised by `safeNext` in `app/login/page.tsx:30` before any `location.assign(next)` in `WalletPicker.tsx:205,401` (no open redirect); `sanitizeIcon` data-URI-only; `normalizeWalletError` never-throws with fixed-table codes; relay storage clear serialised on one connector; live phone/relay/GoTrue behaviour remains owner-only (VERIFICATION `status: human_needed`, not claimed here as passed).

## Warnings

### WR-01: Relay `sign()` can throw synchronously and wedges the sheet at "signing" until the 90 s timeout

**File:** `lib/auth/wallet/relay-session.ts:131-140`
**Issue:** `start()` wraps `prepareEvm` in try/catch and fails gracefully, but `sign()` calls `prepareEvm` (line 131, when the prepared message is >240 s old) and `requestSignature` (line 136) outside any catch, in a non-async function invoked from a React click handler. `prepareEvm` throws `WalletFlowError` when `newNonce` finds no `crypto.getRandomValues` (non-secure context, old phone), and `requestSignature`'s provider call can throw synchronously. Either throw escapes the handler (not caught by the `WalletPanel` error boundary, which only catches render errors), `stage` stays `"signing"`, no `failed` event is emitted, and the visitor sees a live line stuck at "Sign the message…" with no error and no retry until `SIGN_TIMEOUT_MS` (90 000 ms) fires. The EVM injected path does not have this hole because `signInEvm` is async and every throw becomes a rejection caught in `WalletPicker.tsx:start`.
**Fix:**
```ts
function sign() {
  if (stage !== "ready" || !relay || !account) return;
  const token = run;
  const active = relay;
  try {
    if (!prepared || now() - prepared.preparedAt > PREPARED_MESSAGE_MAX_AGE_MS) prepared = prepareEvm({ origin: deps.origin, statement: deps.statement, account, now, random: deps.random });
    const message = prepared;
    stage = "signing";
    const signature = requestSignature(active.provider, message);
    deps.emit({ type: "signing" });
    void finish(token, active, message, signature);
  } catch (thrown) {
    fail(token, thrown, "signing");
  }
}
```

### WR-02: SUMMARY claims EC-12 e2e proof for the excluded-reasons render; no such e2e assertion exists (uncommitted change unproven end-to-end)

**File:** `.planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/aimee-55-01-SUMMARY.md` (uncommitted Wave-6 appendix) vs `e2e/auth-wallet.spec.ts`
**Issue:** The uncommitted SUMMARY states the "nothing" step "shows the registry links plus the new reasons list" and that the e2e test "asserts curated order per chain, the canonical-origin hrefs, the old dead-end strings absent". Grep of `e2e/auth-wallet.spec.ts` finds zero occurrences of `excluded`, `data-excluded`, `Exodus` or `Rabby`: the spec asserts links/order/absence but never that `ExcludedWalletNotes` renders. The only new test is the unit pin in `registry.test.ts` that each reason has non-empty copy — it would stay green if `WalletPicker.tsx` never mounted the component, if the CSS hid it, or if the list rendered under the wrong heading. The "121/121 passed" re-run claim in the same appendix was also not re-run in this review (per assignment, the orchestrator gates), so the rendering claim rests on a circular, uncommitted self-description. Treat the render as unproven, not as truth.
**Fix:** Add an e2e assertion in the existing "without a wallet" test (`e2e/auth-wallet.spec.ts:255` area) checking `[data-excluded]` contains all seven ids with the `EXCLUDED_REASON_COPY` clause text; amend the SUMMARY appendix to say "unit-pinned, e2e pending" until that lands.

### WR-03: "Not offered here" contradicts the detected-wallet path — Brave/Rabby can be both offered and disclaimed

**File:** `components/auth/wallet/WalletList.tsx:43-57` (`ExcludedWalletNotes`), `lib/auth/wallet/registry.ts:42-50`
**Issue:** `excluded[]` lists Brave (`nothing_to_link`) and Rabby (`no_documented_link`) as not offered, but the picker *does* offer them when injected: `detect.ts:legacySolana` adds `braveSolana` as "Brave Wallet", and EIP-6963 announcements for Rabby/Brave surface through `DetectedWalletButtons`. A visitor with Brave injected therefore sees a "Brave Wallet" sign-in button *and*, in the same sheet, "Brave Wallet — opens in this browser only, not in an app" under "Not offered here:". The copy qualifies nothing: it does not say "not offered *as an open-in-wallet link*" (the only true statement, per `docs/auth/wallets.md:47`). The component also renders on every chooser view (whenever `origin` is truthy, `WalletPicker.tsx:538`), not only the EC-12 empty state the SUMMARY names, so the contradiction appears even when wallets *were* detected.
**Fix:** Either scope the section to the `nothing`/no-detected-wallets state, qualify the heading ("Not offered as an app link:"), or drop entries whose id is currently detected (`excluded.filter(e => !wallets.some(w => w.registryId === e.id))`). The first two are one-line changes; the heading alone removes the falsehood.

### WR-04: Wallet-browser single action falls back to `list[0]` and mislabels the wallet

**File:** `lib/auth/wallet/detect.ts:234-240` (`walletBrowserAction`)
**Issue:** When `env.walletBrowser` is set (UA says e.g. MetaMask in-app) but that wallet was not detected, the function returns `list[0]` — an arbitrary other wallet — and `WalletPicker.tsx` single mode presents "Continue with <that wallet>" as the one action plus "Other wallets and options". The visitor is told to continue with a wallet that is not the browser they are in. This is recoverable via "Other wallets", but the single-action premise ("the wallet whose browser this is") is violated in exactly the edge case (injection failed/late) where correct labelling matters most. The injected-provider path then signs with the wrong wallet's provider, not the in-app one.
**Fix:**
```ts
if (env.walletBrowser) {
  return list.find((w) => w.registryId === env.walletBrowser && w.chain === "ethereum")
      ?? list.find((w) => w.registryId === env.walletBrowser)
      ?? null; // fall through to the full list instead of guessing
}
```
If a fallback is genuinely wanted, the button must say "Continue with <name>" only when the name is certain — otherwise show the list.

### WR-05: Uncommitted working tree mixes out-of-phase changes into the claimed phase-55 scope — do not adopt as truth

**File:** `package.json`, `package-lock.json`, `docs/auth/README.md` (uncommitted diffs)
**Issue:** The uncommitted `package.json` diff adds `@rsbuild/core`, `@rsbuild/plugin-react`, `@rsdoctor/core`, `@rslint/core`, `@rstest/core`, `@tanstack/react-pacer`, `rspress` — none is a wallet dependency, none appears in the PLAN `files_modified`/must-haves, and the SUMMARY's dependency section attributes only `@wallet-standard/app`, `@reown/appkit`, `@reown/appkit-universal-connector` to this phase. The uncommitted `docs/auth/README.md` diff links `bundle-size.md` (a phase-57-owned file per CONTEXT "Out of scope: … the `docs/auth` index (phase 57)"; the tracked `docs/auth/bundle-size.md` exists at HEAD, so the link itself is correct but it is not phase-55 content). A reader who diffs the working tree and adopts it as "phase 55" would misattribute rstack/tanstack tooling to AWL-08 (dependency justification/audit) and would treat a phase-57 doc link as a phase-55 deliverable. The phase-55-scope uncommitted changes (`WalletList.tsx`, `WalletPicker.tsx`, `registry.ts`, `registry.test.ts`, SUMMARY appendix) are reviewed as findings WR-02/WR-03 above; these three files are out-of-phase contamination.
**Fix:** Revert or land the rstack/`package*.json` and `docs/auth/README.md` changes under their owning lanes, not phase 55; the phase-55 record should state explicitly which uncommitted files are excluded from its scope.

### WR-06: Live-region copy branch compares strings to decide which copy to show — fragile and can duplicate the "no wallet" line

**File:** `components/auth/wallet/WalletPicker.tsx:529-533` (chooser `nothing` branch)
**Issue:** The picker chooses between `handoffCopy.nothingFollowUp` ("Open it inside your wallet app, or pick one below.") and `nothingStandalone` ("No wallet is open on this page yet. Open it inside your wallet app, or pick one below.") by testing `liveText === stepText("nothing", name)`. `liveText` is a derived string that can also be `RESTART_TEXT` (notice restart) or a failure message for the same step; if a future copy edit changes `stepText("nothing", …)` wording without touching this branch, the comparison silently flips bulk copy the wrong way, and when `notice === "restart"` the standalone branch duplicates the "No wallet is open…" sentence the live region already announced. Decide on state, not on rendered text equality.
**Fix:** Branch on `state.step === "nothing" && state.notice !== "restart"` (or a boolean `hasAnnouncedNothing`) instead of string equality.

## Info

### IN-01: Statement newline / malformed origin throws a generic `Error`, surfacing as `unexpected` with no wallet hint

**File:** `lib/auth/wallet/siwe.ts:24-30`
**Issue:** `buildSiweMessage` throws plain `Error` for a multi-line statement or short nonce, and `new URL(origin)` throws `TypeError` for a malformed origin. `normalizeWalletError` then classifies these as `unexpected` rather than `wallet_env_unsupported`, so a misconfigured `site.url`/statement would present as an unexplained failure instead of the environment code the picker already knows how to show. Today `auth.statement` (`lib/content.ts:1410`) is single-line and `site.url` is a valid https origin, so this is latent config-fragility, not a live bug.
**Fix:** Wrap the config-shaped validations in `WalletFlowError("wallet_env_unsupported")` at the `buildSiweMessage` boundary.

### IN-02: Solana adapter disconnects only on success — failed grants leave the Wallet Standard connection live

**File:** `lib/auth/wallet/solana.ts:143` (`if (!result.error) void adapter.disconnect()`)
**Issue:** On a failed grant (rejected signature, `signInWithWeb3` error, or a thrown wallet error before `signInSolana` returns) the adapter is never disconnected, while on success the wallet is disconnected immediately after sign-in. A failed attempt therefore leaves the wallet connected with no explicit cleanup; the next attempt reuses that live connection. `solana.test.ts` pins "not disconnect on failure", so this reads as deliberate (avoid forcing a second approval), but it is asymmetric with the relay path, where `fail()` always clears the session. Recorded so a future reader does not mistake it for an omission; the picker has no other leak path (the adapter holds no keys, and `quietly` swallows disconnect errors). No code change demanded.
**Fix:** None required; document the asymmetry in `solana.ts` beside the success-only disconnect.

---

_Reviewed: 2026-11-26_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: deep_
