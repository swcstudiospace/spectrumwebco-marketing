# Call visuals around Ming

## What the visitor sees

The intro call is the embedded room on the draft-notes page. Ming stays in the centre of the video. Three frosted-glass surfaces share the video with her, and none of them is a second product:

- An identity plate in the top corner shows the Spectrum Web Co mark and the name line "Ming · SI Solutions Architect". It is not a background behind Ming. The full wordmark and the "Software Engineering Collective" line live in the About panel, not on the video. Phoenix-4.5 faces cannot use a green screen, and the face background is fixed when the face is trained.
- A deck shows one slide at a time. Previous and Next stay visible on every slide (disabled at the first and last) while only the slide text scrolls; Ask this sits with them on the questions slide. On a wide viewport (about 1100px and up) the joined room widens beyond the usual page width so the stage fits both columns: the deck sits in the right column, across the clear middle 40% of the stage where Ming's face is from the agenda, chapters, transcript, notes and About panels in the left column (columns or the tab row with a sheet is decided from the measured stage width in `lib/stage-float.ts`, never the viewport). When the measured stage is too narrow the deck opens from the tab row in a sheet over the lower video instead. On a phone screen (640px and under) the joined stage sticks under the site header with the call bar in the bottom strip and the tab row opening one sheet at a time, while the draft notes scroll beneath; on joining, the room scrolls into view once (no animation under reduced motion).
- A resource board in the right column fills with the same material: the brand, the question to ask next, the plan, the two shapes, the open questions, the chapter on stage, and any beat already stored on the draft card. On a narrow stage it opens from the tab row in the Board sheet. The visitor can open a row and ask Ming to look at that label.

The global decorative HUD bar is hidden on the meeting pages so it cannot cover the call controls, and the meeting page content starts below the fixed site header.

## Where every line comes from

The room and the PDF read one scene model. `buildPlanScene` in `lib/ming-build-plan-scene.ts` derives the scene only from the plan catalogue (`BUILD_PLANS`), the plan flows (`PLAN_FLOWS`) and the draft card: architecture nodes and edges, design patterns, two alternatives with the chosen marker (rendered as the `Your pick:` marker in the PDF; a stored shape choice of `a` or `b` marks exactly one, otherwise neither), open questions, visitor confirmations, and the stored beats verbatim. Every emitted string is BANNED-checked before return; any trip yields no scene rather than a screen string. The visitor's transcript is not copied onto the deck.

## How the deck moves during the call

With no plan and no beats, the deck is the brand and the first discovery question. A stored goal adds a "What we heard" slide and moves the question on. A plan id adds the draft stack, drawn as the named parts of that plan (Next.js, Vercel, Convex, Supabase, Tavus, Resend, or the Vercel AI Gateway), then the two shapes, then the board. Choosing shape A or B marks that shape. Opening a chapter adds that chapter's title to the board.

The model runs when `AI_GATEWAY_API_KEY` is set or on a Vercel runtime (`process.env.VERCEL === "1"`, where OIDC authenticates the gateway with no key needed in production; `isGatewayAvailable` in `lib/call-scene-ai.ts`). `GENUI_MODEL` overrides the model (default `openai/gpt-4.1-mini`). The genui route calls the model only when `draft:publicCard` returns a card (a real meeting): at most one model call per scene (token, plan and chapter) every 5 seconds (`GENUI_MIN_INTERVAL_MS`), with a 30-second per-scene replay cache of the last safe scene bounded to 2000 scenes (`GENUI_SCENE_TTL_MS`, `GENUI_SCENE_CACHE_MAX`), replayed only when the card inputs (plan, shape, beats, chapter) still match — a changed shape or beat inside the window gets the fresh deterministic scene with no model call. Any failure, throttled request or unknown token returns the deterministic catalogue scene with no model call. The model is not allowed to write a sentence. The model may also name allowlisted scene elements for the whiteboard and deck focus (`applyFocus` in `lib/call-scene-ai.ts`, checked against the per-request allowlists with unknowns dropped and the pick carried as `source: "model"`). When the gateway is unavailable, the model fails, or the reply is late, the catalogue order stays. A reply that would put a banned line on screen is thrown away.

## Case studies

A case-study slide renders only for a row in the consented catalogue whose plan ids include the plan on stage. The catalogue ships empty. Ming does not invent a client, and she does not present a practice transcript or a mock meeting as a client. Ove adds a row only after that client has agreed in writing to it being shown on a call. A row that is not consented, or that carries a banned line, does not render.

## The interactive whiteboard

The board is a shared drawing surface: `CallWhiteboard` in `components/draft/CallWhiteboard.tsx` renders the scene-model nodes as buttons the visitor can tap to hear each role, pin a node to the front, and ask Ming about a label through the existing ask channel (`whiteboardAskText`, `Can we look at <label>?`). It renders in the right column on a wide stage and in the Board sheet from the tab row on a narrow stage, rendering nothing when the scene is null. Lines that trip BANNED never reach the board.

## The call agenda

The room shows a call agenda: `CallAgenda` in `components/draft/CallAgenda.tsx` over the pure `buildCallAgenda` in `lib/call-agenda.ts`, which reads `checklistProgress` and `DISCOVERY_MINUTES`. It shows N of 8 topics noted with a progress bar, the phase (Discovery, Wrap-up and playback, Call time over), the next question while one is unanswered, and the minutes left when the scheduled end is known. The count line uses polite live-region semantics, and the agenda hides entirely when there is no draft and no scheduled end. On a phone while joined, the same agenda opens from the tab row in the Agenda sheet.

Sending is unchanged. When the visitor asks, `swc_send_resource` emails a chapter deck, the overview, the draft card link, or the build-plan PDF, or texts the build-plan PDF link (`sms-plan`, only with this booking's opt-in plus confirmed `plan` consent after a YES reply). A text needs a number confirmed by replying YES, stays inside quiet hours, and never goes after STOP. The deck in the room does not send anything by itself.

The build-plan PDF after the call is the scene (diagram, patterns, the confirmed alternative, open questions, confirmations, checklist outcome) with the draft-card rows, generated by the same renderer the in-call `plan-pdf` kind uses and carrying the draft line on every page. The deck is not that PDF.
