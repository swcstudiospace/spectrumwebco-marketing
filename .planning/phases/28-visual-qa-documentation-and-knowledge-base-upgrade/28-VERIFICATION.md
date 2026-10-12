---
phase: 28-visual-qa-documentation-and-knowledge-base-upgrade
verified: 2026-10-12T02:00:00Z
status: human_needed
score: 4/4 must-haves verified
covered_files:
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-01-SUMMARY.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-02-SUMMARY.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-03-SUMMARY.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-REVIEW-ROOM.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/28-REVIEW-CONTENT.md
  - .planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/README.md
  - lib/stage-float.ts
  - lib/stage-float.test.ts
  - lib/build-plan-pdf.tsx
  - lib/build-plan-pdf.test.ts
  - lib/discovery-checklist.ts
  - lib/discovery-checklist.test.ts
  - components/draft/MingRoom.tsx
  - components/draft/CallVisuals.tsx
  - app/meetings/[token]/page.tsx
  - docs/ming/09-tools-slides-and-voice.md
  - docs/ming/27-call-visuals.md
  - docs/ming/28-question-checklist.md
  - docs/ming/31-build-plan-and-checklist.md
  - docs/ming/README.md
  - MEETINGS-SETUP.md
  - .env.example
covered_digest: "verifier-read-no-fingerprint-run"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Join a real 30-minute call on a phone from the emailed link, and separately from the text link (MEETINGS-SETUP.md QA script steps 1-2)"
    expected: "Stage stays pinned with the call bar and one-line agenda while scrolling; real Tavus video and Daily audio work"
    why_human: "Harness uses a labelled canvas.captureStream() stand-in; no audio proof exists"
  - test: "Join on a laptop and confirm the deck and brand chip sit over the video clear of Ming's face (QA script step 3); assess pinned-stage and PiP feel on real handsets"
    expected: "Overlays clear the face; breakout/pin/PiP/cover-crop feel right on real media aspect ratios"
    why_human: "Geometry is proven against a stand-in ellipse; real face position and cover-crop need eyes"
  - test: "Tap a whiteboard node, use Pin and Ask Ming; request an email and a text mid-call (QA script steps 4-5)"
    expected: "Pin/ask work; each message arrives exactly once"
    why_human: "Live email and SMS delivery cannot be proven without sending"
  - test: "Confirm the draft out loud; end the call; reply STOP (QA script steps 6-8)"
    expected: "'You confirmed' row appears; Build Plan PDF arrives once and Ove receives the blind copy; no further texts after STOP"
    why_human: "Requires the provisioned PAL calling the confirm tool plus live mail/SMS paths"
  - test: "Quiet-hours check (QA script step 9)"
    expected: "No text is sent 8pm-8am Sydney"
    why_human: "Only observable by scheduling the call to end after 8pm Sydney, else covered by the quiet-hours unit path (lib/meetings-attendee.test.ts)"
  - test: "Open the chapter PDF in a real browser (desktop + iOS Safari + Android Chrome)"
    expected: "Chapter slide pixels render correctly; viewer chrome works on both mobile engines"
    why_human: "Headless PDF viewer paints the iframe black; Chrome emulation is not those engines"
  - test: "Run PAL provisioning, web publication and Tavus recrawl as separate authorised steps"
    expected: "node scripts/tavus-pal.mjs creates/updates the PAL; docs and decks publish; recrawl attaches swc-ming documents; --check exits 0"
    why_human: "Explicitly unrun in this phase; needs an authorised session with quota"
---

# Phase 28: Visual QA, Documentation and Knowledge Base Upgrade — Verification Report

**Phase Goal:** The embedded room and the Build Plan PDF are proven in a real browser on phone, tablet and desktop, defects found are fixed, and the docs and knowledge documents describe exactly what shipped in phases 22-27.
**Verified:** 2026-10-12T02:00:00Z (against code and artifacts, not summaries)
**Status:** human_needed (all automatable checks pass; only the phase-boundary human-deferred items remain)
**Mode:** No build run by the verifier (orchestrator-owned integrated gates, recorded below). No product code, STATE.md, ROADMAP.md or state.json edited. No Tavus conversation, provider write, live email or SMS made.

## Per-criterion verdicts

| # | Criterion (ROADMAP success criterion) | Status | Evidence |
|---|----------------------------------------|--------|----------|
| 1 | Throwaway harness renders the real room in 10 states × phone/tablet/desktop; screenshots inspected; overlaps/clips/scroll/targets/contrast fixed with regression tests where practical; state-by-viewport table recorded | ✓ VERIFIED | Harness sources, README, 56-cell results.json, 6 screenshot reads, probe re-run, git log ef2e7b9..HEAD, lib/stage-float.ts + tests — see §1 |
| 2 | Build Plan PDF for each of the five plan ids renders at most two pages, no clipped text, inspected visually | ✓ VERIFIED | Page-count guard test run 26/26 pass, 2 PNG reads after round-2 copy change — see §2 |
| 3 | docs/ming 09, 27, 28, 31, README and MEETINGS-SETUP.md (env names, blind copy, unrun steps, human QA script) match merged code; BANNED clean; doc tests pass | ✓ VERIFIED | 12 code-vs-doc claim checks + .env.example names-only check — see §3 |
| 4 | npm test, lint and build pass; no provider write, Tavus call, live email or SMS; every human-deferred check listed with its exact manual step | ✓ VERIFIED | Gate results as given + human-deferred list with manual steps — see §4 |

**Score:** 4/4 criteria verified by code/artifact evidence. Human verification items are the phase's declared boundary (real video/audio, mobile engines, live delivery, provisioning/publication/recrawl), not gaps.

## 1. Room visual QA (criterion 1)

### 1a. Harness sources exist and match the README

`.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/` contains `README.md`, `build.mjs`, `shell.mjs`, `run.mjs`, `checks.mjs`, `entry.tsx`, `fixtures/cards.ts`, `stubs/{convex-react.ts, daily-js.ts, next-link.tsx, next-navigation.ts, convex-provider.tsx}` — every alias the README's esbuild section names (`convex/react`, `@daily-co/daily-js`, `next/link`, `next/navigation`, `@/components/ConvexProvider`, `@` root) exists on disk. Diff of committed copies vs the `/tmp/ming-qa` run copies: only machine-portability (`REPO_ROOT` / `PUPPETEER_CORE_DIR` env fallbacks replacing hardcoded `/root/...` paths in `build.mjs:14`, `shell.mjs:12`, `run.mjs:14,38,47,169`, plus viewport-list ordering) — functionally identical, and the README documents both env overrides. `probe.mjs` (true-viewport post-join probe) exists only under `/tmp/ming-qa`, not committed to `qa-harness/`; its numbers are restated in 28-01-SUMMARY.md Round-3b and were re-run below, but a future rerun would need it re-created — noted, not blocking.

The README's honesty section matches the shell: production-faithful page shell from `.next/server/app/about.html` (real header/footer/Hud, `shell.mjs`), `?state=` × 10 states via real `roomAccess`/`joining`/`join-failed` paths (`entry.tsx`), stand-in video labelled STAND-IN, `?offline=1` Convex path, genui stub returning reversed catalogue slides with `source: 'model'` so the `setRemote` path renders.

### 1b. Verdict table restated from the faithful-shell run

`/tmp/ming-qa/results/results.json` holds **56 cells** (10 states × 4 viewports + live states × 4 wide viewports). Independent tally from the JSON: `errors: 0`, **0 cells with `bandHits`**, **0 `hScroll` failures**, **0 clipped-text entries**. The only `inScopeTargets` flags are the 10 `768x1024` cells — desktop-size controls at tablet width, exactly the disclosed out-of-scope observation in 28-01-SUMMARY.md ("the 44px rule is narrow-only"). Zero in-scope small targets on 390/360. The SUMMARY's "40 PASS, 16 FIXED, 0 OPEN" is consistent with this JSON (16 FIXED = live/chapter/sharing cells on 1440/1280/1920 where the round-3 breakout/fold/Hud/banner fixes bite).

### 1c. Screenshot spot-checks (6 reads, including 1440x900 and 390x844 post-join probes)

| Screenshot | What was checked |
|---|---|
| `results/live-plan-1440x900.png` | Breakout stage wide; floating deck + brand chip over video, clear of the central face stand-in; call bar visible; Hud absent; production header |
| `results/live-plan-390x844.png` | Pinned narrow stage; call bar + compact agenda reachable; no h-scroll; stand-in labelled |
| `results/chapter-1440x900.png` | Chapter slide open; deck floats; face clear |
| `results/crops3/mont-g1.png` | Montage of wide live cells: deck + brand over video, face clear, deck text readable |
| `results/crops3/zoom-deck-after.png` (Round 3b) | Previous/Next/Ask-this row pinned below the 46% fold on the longest slide |
| `results/probe-568x320.png` (M-3) | Short-landscape: sticky capped, Leave/Mute/Camera reachable, compact agenda inside |

What a stand-in harness cannot prove (stated honestly in both README and SUMMARY): real Tavus video position, real Daily audio, iOS Safari/Android Chrome engines, chapter PDF pixels (headless paints the iframe black — presence/`src`/title asserted only), deck internal-scroll and cover-crop feel on real media. All routed to §4 human checks.

### 1d. Probe re-run (read-only, `cd /tmp/ming-qa && node probe.mjs`)

```
1440x900 scrollY=167 Leave bottom 744/900 stage 918 hud=none header=64
1280x720  scrollY=167 Leave bottom 664/720 stage 830 hud=none header=64
390x844   scrollY=235 Leave bottom 612/844 stage 296 hud=none header=60
```

Matches the SUMMARY's claimed numbers exactly (scrollY 167/167/235; Leave 744/664; stages 918/830/296; Hud none; header 64/64/60). The join-scroll fires at every width; the call bar is above the fold everywhere.

### 1e. FIXED defects: before/after evidence + git correspondence (`git log ef2e7b9..HEAD`)

| Claimed fix | Commit | Files | Before/after evidence |
|---|---|---|---|
| Breakout floats deck (stage 918/830px), fold-fit canvas, join scroll, banner 76px, Hud-off | `808b928` fix(28-01) | MingRoom.tsx, CallAgenda, OrbitPanels, app/meetings/[token]/page.tsx, stage-float.ts | round-2 `live-plan-1440x900.png` (deck in flow) vs `crops2/zoom-float1440.png`, `crops3/mont-g1/g3/h1/h2` |
| Round 3b: floating deck header + Previous/Next fixed outside body scroller | `c169fa1` fix(28-01) | CallVisuals.tsx | `crops3/zoom-deck-controls.png` (buttons cut) vs `zoom-deck-after.png`, `zoom-deck-questions.png`; `deckControls` geometry all-inside |
| Review M-1/M-2/M-3: logical breakout margins, deck scroller `tabIndex/role/label`, sticky `maxHeight 100svh-header-8 + overflowY auto` | `330f99e` fix(28-01) | MingRoom.tsx:709-710, CallVisuals.tsx:215-236, MingRoom.tsx:737-747 | `probe-640x360.png`, `probe-568x320.png`; true-viewport re-probe |
| Round-1 narrow touch rows (carried) | `392a4a2` fix(28-01) | OrbitPanels, notices | zero in-scope targets on 390/360 in results.json |

Docs/proof commits `fc9f186`, `84e3e03`, `b6b12ea`, `6853ad6`, `3221bdc` record the tables; no product-code change outside the owned files (`git diff --stat ef2e7b9..HEAD` confirms scope).

### 1f. Central-40% band: no overlay on wide viewports

`lib/stage-float.ts:4-5` defines the protected band `FACE_BAND_START 0.3 / FACE_BAND_END 0.7`; `floatingDeckWidth` (`lib/stage-float.ts:17-24`) returns null unless `stageWidth - 12 - deck` clears the 0.7 edge with ≥160px readable deck; `brandFrameFits` (`lib/stage-float.ts:28-31`) requires `12 + 168` clear of the 0.3 edge. Boundary pinned by `lib/stage-float.test.ts` (773→null, 774→220; 599→false, 600→true; plus `roomBreakout`, `stageCanvasHeight/MinHeight` pure-helper tests, all passing in the 867-test suite). Runtime proof: 0 `bandHits` across all 56 JSON cells, and the spot-checked wide screenshots show deck + brand chip outside the face ellipse.

## 2. Build Plan PDF QA (criterion 2)

- **Seven PDFs, 13 pages:** `/tmp/ming-pdf-qa/png/` holds all 13 PNGs (`video-intake` ×2, `convex-and-supabase` ×2, `rag-assistant` ×2, `consented-voice` ×2, `member-dashboard` ×2, `empty-draft` ×1, `wrapping-stress` ×2) — five plan ids + empty draft + stress draft, as claimed.
- **Page-count guard exists and passes:** `lib/build-plan-pdf.test.ts:30-35` counts `/Type /Page` (excluding `/Pages`) in the rendered bytes and asserts ≤2 pages per plan fixture + stress + empty (`lib/build-plan-pdf.test.ts:247,267,275`, commit `70065af` closing REVIEW-CONTENT M-01). Ran `npx vitest run lib/build-plan-pdf.test.ts lib/discovery-checklist.test.ts`: **2 files, 26/26 tests pass**.
- **Round-2 copy change verified in pixels:** read `png/video-intake-2.png` — checklist line now reads "We covered 6 of 8 discovery questions on the call. Still to cover with Ove: What timing do you have in mind, in your words?" (no "Next:", no heading repeat, no Ming-facing "their"); read `png/empty-draft-1.png` — "We have not covered the discovery questions yet. To start with: …" with the draft line on the page, honest empty sections. Matches `sceneChecklistLine` in `lib/build-plan-pdf.tsx:66-74` and the reworded q7 in `lib/discovery-checklist.ts:19`.

## 3. Docs accuracy (criterion 3) — 12 claims spot-checked against code

| # | Claim (docs) | Code evidence | Status |
|---|---|---|---|
| 1 | Thirteen fixed tools (11 meeting + lookup + recap), incl. `swc_confirm_draft` (doc 09, README, SETUP tool-auth) | `scripts/tavus-pal.mjs`: 11 `name: "swc_*"` meeting tools + LOOKUP_TOOL + recap action; `lib/tavus-drift.test.ts` pins 13 incl. `swc_recall_hindsight` | ✓ |
| 2 | Confirm contract: route → `draft:confirmCard`, BANNED via `cleanBeat`, `SAY.confirmed` | `app/api/tavus/tools/confirm-draft/route.ts:1,14-22`, `convex/lib/draft.ts` SAY | ✓ |
| 3 | `sms-plan` consent kind for the plan PDF link | `app/api/tavus/tools/send-resource/route.ts:29` (`smsKind: "plan"`), `lib/meetings.ts:244`, `convex/sms.test.ts:58` | ✓ |
| 4 | 5 s throttle / 30 s replay / 200-token cap / catalogue fallback / card-only model call | `app/api/meetings/genui/route.ts:14,17,22,29,99,127` (`GENUI_MIN_INTERVAL_MS=5000`, `TTL=30000`, `CACHE_MAX=200`) | ✓ |
| 5 | OIDC-or-key gating, `GENUI_MODEL` default `openai/gpt-4.1-mini` | `lib/call-scene-ai.ts:50-55,91` (`isGatewayAvailable`, `DEFAULT_MODEL`) | ✓ |
| 6 | Blind copy: attendee send only, skipped when attendee is Ove, via `bcc` through `sendEmail` | `lib/mailers.tsx:178`, `lib/email.ts:10,19,39` | ✓ |
| 7 | PDF sentences quote all three `sceneChecklistLine` branches verbatim | `lib/build-plan-pdf.tsx:66-74` vs docs/ming/31 — exact match incl. all-covered / none-covered | ✓ |
| 8 | q7 reworded visitor-neutral; order + 22/8 split unchanged | `lib/discovery-checklist.ts:19` ("What timing do you have in mind, in your words?"); no stale q7 string outside the intentional 28-02 before/after quote | ✓ |
| 9 | Pinned phone stage, ~1100px breakout with face-band fit, deck Previous/Next always visible with body-only scroll + Ask-this on questions, Hud hidden, header clearance | `MingRoom.tsx:709-710,737-747`, `CallVisuals.tsx:200-260` (flex column, scroller `tabIndex/role/label`, controls row), `app/meetings/[token]/page.tsx:17,22` (HUD_OFF) | ✓ |
| 10 | Prompt budget dated 2026-10-12 with drift note + dry run as live check (REVIEW-CONTENT I-01 fix) | `docs/ming/09-tools-slides-and-voice.md:13` (4,994 meet / 4,984 outbound); dry runs re-run here print "about 4994 tokens" / "about 4984 tokens", both under 5,000 | ✓ |
| 11 | Harness prerequisites/commands/limits in MEETINGS-SETUP.md match `qa-harness/README.md`; seven-PDF two-page claim backed by raster QA + automated guard | MEETINGS-SETUP.md harness subsection vs README (build/shell/run order, `npm run build` + Chrome + out-of-repo puppeteer-core, no new dep); §2 above | ✓ |
| 12 | Unrun steps stated (no PAL script invocation, no live mail/SMS/Tavus call/booking/deployment; publication + recrawl + provisioning separate) | MEETINGS-SETUP.md "Web publication, Tavus recrawl and PAL provisioning are separate, unrun steps"; `git log` shows docs-only + harness + component/test commits, no provisioning | ✓ |
| — | `.env.example` lists names only | File ends with empty `AI_GATEWAY_API_KEY=` and `GENUI_MODEL=`; no secret values anywhere in the file | ✓ |

No price/date/effort/team-size or invented-client wording introduced (BANNED-guard unchanged; doc tests in the green suite).

## 4. Gates (criterion 4) and human-deferred checks

**Gate results as given by the orchestrator (recorded, not re-run by the verifier except where noted):** `tsc` 0 errors; `npm run build` passes; `npm test` 66 files / 867 tests pass; `npm run lint` 0 errors with 4 pre-existing `convex/_generated` warnings; dry runs 4,994 (meet) and 4,984 (outbound) tokens — **independently confirmed** by the verifier's own `--dry-run` / `--dry-run --outbound` runs above; `package.json` unchanged — **confirmed** (`git diff HEAD -- package.json package-lock.json` empty). Additionally the verifier ran `npx vitest run lib/build-plan-pdf.test.ts lib/discovery-checklist.test.ts` → 26/26 pass.

**Every human-deferred check with its exact manual step** (all in the frontmatter `human_verification` list; sources: MEETINGS-SETUP.md Human QA script steps 1-9, 28-01/28-02 summaries, 28-REVIEW-ROOM/CONTENT):

1. Real Tavus video + Daily audio — QA steps 1-2: join on a phone from the emailed link and from the text link; scroll and confirm the pinned stage holds with call bar + one-line agenda.
2. iOS Safari and Android Chrome engines — repeat the call on both; Chrome emulation is not those engines.
3. Live email and SMS — QA steps 4-5, 7: request email + text mid-call (each arrives once); end the call and confirm the Build Plan PDF arrives once with Ove's blind copy; reply STOP and confirm silence (step 8).
4. Chapter PDF pixels in a real browser — open the chapter slide outside headless (headless paints black).
5. Pinned-stage and PiP feel on real handsets — QA step 3 on a laptop (deck + brand chip clear of Ming's face) plus real-media aspect ratios and cover-crop judgment.
6. Provisioning, publication and recrawl — as separate authorised steps: `node scripts/tavus-pal.mjs` (meet + `--outbound`), web publication of docs/decks, Tavus recrawl of `swc-ming` documents, `--check` exits 0 for both profiles.
7. Quiet hours — QA step 9: schedule the call to end after 8pm Sydney, or record unit-path coverage (`lib/meetings-attendee.test.ts`) instead of live observation.

## Gaps summary

No gaps. Every automatable element of all four success criteria is evidenced in code, tests, geometry JSON, screenshots, re-run probes and git history. The `human_needed` status reflects only the phase's declared boundary: nothing automation can honestly prove about real video, real engines, live delivery, or authorised provisioning remains unlisted — each is recorded above with its exact manual step.

---

_Verified: 2026-10-12T02:00:00Z_
_Verifier: Verify28 (goal-backward: code and artifacts, not summaries)_
