# Phase 28: Visual QA, Documentation and Knowledge Base Upgrade - Context

**Gathered:** 2026-10-11
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), decisions taken from the user's brief and repository evidence

<domain>
## Phase Boundary

Phases 22-27 built the immersive call experience (the `/meeting/<token>` link, scene model, whiteboard, branded stage, floating deck, AI scene focus, call agenda, Build Plan PDF, invitation and SMS flow, confirm tool). It has only ever been checked by unit tests and `renderToStaticMarkup`; nobody has looked at it in a browser. This phase proves it on real viewports, fixes what the eyes and the geometry checks find, inspects the Build Plan PDF as rendered pages, and brings the docs and Ming's knowledge documents in line with everything that shipped in 22-27. No new feature: only defect fixes, docs and evidence. No Tavus conversation, preview, Daily join, booking submission, live email or SMS, provider write, provisioning, recrawl, publication or deployment in any task.

</domain>

<decisions>
## Implementation Decisions

### What phases 22-27 shipped (docs and QA must match this, verify each claim in code)

- Link: every attendee link is `https://<site>/meeting/<cardToken>` (`cardPath()` in convex/lib/draft.ts); the plural `/meetings/<token>` still renders; robots disallows both; token regex `^[a-f0-9]{32}$`.
- Scene model and checklist: `lib/ming-build-plan-scene.ts` (`buildPlanScene`), `lib/discovery-checklist.ts` (eight questions, 22/8 minute split, `checklistProgress`).
- Room: `components/draft/MingRoom.tsx` (stage, aside, join states early/open/joining/over/unsupported), `CallVisuals.tsx` (branded frame, floating deck), `CallWhiteboard.tsx` (tap a node for its role, pin, ask Ming), `CallAgenda.tsx` (N of 8 covered, phase, about N minutes left), `LiveCompanionDraft.tsx` (card rows including "You confirmed").
- AI scene focus: Vercel AI SDK structured output of enums only (`lib/call-scene-ai.ts`, `app/api/meetings/genui/route.ts`); it runs when `AI_GATEWAY_API_KEY` is set or on a Vercel runtime (the project has OIDC enabled, so no key is needed in production); only for a real meeting; at most one model call per token every 5 seconds, with a 30-second per-token replay cache of the last safe scene (bounded to 200 tokens); any failure returns the catalogue scene; `GENUI_MODEL` overrides the model.
- Build Plan PDF: `lib/build-plan-pdf.tsx` (`renderSceneBuildPlanPdf`, diagram, patterns, alternatives with the confirmed one marked, "What you confirmed", checklist line, brand), sent automatically once to the attendee after the call and blind-copied to Ove (`mailBuildPlanPdf` in lib/mailers.tsx, `bcc` in lib/email.ts), also on request in the call (`send-resource` kind `plan-pdf`), by an authorised link text (`plan` SMS consent kind, `sms-plan` kind, route `app/meeting/[token]/plan.pdf/route.ts`).
- Tools: `swc_confirm_draft` (route `app/api/tavus/tools/confirm-draft/route.ts`, writes the visitor's confirmation through `draft:confirmCard`), the other mid-call tools, and Ming's prompt: an Overlays section (meet profile only), trimmed to 4,992 tokens (meet) and 4,982 (outbound) from 5,170 and 5,226 against Tavus's 5,000 guidance. The live PAL is not updated until `node scripts/tavus-pal.mjs` is run in an authorised session.
- Invitation: `emails/MeetingInvite.tsx`, `emails/MeetingConfirmed.tsx` with a shared `MeetingAgenda` block; consented invitation text with the `/meeting/<token>` link.
- Case studies: `CASE_STUDIES` in `lib/case-studies.ts` is empty by the user's decision (dark until Ove supplies approved, consented stories); the slide never renders for an empty catalogue.

### Visual QA method (plan 28-01)

- A throwaway harness lives outside the product source tree (build it under /tmp/ming-qa, then copy the harness sources, not screenshots, into `.planning/phases/28-visual-qa-documentation-and-knowledge-base-upgrade/qa-harness/` with a README so a human can rerun it). Tools that exist on this machine: `esbuild` (node_modules/.bin/esbuild), headless Chrome (`/usr/bin/google-chrome --headless=new --no-sandbox --disable-gpu`, verified to write screenshots), and `puppeteer-core` in the global bun install (look under /root/.local/share/reflex/bun/install/global/node_modules; use it with `executablePath: '/usr/bin/google-chrome'`, `headless: 'new'`, args `--no-sandbox`). No new dependency may be added to package.json.
- The harness bundles the REAL components (`LiveCompanionDraft`/`MingRoom` and what they import) with esbuild, using aliases for `convex/react` (a stub whose `useQuery`, `useMutation`, `useAction` return fixture data chosen by URL query), `@daily-co/daily-js` (a fake call object that reports one remote participant whose video track is a stand-in `canvas.captureStream()` with a face-sized ellipse so overlap with the face can be judged, clearly labelled as a stand-in, never real Tavus footage) and any `next/*` module that cannot run in a plain page. It must not change product code to make the harness work.
- States: early, open (join button), joining, live with an empty card, live with a plan and AI focus applied, a chapter slide open, screen sharing, over, unsupported browser, join failed. Viewports: 390x844 (mobile emulation, touch, device scale 3), 768x1024, 1440x900, plus 360x740 as the narrow floor.
- Evidence per state and viewport: a screenshot that is actually looked at, plus programmatic checks run in the page: no horizontal scroll (`documentElement.scrollWidth <= innerWidth`), no text clipped by overflow, bounding boxes of the floating deck, branded frame, agenda, whiteboard, transcript and call bar do not cover the video's face area or each other beyond what the design intends, every interactive element at least 44x44 CSS px on the narrow viewports, visible focus, readable contrast for the muted text tokens, and the `prefers-reduced-motion` path.
- A defect is anything that fails those checks or looks wrong. Fix it in the component (inline styles and tokens as the repo already does), keep behaviour, add a regression test only where the fix is logic (a layout class cannot be meaningfully unit-tested; never assert source text). Re-run the harness after each fix and record before and after.
- What this cannot prove stays human-deferred and must be stated plainly: real Tavus video, real Daily audio, iOS Safari and Android Chrome behaviour (Chrome emulation is not those engines), live email and SMS. List them as human checks in the SUMMARY and in MEETINGS-SETUP.md.

### PDF QA method (plan 28-02)

- Render the real `renderSceneBuildPlanPdf` for each of the five plan ids (`lib/ming-plans.ts` BUILD_PLANS ids) with a realistic fixture draft (goal, constraints, candidate architecture, first slice, open question, a chosen shape, a stored confirmation, all BANNED-clean) and once with an empty draft, then rasterise each page (look for `pdftoppm`, `mutool`, or python `fitz`/`pdf2image` on the machine; if none exists, report that honestly and fall back to extracting text and page count with the PDF library already in node_modules) and look at the pages. Check: at most two pages, no clipped or overlapping text, the diagram readable, the logo present, the draft-not-commitment line on every page, the confirmed alternative marked, the "What you confirmed" section present only when there is a confirmation.
- Fix defects in `lib/build-plan-pdf.tsx` (plus its tests). A change to a `lib/*-pdf.tsx` file needs a full `npm run build` to type-check (react-pdf `Image` has no `alt` prop); the orchestrator runs the build, the executor runs `npx tsc --noEmit --incremental false`.

### Documentation method (plan 28-03)

- Files: docs/ming/09 (tools: add `swc_confirm_draft` and fix the tool count wherever it is stated; the trimmed prompt budget), 26, 27 (the AI scene runs on Vercel through OIDC or with a key; the agenda; the whiteboard and deck behaviour as shipped), 28 (the checklist and its visible progress), 31 (confirmation capture; automatic send and the blind copy to Ove), docs/ming/README.md (index, counts), MEETINGS-SETUP.md (environment table with names only: `AI_GATEWAY_API_KEY` optional on Vercel because OIDC is on, `GENUI_MODEL`; the blind copy; the AI scene gating; how Ove adds a consented case study, as a docs-only fenced example row that uses the exact fields of the `CaseStudy` type in lib/case-studies.ts with angle-bracket placeholders and the consent requirement, while `CASE_STUDIES` stays empty; the steps that are NOT run yet and need an authorised session: provisioning the PAL with `node scripts/tavus-pal.mjs` so Ming gets the new tool and prompt, publication of the docs, the Tavus recrawl, deployment; and a human QA script for what automation cannot check: join from iPhone Safari and Android Chrome through the emailed link and through the text link, overlays follow the call, tap a whiteboard node, request an email and a text mid-call, end the call, the Build Plan arrives once, Ove's blind copy arrives, STOP stops texts, quiet hours hold texts) and `.env.example` if it exists (names only, no values).
- Every factual claim must be checked against the code (grep the symbol, read the route) before it is written; docs stay free of price, date, effort, team size and any invented client, in plain Australian English, consistent with the existing docs tone, and must pass the existing doc tests (find them: the repo has word-count and banned-content tests over docs/ming). Do not regenerate docs/ming/presentations/*.pdf unless a statement in it is now false.

### File ownership (disjoint; three plans run in parallel in one wave)

- 28-01 owns: components/draft/** (MingRoom.tsx, CallVisuals.tsx, CallWhiteboard.tsx, CallAgenda.tsx, LiveCompanionDraft.tsx, OrbitPanels.tsx and any other file there), app/meetings/[token]/**, app/meeting/[token]/page.tsx, lib/call-*.ts and lib/room-support.ts when a fix needs it, their tests, and the `qa-harness/` directory plus `28-01-SUMMARY.md`.
- 28-02 owns: lib/build-plan-pdf.tsx, lib/build-plan-pdf.test.ts and `28-02-SUMMARY.md`; its throwaway render script lives in /tmp.
- 28-03 owns: docs/ming/*.md, docs/ming/README.md, MEETINGS-SETUP.md, `.env.example`, the doc tests it must extend, and `28-03-SUMMARY.md`.

Stay inside your files. If you need a change in another plan's file, say so in your SUMMARY instead.

### Invariants for every task

- Never a price, date, effort or team size on any surface (`BANNED` in convex/lib/draft.ts); the AI model writes no free text that reaches the screen; case studies stay empty; token regex `^[a-f0-9]{32}$`; consent never bypassed.
- Next.js here has breaking changes: read `node_modules/next/dist/docs` before route or page work (AGENTS.md).
- Do not run `npm run build` while other executors work (shared .next); run targeted tests, `npm test`, `npm run lint` and `npx tsc --noEmit --incremental false`. Vitest only picks up lib/**, app/**, convex/** `*.test.ts` files.
- Never touch the user's untracked files (.mcp.json, SUPABASE-CONSOLIDATION.md, SUPABASE-MCP.md, convex/_generated/, supabase/migrations/); the harness may read convex/_generated through an alias but must not edit it.

</decisions>

<code_context>
## Existing Code Insights

- The room reads `useQuery(roomInfoRef)` for `RoomInfo` (`convex/lib/room.ts`: status, startsAt, endsAt, hasRoom, ready) and joins through a Convex action returning `{ ok, url, name, conversationId }`; `lib/room-session.ts` abstracts the Daily call object; `lib/room-support.ts` decides the unsupported-browser notice.
- Overlay components are inline-styled with tokens from emails/theme.ts; MingRoom has a `narrow` matchMedia hook (<= 640px), `useNow(20_000)`, and renders the stage column and the aside (agenda first, then ResourceBoard, CallWhiteboard, OrbitPanels); the floating deck and BrandFrame sit absolutely inside the video canvas on wide viewports only.
- Earlier QA attempts in this repo used a fixture page of the real MingRoom; none of its files remain, so the harness is built fresh.
- Doc tests: look for tests under lib/ that read docs/ming (word counts, banned content, tool counts); `lib/tavus-drift.test.ts` pins the tool names.

</code_context>

<specifics>
## Specific Ideas

- Pass/fail table in 28-01-SUMMARY.md: rows are states, columns are the four viewports, each cell PASS, FIXED (with a one-line description) or OPEN (with the reason).
- Keep the human QA script short and ordered so Ove can run it in one real call once allocation returns.

</specifics>

<deferred>
## Deferred Ideas

- Real-device iOS and Android checks, live Tavus video and audio, live email and SMS delivery (human-deferred).
- Publishing the docs to the web and the Tavus recrawl (separate authorised steps).
- A permanent Playwright suite (adds a dependency; the harness stays a documented, rerunnable script).

</deferred>
