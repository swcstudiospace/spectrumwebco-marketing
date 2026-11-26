---
phase: aimee-43-remove-desktop-scroll-snapping
audited: 2026-11-26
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
**Range audited:** removal commits `aee3eb7` (2-line `index.ts` unwire) and `824b72f` (3 file deletions), re-verified at HEAD `c9628b8` on 2026-11-26 for `lib app components scripts package.json package-lock.json`. Re-verification checks run against `HEAD` (`git grep HEAD`, `git show HEAD:`) so unrelated uncommitted working-tree changes (later phases 51/52 and deps) do not count as Phase 43 drift; the Phase 43 removal diff is scoped to `aee3eb7^..824b72f`.

### Threat Verification

| Threat ID | Category | Severity | Disposition | Status | Evidence (commands run by auditor at HEAD `c9628b8`) |
|-----------|----------|----------|-------------|--------|--------------------------------------------------------|
| T-43-01 | Tampering (wrong-file deletion) | high | mitigate | CLOSED | `git ls-tree HEAD lib/motion/snap.ts lib/motion/snap.test.ts` lists both blobs (`snap.ts` `cf0e395`, `snap.test.ts` `33503bf`); `git ls-tree HEAD` lists no `sticky.ts`, `detent.ts` or `detent.test.ts`. `git diff --name-status aee3eb7^ 824b72f -- lib app components scripts package.json package-lock.json` lists only `D detent.test.ts`, `D detent.ts`, `M index.ts`, `D sticky.ts`; `snap.*` absent. |
| T-43-02 | Tampering (surviving wheel listener or timer) | high | mitigate | CLOSED | `git grep -E "setupSticky\|motion/sticky\|motion/detent\|createDetent\|mergeStops\|measureStops" HEAD -- lib app components scripts` prints nothing (rc=1). `git grep -E "addEventListener\(\s*['\"]wheel['\"]\|onWheel" HEAD -- lib app components scripts` prints nothing (rc=1). `git grep "passive: false" HEAD -- lib app components scripts` prints nothing (rc=1). `git grep "scroll-snap" HEAD -- app components lib` prints nothing (rc=1). Only wheel strings left are the allowlisted passive ones: `lib/motion/index.ts:17` (`INTENT`, registered at `:61` with `{ passive: true }`) and `lib/motion/idle.ts:3` (`WAKE`, registered with `{ passive: true, capture: true }`). Remaining `preventDefault` callers in `lib/motion` are form, FAQ and contact submit/click handlers (`contact.ts:26`, `faq.ts:191,215`, `forms.ts:30`), none on wheel. |
| T-43-03 | Tampering (dependency or lockfile drift) | medium | mitigate | CLOSED | Phase 43 removal diff introduces no dependency drift: `git show --stat aee3eb7` (1 file, 2 deletions) and `git show --stat 824b72f` (3 files, 384 deletions) list no `package.json` or `package-lock.json`; `git diff aee3eb7^ 824b72f -- package.json package-lock.json` is empty. Later lockfile changes at HEAD (e.g. `35dd8bc` advisory-fix upgrade, `a7f9337` Next.js upgrade) belong to later phases and are not Phase 43 drift. |
| T-43-04 | Tampering (edit outside D-05 scope) | medium | mitigate | CLOSED | `git diff --stat aee3eb7^ 824b72f -- lib app components scripts package.json package-lock.json` shows exactly 4 files, 386 deletions, 0 insertions: `detent.test.ts` (133), `detent.ts` (102), `index.ts` (2), `sticky.ts` (149). `git diff aee3eb7^ aee3eb7 -- lib/motion/index.ts` shows only the `setupSticky` import line and the `spine ? setupSticky(spine, reduce) : () => {},` array entry removed; the other four `local` entries (reveals, spine, hud, FAQ — `index.ts:157-164` at HEAD) and the `local.forEach` disposal (`:176`) are unchanged in shape (later `whenIdle` spine wrapping is a later-phase change to the surviving entry, not a Phase 43 edit). `git grep "scroll-padding-top" HEAD -- app/globals.css` still matches `app/globals.css:40`. |

### Removal regression assessment (pre-change `sticky.ts` and `detent.ts`, read via `git show aee3eb7^:`)

No security-relevant defence was removed.

- Input handling or sanitisation: the code only read `WheelEvent.deltaX`, `deltaY`, `deltaMode` and `ctrlKey` to decide whether to scroll. It parsed no URL, string, HTML or user-supplied data and wrote nothing to the DOM beyond `window.scrollTo` (`sticky.ts:62`).
- Event isolation: the `scrollsInside`, `data-nav-open` and `faqMoving` checks and the `ctrlKey` pinch-zoom bypass existed so the engine would not hijack nested scrollers, the open nav or zoom gestures. They guarded against its own interference. Deleting the only non-passive, cancelling wheel listener (`sticky.ts:134` `addEventListener("wheel", onWheel, { passive: false })`) removes that interference and does not remove a protection.
- Focus or navigation safety: the engine only called `window.scrollTo`. It never changed focus, `location` or history. Its keyboard, pointer and touch handlers (`onInput`) only released the glide. Anchor offsets are handled by CSS `scroll-padding-top`, which is retained.
- Listener teardown: the removed code registered and removed its own listeners symmetrically; remaining setups are still disposed via `local.forEach`.
- Net effect: the attack surface shrinks (one non-passive global listener, a ResizeObserver and several timers and rAF loops removed). No new dependency, network call, storage or permission was introduced.

### Phase artifact secret and PII scan (`.planning/milestones/v2.2-phases/aimee-43-remove-desktop-scroll-snapping/`)

- Key-shaped regex (`sk|pk|rk|ghp|gho|xox|AKIA|eyJ` followed by 16 or more token characters): rerun 2026-11-26; hits are only the directory slug `aimee-43-remove-desktop-scroll-snapping` (matched on the `sk` in "desktop") and historical path strings. No real keys.
- `@`-address regex: no matches.
- Phone-number-shaped strings and credential keywords (`password`, `secret`, `token`, `api key`, `bearer`): none beyond the generic words in plan text. No secret, token, email address or personal data in the phase artifacts.

### Unregistered Flags

None. `aimee-43-01-SUMMARY.md` has no `## Threat Flags` section (verified 2026-11-26) and records no new attack surface; the removal diff adds none. No threat flag maps to a missing threat ID.

### Non-blocking notes

- `package.json` and `package-lock.json` carry no Phase 43 change; later dependency upgrades are out of scope for this verdict.
- The browser wheel probe and the owner's scroll-feel validation are functional gates, not security gates, and were not re-run here (read-only audit). SCR-01..03 closure rests on the code evidence above plus the recorded probe in `aimee-43-01-SUMMARY.md` and the owner UAT pass in `aimee-43-UAT.md` cited by `aimee-43-VERIFICATION.md`.

**threats_open:** 0
