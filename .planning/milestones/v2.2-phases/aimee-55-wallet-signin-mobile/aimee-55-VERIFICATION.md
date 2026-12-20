---
phase: aimee-55-wallet-signin-mobile
verified: "2026-11-26T17:27:00Z"
status: human_needed
score: "7/8"
covered_files: [".planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/aimee-55-01-PLAN.md", ".planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/aimee-55-01-SUMMARY.md", ".planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/aimee-55-CONTEXT.md", ".planning/milestones/v2.2-phases/aimee-55-wallet-signin-mobile/aimee-55-SECURITY.md", "components/auth/SignIn.tsx", "components/auth/wallet/WalletList.tsx", "components/auth/wallet/WalletPanel.dom.test.tsx", "components/auth/wallet/WalletPanel.tsx", "components/auth/wallet/WalletPicker.tsx", "components/auth/wallet/WalletRelay.tsx", "components/auth/wallet/wallet.css", "docs/auth/README.md", "docs/auth/bundle-size.md", "docs/auth/wallets.md", "docs/security/dependency-exceptions.md", "e2e/auth-wallet.spec.ts", "lib/auth/wallet/codes.ts", "lib/auth/wallet/detect.test.ts", "lib/auth/wallet/detect.ts", "lib/auth/wallet/errors.test.ts", "lib/auth/wallet/errors.ts", "lib/auth/wallet/evm.test.ts", "lib/auth/wallet/evm.ts", "lib/auth/wallet/flow.test.ts", "lib/auth/wallet/flow.ts", "lib/auth/wallet/links.test.ts", "lib/auth/wallet/links.ts", "lib/auth/wallet/messages.ts", "lib/auth/wallet/registry.test.ts", "lib/auth/wallet/registry.ts", "lib/auth/wallet/relay-interleavings.test.ts", "lib/auth/wallet/relay-session.test.ts", "lib/auth/wallet/relay-session.ts", "lib/auth/wallet/relay.test.ts", "lib/auth/wallet/relay.ts", "lib/auth/wallet/siwe.test.ts", "lib/auth/wallet/siwe.ts", "lib/auth/wallet/solana.test.ts", "lib/auth/wallet/solana.ts", "lib/auth/wallet/wallet-panel.test.ts", "lib/content.ts", "next.config.ts", "package-lock.json", "package.json", "public/licenses/reown-appkit-license.md", "public/licenses/walletconnect-community-license.md"]
covered_digest: "v3:sha256:c70f0c1289d938258d924a19e849f7ae23910a5442a3b10467bf4d3b0ec05f35"
behavior_unverified: 1
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: "7/8"
  previous_head: 75764c4 (fix WR-01/WR-03/WR-04/WR-06 + WR-02 SUMMARY correction)
  verified_head: 7976e0c (fix(57) WR-01..WR-05 auth review fixes; phase-55 wallet tree byte-identical to 75764c4, see below)
  gaps_closed: []
  gaps_remaining: []
  regressions: []
behavior_unverified_items:
  - truth: "AWL-06 picker is an accessible dialog with focus trap, Escape and focus return, 44 px targets, no horizontal scroll at 320 px and reduced motion, proven by mock-provider Playwright tests at 320 and 390 px — focus-return invariant"
    test: "Run e2e/auth-wallet.spec.ts keyboard test repeatedly on HEAD in a quiet environment, at 320x640, 390x844 and desktop; capture the trace on failure"
    expected: "Escape closes the sheet and focus lands back on the wallet key (toBeFocused passes) on every run"
    why_human: "The focus-return invariant is a cleanup/ordering behavior (focus restored on sheet close) that grep/presence checks cannot prove; the e2e test was intermittent in prior runs with no clean baseline at this HEAD, and Playwright needs a build + server which this pass did not run. The 7976e0c SignIn.tsx change does not touch this invariant (no WalletPicker/modal focus hunks; wallet tree diff vs 75764c4 is empty). Code is present and wired (WalletPicker.tsx useSheet focus trap/return), so this is present-but-behavior-unverified, not failed; the owner decides fix-or-accept the flake in writing."
human_verification:
  - test: "AWL-06 focus-return live run (see behavior_unverified_items) plus screen-reader pass at 320 px in VoiceOver/TalkBack"
    expected: "Focus returns to the key on Escape; live region announces each step; no clipped controls at 320 px"
    why_human: "Screen-reader announcements and real focus behavior cannot be verified by grep; no device or assistive tech in this pass."
  - test: "Reown project id + wallet relay two-tap sign-in (owner): set NEXT_PUBLIC_REOWN_PROJECT_ID, open /login on Safari and Chrome (desktop + phone), tap Other wallets, connect a WalletConnect wallet and sign"
    expected: "Relay list opens on first tap, signing completes on second tap; no relay library in the initial bundle"
    why_human: "Needs the owner's live Reown project id, a real WalletConnect wallet, and a device; cannot be verified from the codebase alone."
  - test: "On-device open-in-wallet links: tap each curated link (MetaMask, Coinbase, Trust, OKX, Phantom, Solflare, Backpack) on real phones and confirm the wallet app takes over"
    expected: "Each link opens the current page inside the named wallet app where sign-in can proceed"
    why_human: "Deep-link takeover is an OS/device behavior; no device in this pass."
  - test: "First live GoTrue web3 grant: sign in with a real Ethereum and a real Solana wallet against the live Supabase project and confirm the session + recordMember persist"
    expected: "signInWithWeb3 grant succeeds (lower-cased EVM address, 10-min Issued-At window); user profile saved in Supabase"
    why_human: "Needs real wallets + live Supabase project; cannot be verified from the codebase alone."
audit_acknowledged:
  milestone: v2.3
  at: 2026-12-20
  status: human_needed
---

# Phase 55: Wallet Sign-in on Mobile Verification Report

**Phase Goal:** Ethereum and Solana sign-in works on phones through open-in-wallet links, injected and in-wallet providers and a lazy WalletConnect catch-all, with a curated accessible picker and the login saved in Supabase
**Verified:** 2026-11-26T17:27:00Z
**Status:** human_needed
**Re-verification:** Yes — after 7976e0c (WR-01..WR-05 auth review fixes). Prior pass at 75764c4 was human_needed 7/8.

## VOID Assessment (7976e0c SignIn.tsx change)

**Question:** 7976e0c changed `components/auth/SignIn.tsx` (stuck-handoff catch, same flow class) — does it VOID any phase-55 truth?

**Answer: No truth is voided.** Evidence:

1. `git diff 75764c4 7976e0c -- lib/auth/wallet components/auth/wallet e2e/auth-wallet.spec.ts` is **empty** (exit 0). Every phase-55 wallet artifact is byte-identical to the prior verified HEAD, so prior file:line evidence for Truths 1–4, 6, 7 stands verbatim at this HEAD.
2. The SignIn.tsx hunk is two coupled edits at `components/auth/SignIn.tsx:6,41,45,80-87`:
   - **Rename:** `failure` prop destructure → `failure: initialFailure`, passed to `useAuthFlow(initialFailure)` at line 45. `useAuthFlow(initial?: AuthFailure)` (`lib/auth/core/use-auth-flow.ts:34`) receives the identical value as before (the prop name seen by callers is unchanged). This only frees the identifier `failure` for the imported factory `failure` from `lib/auth/core/errors.ts` (line 6) — the two names denote different things and the diff binds each to a distinct use (line 45 = seeded initial failure; line 85 = constructed failure). No other `failure` reference in the file meant the prop.
   - **New catch:** `.catch(() => { if (live) fail(failure("interrupted_flow", method)); })` after the existing `.then` at lines 80–87. `stuckHandoffFailure` (`lib/auth/screen.ts:18`) for `method === "wallet"` does `await import("./core/catalog")` (screen.ts:22) and can therefore **reject** on a chunk-load failure; previously that rejection was an unhandled rejection on the `void` chain and `fail()` was never called, leaving the UI in its busy/handoff state. Now the rejection ends the flow with `interrupted_flow`, the same code `stuckHandoffFailure` itself returns for a stuck handoff (`lib/auth/screen.ts:25`). The `live` guard preserves the existing unmount semantics.
3. **Flow class:** This is the same stuck-handoff class Truth 5 already covers (reload/return with nothing left to resume → fail or restart cleanly). The change *strengthens* that class at the login-screen surface (a previously-silent stuck state now surfaces a failure with focus-move, which the existing failure-focus effect handles). It does not alter any wallet-picker state, error, or dialog behavior, and it does not touch the AWL-06 focus-return invariant (no WalletPicker/modal hunks).
4. **Regression check:** `SignIn.dom.test.tsx` + `lib/auth/screen.test.ts` pass at this HEAD (18/18), and `lib/auth/wallet/flow.test.ts` passes (58/58). No behavioral regression observed.

**Verdict:** The fix is in-scope-adjacent (phase 57's WR-01: unhandled rejection on the stuck-handoff promise) and leaves all eight phase-55 truths exactly where the prior pass found them: 7 verified (Truth 5 strengthened at the SignIn handoff surface), 1 present-but-behavior-unverified (Truth 6).

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A curated registry builds open-in-wallet links from the canonical origin with table-tested encoding, never the apex/preview host, and lists every excluded wallet with its reason (AWL-01) | ✓ VERIFIED | `lib/auth/wallet/registry.ts:55` EXCLUDED_HEADING, `:58` EXCLUDED_REASON_COPY; `components/auth/wallet/WalletList.tsx` ExcludedWalletNotes renders names + reason copy as plain text; wired at `components/auth/wallet/WalletPicker.tsx:539`. Wallet tree diff vs prior verified HEAD is empty at 7976e0c — prior evidence stands. |
| 2 | Detection merges EIP-6963 / providers / window.ethereum (EVM) and Wallet Standard + globals (Solana); Solana connects before signing; in-wallet panel opens with one Continue-with via autoOpen (AWL-02) | ✓ VERIFIED | `lib/auth/wallet/detect.ts:240` `return own ?? null` — no list[0] guess when the claimed browser wallet was not injected. Solana connect-before-sign unchanged (wallet tree byte-identical). |
| 3 | Sign-in is signature-only via signInWithWeb3 with domain/URI from canonical origin and lower-case address; never a transaction/approval/switch; contract wallet fails unsupported_account (AWL-03) | ✓ VERIFIED | `lib/auth/wallet/evm.ts:58` `signInWithWeb3({ chain: "ethereum", message, signature })`; `lib/auth/wallet/solana.ts:137` `signInWithWeb3`. Wallet tree byte-identical to prior verified HEAD. |
| 4 | Other wallets is a lazy WalletConnect relay (Reown), hidden until NEXT_PUBLIC_REOWN_PROJECT_ID, two taps, library failure leaves other methods usable (AWL-04) | ✓ VERIFIED | `lib/auth/wallet/relay-session.ts:144` `fail(token, thrown, "signing")` (WR-01 sync-throw routed to failure path, no 90s wedge); `lib/auth/wallet/relay.ts:270` sole dynamic `@reown/appkit-universal-connector` import behind the build gate. Wallet tree byte-identical. |
| 5 | Picker shows distinct states/errors; old 'no wallet found' copy deleted; reload during hand-off resumes/restarts cleanly (AWL-05) | ✓ VERIFIED (strengthened at SignIn handoff surface) | `lib/auth/wallet/flow.ts:248` `nothingAnnounced(state)` semantic predicate, wired at `components/auth/wallet/WalletPicker.tsx:528`. New at this HEAD: `components/auth/SignIn.tsx:84-86` — if `stuckHandoffFailure` rejects (e.g. wallet catalog chunk fails to load, screen.ts:22), the handoff now fails with `interrupted_flow` instead of staying busy. Same flow class; strengthens the resume/restart truth. `lib/auth/wallet/flow.test.ts` 58/58 at this HEAD. |
| 6 | Picker is a dialog with focus trap, Escape, focus return, wallet names as text, live region, 44px targets, no horizontal scroll at 320px, reduced motion, proven by Playwright at 320/390px (AWL-06) | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Code present + wired: focus trap/return in `components/auth/wallet/WalletPicker.tsx:53-119` (return focus `:83`, trap `:116-119`). Playwright not run this pass (needs build + server); prior flake has no clean baseline. 7976e0c does not touch this invariant. Routed to human verification, not counted verified. |
| 7 | No wallet code in initial /login JS, sizes recorded, every dependency justified, no new high/critical audit advisory beyond accepted exceptions (AWL-07/AWL-08) | ✓ VERIFIED | `components/auth/wallet/WalletPanel.tsx:18` lazy `import("./WalletPicker")`; `lib/auth/wallet/relay.ts:270` lazy Reown import. Wallet tree byte-identical; no package.json/prod-dep hunks in 75764c4..7976e0c. |
| 8 | The login is saved in Supabase (phase goal tail) | ✓ VERIFIED (wiring) — live grant is owner human item | `components/auth/wallet/WalletPicker.tsx:204,400` `void recordMember()` on success paths; signInWithWeb3 wiring per Truth 3. Live GoTrue grant correctness needs real wallet + Supabase project → owner human item above. |

**Score:** 7/8 truths verified (1 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `lib/auth/wallet/{registry,links,detect,evm,solana,siwe,flow,errors,relay}.ts` + tests | Pure modules, table-tested, wired | ✓ VERIFIED | Byte-identical to prior verified HEAD (empty diff 75764c4..7976e0c); evidence lines in truth table above |
| `components/auth/wallet/{WalletPanel,WalletPicker,WalletList,WalletRelay}.tsx` | Picker/relay UI | ✓ VERIFIED | Byte-identical; focus evidence at WalletPicker.tsx:53-119 |
| `components/auth/SignIn.tsx` | Login shell incl. stuck-handoff handling | ✓ VERIFIED (strengthened) | `:6` imports `failure` factory; `:41,45` rename `failure: initialFailure` → `useAuthFlow(initialFailure)` (same value); `:80-87` `.catch` fails with `interrupted_flow` on `stuckHandoffFailure` rejection, `live`-guarded. SignIn.dom.test + screen.test 18/18 at HEAD. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `SignIn.tsx:45` | `useAuthFlow` | `initialFailure` arg | ✓ WIRED | Same value as pre-rename prop; signature `useAuthFlow(initial?: AuthFailure)` at use-auth-flow.ts:34 |
| `SignIn.tsx:85` | `flow.fail` | `fail(failure("interrupted_flow", method))` | ✓ WIRED | `fail` destructured from flow (line 75); factory imported at line 6; exercised path is the `stuckHandoffFailure` rejection (catalog chunk failure) |
| `SignIn.tsx:80` | `stuckHandoffFailure` | `void` promise chain | ✓ WIRED (regression) | `.then` success path unchanged; `.catch` only fires on rejection |
| WalletPicker.tsx:528 | flow.nothingAnnounced | import + call | ✓ WIRED | Unchanged (empty wallet diff) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| SignIn stuck-handoff catch | `failure("interrupted_flow", method)` | `lib/auth/core/errors` factory | Yes — real failure object with code + method, rendered/focused by existing failure path | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| SignIn rename + stuck-handoff catch does not regress | `npx vitest run components/auth/SignIn.dom.test.tsx lib/auth/screen.test.ts` | 2 files, 18/18 passed | ✓ PASS |
| Wallet flow states still green | `npx vitest run lib/auth/wallet/flow.test.ts` | 1 file, 58/58 passed | ✓ PASS |
| Wallet tree unchanged across fix | `git diff 75764c4 7976e0c -- lib/auth/wallet components/auth/wallet e2e/auth-wallet.spec.ts` (empty) | empty | ✓ PASS |
| Focus-return Playwright | not run (needs build + server) | routed to human | ? SKIP |
| Reown/relay, on-device links, live GoTrue | need owner project/device/real wallets | routed to human | ? SKIP |

Full suite not run per assignment (orchestrator wave gate owns it).

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| AWL-01..05, AWL-07, AWL-08 | aimee-55-01-PLAN.md | Registry/links, detection, signature-only, relay, states, lazy+bundle+deps | ✓ SATISFIED (code) | Truths 1-5, 7 above |
| AWL-06 | aimee-55-01-PLAN.md | Accessible dialog, focus trap/return, 320px, Playwright-proven | ? NEEDS HUMAN | Truth 6 behavior-unverified |

### Anti-Patterns Found

None in the 7976e0c SignIn.tsx hunk. No TODO/FIXME/placeholder introduced; the `.catch` is a real failure path (constructs a failure, calls `fail`), not a swallowed error log. No hardcoded empty data. No debt markers.

### Divergences

- **None for phase 55.** The 7976e0c commit also touches non-phase-55 files (phone, members, proxy, doctor); those are phase 56/57 scope and out of this verification's truths. Uncommitted `package*.json` / `docs/auth/README.md` working-tree changes (WR-05 scope sign-out) remain uncommitted and are not phase-55 truth.

### Human Verification Required

4 items in frontmatter `human_verification` (focus-return + screen reader, Reown/relay two-tap, on-device links, live GoTrue grant). Automated checks passed; awaiting owner.

### Gaps Summary

No FAILED truths, no missing/stub artifacts, no broken key links. The 7976e0c SignIn.tsx change (prop rename + stuck-handoff catch) voids no truth: the wallet tree is byte-identical to the prior verified HEAD, the rename preserves the seeded-failure value, and the new catch strengthens the same stuck-handoff flow class Truth 5 covers. Status remains `human_needed`, not `passed` — no passed status is fabricated.

---
_Verified: 2026-11-26T17:27:00Z_
_Verifier: gsd-verifier re-verification pass, HEAD 7976e0c. Evidence: git diff empty for wallet tree, file:line reads of SignIn.tsx + screen.ts + use-auth-flow.ts, targeted vitest (SignIn+screen 18/18, flow 58/58), fresh fingerprint. No full suite, no Playwright, no build, no device._
