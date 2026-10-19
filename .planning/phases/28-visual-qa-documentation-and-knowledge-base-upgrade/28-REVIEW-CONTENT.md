# 28-REVIEW-CONTENT: PDF, checklist and docs changes

Scope: `lib/build-plan-pdf.tsx` + `lib/build-plan-pdf.test.ts` (new
`sceneChecklistLine` attendee sentences), `lib/discovery-checklist.ts` +
`lib/discovery-checklist.test.ts` (q7 rewording), every doc file in
`git diff ef2e7b9..HEAD --stat -- docs MEETINGS-SETUP.md .env.example
lib/tavus-drift.test.ts` (8 files), plus stale-quote sweep for the old q7
text across `docs/ming/*`, `scripts/tavus-pal.mjs` and `.planning`.
Code facts re-verified against `lib/stage-float.ts`,
`app/api/meetings/genui/route.ts`, `lib/call-scene-ai.ts`,
`lib/mailers.tsx`, `lib/email.ts`, `lib/case-studies.ts`,
`convex/lib/draft.ts` (BANNED), `scripts/tavus-pal.mjs`,
`components/draft/CallVisuals.tsx`, `app/meetings/[token]/page.tsx` and
`.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md`.
No build/tests/lint run (orchestrator-owned). No files edited.

## Verdicts by category

- BLOCKER: no findings.
- HIGH: no findings.
- MEDIUM: 1 finding (M-01, no automated pin for the claimed two-page maximum).
- INFO: 2 findings (I-01 prompt token counts will drift; I-02 QA-script step 9
  is not executable inside one 30-minute call).

Categories with no findings are stated explicitly above; every factual claim
checked is listed as verified below so a clean category is evidence, not
an assumption.

## Verified claims (all hold)

- Tool count thirteen: `lib/tavus-drift.test.ts` lists 13 names
  (`swc_intro_call_recap`, `swc_lookup_build_plan` + 11 meeting tools
  including the added `swc_recall_hindsight`). `scripts/tavus-pal.mjs` defines
  the same 11 `name: "swc_*"` meeting tools plus `LOOKUP_TOOL` and the recap
  action, with prompt lines and Hindsight banks
  (`swc-customer-communication`, `swc-solutions-architect`) matching
  `docs/ming/09-tools-slides-and-voice.md`. The "thirteen fixed tools /
  eleven meeting tools" wording in doc 09, `docs/ming/README.md` and
  MEETINGS-SETUP.md Tool-auth is consistent everywhere.
- Throttle/cache: doc 27's "one model call per token every 5 seconds",
  "30-second per-token replay cache", "bounded to 200 tokens" match
  `GENUI_MIN_INTERVAL_MS = 5000`, `GENUI_SCENE_TTL_MS = 30000`,
  `GENUI_SCENE_CACHE_MAX = 200` in `app/api/meetings/genui/route.ts`, and
  `genuiRememberToken` evicts the oldest key from BOTH maps, so "bounded"
  is accurate. `isGatewayAvailable` (`AI_GATEWAY_API_KEY` set OR
  `VERCEL === "1"`), `GENUI_MODEL` default `openai/gpt-4.1-mini`, and the
  "only when `draft:publicCard` returns a card" gate all match code.
- bcc: "attendee email blind-copies Ove, skipped when the attendee address is
  Ove's own, no other email carries the copy" matches `mailBuildPlanPdf`
  (`...(skipBcc ? {} : { bcc: [owner] })`), `sendEmail` (`...(bcc?.length ?
  { bcc } : {})`) and the bcc-matrix tests. `sendAttendeePdf` claim/hold,
  confirm-on-success/release-on-failure matches `lib/meetings.ts`.
- Stage rules: "about 1100px and up" = `BREAKOUT_MIN_VIEWPORT = 1100`;
  "middle 40% face band" = `FACE_BAND_START 0.3` / `FACE_BAND_END 0.7`;
  "decided from the measured stage width, never the viewport" matches
  `floatingDeckWidth(stageWidth)` / `brandFrameFits(stageWidth)` signatures;
  "too-narrow puts the deck under the video" matches the null-return path.
  HUD hiding matches `HUD_OFF = "main[data-meeting-page] ~
  .hud{display:none}"` in `app/meetings/[token]/page.tsx`.
- Deck controls: "Previous and Next on every slide (disabled at the first and
  last); questions slide also carries Ask this" matches
  `components/draft/CallVisuals.tsx:240-249` (`disabled={atStart/atEnd}`,
  `slide.kind === "questions" && onAsk`). Agenda claims match
  `lib/call-agenda.ts` (`checklistProgress` + `DISCOVERY_MINUTES`) and the
  compact pinned agenda in `MingRoom.tsx:798,878`.
- PDF sentences: doc 31 quotes all three `sceneChecklistLine` branches
  verbatim, including the all-covered and none-covered branches; the
  `expect(...).not.toContain("Next:")` test pins the removed pointer.
  `swc_confirm_draft` route/mutation/`SAY.confirmed`/`cleanBeat`
  BANNED-guard chain and the Overlays prompt paragraph match
  `scripts/tavus-pal.mjs:169-172`.
- BANNED safety, every branch: fixed words in all three `sceneChecklistLine`
  branches contain no BANNED trigger; the only variable part (`next`) is a
  fixed `DISCOVERY_CHECKLIST` string, never visitor input, and
  `buildScenePdfLines` feeds the composed line through the same guard that
  refuses bytes on trip. New q7 passes the per-question BANNED test. No new
  user-facing string in the diff trips the `convex/lib/draft.ts` regex
  ("one business day", "200 tokens", "30-second", "five plans" all miss the
  NUMBER+noun adjacency the regex requires).
- None-covered branch: returns a complete sentence with the first question
  named; `next: null` variant degrades to a clean standalone sentence.
- No secret value: `.env.example` adds only two empty names
  (`AI_GATEWAY_API_KEY=`, `GENUI_MODEL=`); MEETINGS-SETUP.md uses only
  `TAVUS_API_KEY=...` placeholders. No price, effort, team-size or invented
  client anywhere in the diff; historical `2026-10-10` operational dates are
  pre-existing and never enter a guarded line.
- Case-study example row matches the `CaseStudy` type exactly: `id`,
  `consented: true`, `planIds: [...]`, `title`, `outcome`, `shape`, plus
  optional `client`/`url`/`built`, labelled docs-only/not-a-real-client.
  `CASE_STUDIES` still ships empty; `caseStudyForPlan` null-guard claim holds.
- Unrun-steps honesty: "PAL script never invoked; no live email, SMS, Tavus
  call, booking submission or deployment; reminder texts deferred" claims no
  provisioning, recrawl, publication or deployment. Consistent with the
  quota-deferred boundary; nothing contradicts it.
- Harness section: shell/build/run command order, `npm run build` + headless
  Chrome + out-of-repo `puppeteer-core` prerequisites, "no dependency added"
  (no `package.json` in the full diff stat) all match `qa-harness/README.md`;
  the "cannot prove" tail (stand-in video, no iOS/Android engines, no live
  mail/SMS) is complete and honest. Seven-PDF/two-page-maximum claim is
  backed by `28-02-SUMMARY.md` raster QA (13 page PNGs viewed, stress draft
  included) — with the automation gap noted in M-01.
- Stale q7 sweep: no verbatim copy of "What is their timing, in their words
  (never a commitment)?" remains outside the intentional before/after quote
  in `28-02-SUMMARY.md`. `scripts/tavus-pal.mjs:204,416` and
  `docs/ming/04-discovery-questions.md:19` use paraphrases of intent ("Their
  timing. Capture it…"), not the checklist question, so no prompt or doc
  quotes the old fixed string. Token regex `^[a-f0-9]{32}$` usage and
  "synthetic 32-hex fixtures" wording are consistent. No side effects at
  import time in either changed lib file (pure exports only).

## MEDIUM

### M-01: Two-page-maximum PDF claim has no automated enforcement

**File:** `lib/build-plan-pdf.test.ts` (missing assertion);
`MEETINGS-SETUP.md:257` (claim site).
**Issue:** The setup doc states every one of seven Build Plan PDFs "fits the
two-page maximum", but that rests solely on manual raster QA recorded in
`28-02-SUMMARY.md`. No test counts pages, so a future scene change (longer
node detail, more confirmations, a third alternative) can silently push the
document past two pages and falsify the doc without failing any gate. The
`wrap={false}` section grouping in `BuildPlanSceneDocument` makes overflow
(rather than clean pagination) the likely failure mode, which is worse than
a longer-but-readable PDF.
**Fix:** Count pages in the existing `pdfText` helper path, e.g. matches of
`/Type\s*/Page[^s]/g` on the raw bytes, and assert `<= 2` for each of the
five plan fixtures plus a long-text stress draft:
```ts
const pageCount = (bytes: Buffer) =>
  (bytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
expect(pageCount(pdf.bytes)).toBeLessThanOrEqual(2);
```

## INFO

### I-01: Prompt token counts (4,992 / 4,982) will drift with no pin

**File:** `docs/ming/09-tools-slides-and-voice.md:13`.
**Issue:** `--dry-run` prints `Math.round(length / 4)`, so the quoted counts
change with any prompt, catalogue or content edit. Nothing pins or
re-checks them; the numbers will go stale silently.
**Fix:** Append "as of 2026-10" to the sentence, or assert a `< 5000`
estimate in a `tavus-pal` dry-run test.

### I-02: QA-script step 9 cannot run inside one 30-minute call

**File:** `MEETINGS-SETUP.md:243-254` (step 9).
**Issue:** "Confirm no text is sent during quiet hours (8pm to 8am Sydney)"
is not observable on a single live call unless the call is deliberately
scheduled to straddle the boundary; as written, a tester running steps 1–8
in daytime can never execute step 9.
**Fix:** Annotate step 9: "Schedule the call to end after 8pm Sydney, or
cover via the quiet-hours unit path and note it as such."
