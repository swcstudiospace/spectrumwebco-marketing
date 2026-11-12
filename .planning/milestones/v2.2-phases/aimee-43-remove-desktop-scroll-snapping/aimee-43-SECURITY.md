---
phase: aimee-43-remove-desktop-scroll-snapping
audited: 2026-10-14
asvs_level: 1
block_on: high
threats_total: 4
threats_closed: 4
threats_open: 0
verdict: SECURED
---

## SECURED

**Phase:** aimee-43 - Remove desktop scroll snapping
**Threats Closed:** 4/4
**ASVS Level:** 1 (grep-level presence); block_on: high
**Range audited:** base `302895c` to `HEAD` (`aee3eb7`, `824b72f`) for `lib app components scripts package.json package-lock.json`

### Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence (commands run by auditor) |
|-----------|----------|----------|-------------|--------|-------------------------------------|
| T-43-01 | Tampering (wrong-file deletion) | high | mitigate | CLOSED | `test -e lib/motion/snap.ts && test -e lib/motion/snap.test.ts` exits 0 (both present). `git diff --name-status 302895c HEAD -- lib app components scripts` lists only `D detent.test.ts`, `D detent.ts`, `M index.ts`, `D sticky.ts` under `lib/motion/`; `snap.*` is absent from the list. |
| T-43-02 | Tampering (surviving wheel listener or timer) | high | mitigate | CLOSED | Engine-reference grep for `setupSticky`, `motion/sticky`, `motion/detent`, `createDetent`, `mergeStops`, `measureStops` over `lib app components scripts` prints nothing (rc=1). Direct-registration grep (`addEventListener("wheel"` or `onWheel`) prints nothing (rc=1). `passive:\s*false` grep prints nothing (rc=1). `scroll-snap` grep over `app components lib` prints nothing (rc=1). Only wheel strings left are the allowlisted passive ones: `lib/motion/index.ts:17` (`INTENT`, registered at `:61` with `{ passive: true }`) and `lib/motion/idle.ts:38` (`{ passive: true, capture: true }`). Remaining `preventDefault` callers are form, FAQ and sign-in submit/click handlers (`faq.ts:191,215`, `forms.ts:30`, `contact.ts:26`, `BookingFlow.tsx:120`, `SignIn.tsx:135,146,173,188`), none on wheel. |
| T-43-03 | Tampering (dependency or lockfile drift) | medium | mitigate | CLOSED | `git diff --stat 302895c HEAD -- package.json package-lock.json` prints nothing. |
| T-43-04 | Tampering (edit outside D-05 scope) | medium | mitigate | CLOSED | `git diff --stat 302895c HEAD -- lib app components scripts package.json package-lock.json` shows exactly 4 files, 386 deletions, 0 insertions: `detent.test.ts` (133), `detent.ts` (102), `index.ts` (2), `sticky.ts` (149). `git status --porcelain -- lib app components scripts` is clean. `git diff 302895c HEAD -- lib/motion/index.ts` shows only the `setupSticky` import line and the `spine ? setupSticky(spine, reduce) : () => {},` array entry removed; the other four `local` entries (reveals, spine, hud, FAQ) and the `local.forEach` disposal are unchanged. `app/globals.css:40` still carries `scroll-padding-top`. |

### Removal regression assessment (pre-change `sticky.ts` and `detent.ts`, read via `git show 302895c:`)

No security-relevant defence was removed.

- Input handling or sanitisation: the code only read `WheelEvent.deltaX`, `deltaY`, `deltaMode` and `ctrlKey` to decide whether to scroll. It parsed no URL, string, HTML or user-supplied data and wrote nothing to the DOM beyond `window.scrollTo`.
- Event isolation: the `scrollsInside`, `data-nav-open` and `faqMoving` checks and the `ctrlKey` pinch-zoom bypass existed so the engine would not hijack nested scrollers, the open nav or zoom gestures. They guarded against its own interference. Deleting the only non-passive, cancelling wheel listener (`sticky.ts` `addEventListener("wheel", onWheel, { passive: false })`) removes that interference and does not remove a protection.
- Focus or navigation safety: the engine only called `window.scrollTo`. It never changed focus, `location` or history. Its keyboard, pointer and touch handlers (`onInput`) only released the glide. Anchor offsets are handled by CSS `scroll-padding-top`, which is retained.
- Listener teardown: the removed code registered and removed its own listeners symmetrically; remaining setups are still disposed via `local.forEach`.
- Net effect: the attack surface shrinks (one non-passive global listener, a ResizeObserver and several timers and rAF loops removed). No new dependency, network call, storage or permission was introduced.

### Phase artifact secret and PII scan (`.planning/phases/aimee-43-remove-desktop-scroll-snapping/`)

- `@`-address regex: no matches.
- Key-shaped regex (`sk|pk|rk|ghp|gho|xox|AKIA|eyJ` followed by 16 or more token characters): only false positives, the directory slug `aimee-43-remove-desktop-scroll-snapping` (matched on the `sk` in "desktop"). No real keys.
- Hex runs of 32 or more characters: none. Base64-like runs of 40 or more characters: only the same path slug.
- Phone-number-shaped strings and credential keywords (`password`, `secret`, `token`, `api key`, `bearer`): none.
- Result: no secret, token, email address or personal data in the phase artifacts.

### Unregistered Flags

None. `aimee-43-01-SUMMARY.md` has no `## Threat Flags` section and records no new attack surface; the diff adds none.

### Non-blocking notes

- `package.json` and `package-lock.json` are unchanged, so the dependency audit state is the same as before.
- The browser wheel probe and the owner's scroll-feel validation are functional gates, not security gates, and were not re-run here (read-only audit).

**threats_open:** 0
