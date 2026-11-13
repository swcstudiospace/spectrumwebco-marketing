# Phase 41 Owner Runbook — Phone and Laptop Joins (DEV-01, DEV-02, DEV-03)

Run inside phase 40's live session per D-01. Record verdicts in `aimee-41-RESULTS.md`. No screenshot is committed to the repo; captures stay outside it or masked. Env-var and id names only — no secret values, addresses, numbers, or transcript text.

## 0. What automation already proved (skip on the real devices)

The phase-28 QA harness (`.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/`) mounts the real room components (`LiveCompanionDraft`, `MingRoom`) in headless Chrome with programmatic geometry checks per the README "Reading the geometry JSON" section: no horizontal scroll (`hScroll`), every zone rect inside the stage rect (`zonesOutsideStage` empty, nothing of the room in page flow), the face band clear above the bottom strip (`bandHits` empty outside the presenting exemptions), sheets below the face line and never over the picture-in-picture, the stuck stage holding the call bar while scrolled (the `pin` sticky-root rule: root top equals header height while the notes extend), 44px targets (`cornerControls`, `inScopeTargets`), and glass contrast ratios (surface alpha 0.70, recomputed white/lilac ratios).

MEETINGS-SETUP.md "Human QA script" steps 1 to 3 are the live legs this runbook covers; the harness "Visual QA harness (what automation proved)" section is the offline proof behind them. On the real devices below, check only what automation cannot prove: real video, real touch, real browsers.

## 1. iPhone in iOS Safari (DEV-01; ROADMAP Phase 41 success criterion 1)

- Device and browser: real iPhone in iOS Safari.
- Action A: join from the emailed link.
- Action B: separately, join from the text link after the YES reply.
- Expected observations (ROADMAP criterion 1; CONTEXT D-03): the stage stays pinned under the header; the call bar stays reachable; nothing scrolls sideways; touch targets are at least 44px; the Agenda sheet reads over the lower video (open the Agenda tab per QA script step 2 and confirm the sheet reads over the lower video).
- Expected text-link memory sentence (D-04): recall follows the meeting, not the link. A join through the emailed link stores `emailVerifiedAt` on the meeting (`claimRoom`) and `visitorTag` trusts that stored mark on every later join, so a text-link join of a meeting that Action A already verified keeps recall; a text-link join of a meeting that has never been joined through its emailed link carries no memory tags and recalls nothing. Either outcome is expected, not a defect; record which case applied.
- Evidence to record: verdict plus exact device model, OS version, and browser version in the DEV-01 row, with an evidence reference pointing outside the repo or to a masked capture.

## 2. Android phone in Android Chrome (DEV-02; ROADMAP Phase 41 success criterion 1)

- Device and browser: real Android phone in Android Chrome.
- Action A: join from the emailed link.
- Action B: separately, join from the text link after the YES reply.
- Expected observations (ROADMAP criterion 1; CONTEXT D-03): the stage stays pinned under the header; the call bar stays reachable; nothing scrolls sideways; touch targets are at least 44px; the Agenda sheet reads over the lower video (open the Agenda tab per QA script step 2 and confirm the sheet reads over the lower video).
- Expected text-link memory sentence (D-04): recall follows the meeting, not the link. A join through the emailed link stores `emailVerifiedAt` on the meeting (`claimRoom`) and `visitorTag` trusts that stored mark on every later join, so a text-link join of a meeting that Action A already verified keeps recall; a text-link join of a meeting that has never been joined through its emailed link carries no memory tags and recalls nothing. Either outcome is expected, not a defect; record which case applied.
- Evidence to record: verdict plus exact device model, OS version, and browser version in the DEV-02 row, with an evidence reference pointing outside the repo or to a masked capture.

## 3. Laptop (DEV-03; ROADMAP Phase 41 success criterion 2)

- Device and browser: laptop (desktop browser).
- Action A: join from the emailed link.
- Action B: separately, join from the text link after the YES reply.
- Expected observations (ROADMAP criterion 2; CONTEXT D-03; QA script step 3): the left column and right column sit on the video clear of the middle face band, with the caption in the bottom strip.
- Expected text-link memory sentence (D-04): recall follows the meeting, not the link. A join through the emailed link stores `emailVerifiedAt` on the meeting (`claimRoom`) and `visitorTag` trusts that stored mark on every later join, so a text-link join of a meeting that Action A already verified keeps recall; a text-link join of a meeting that has never been joined through its emailed link carries no memory tags and recalls nothing. Either outcome is expected, not a defect; record which case applied.
- Evidence to record: verdict plus exact device model, OS version, and browser name and version in the DEV-03 row, with an evidence reference pointing outside the repo or to a masked capture.
