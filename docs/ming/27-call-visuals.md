# Call visuals around Ming

## What the visitor sees

The intro call is the embedded room on the draft-notes page. Ming stays in the centre of the video. Three things sit around her, and none of them is a second product:

- A small frame on the video shows the Spectrum Web Co mark, the company name and the line "Software Engineering Collective". It is not a background behind Ming. Phoenix-4.5 faces cannot use a green screen, and the face background is fixed when the face is trained.
- A deck shows one slide at a time. The visitor can move to the previous or next slide. On a wide screen the deck floats at the top right of the video, clear of the call bar and of Ming's picture-in-picture. On a narrow screen it sits under the chapter, so it never covers the video or the call bar.
- A resource board beside the video fills with the same material: the brand, the question to ask next, the plan, the two shapes, the open questions, the chapter on stage, and any beat already stored on the draft card. The visitor can open a row and ask Ming to look at that label.

## Where every line comes from

The deck and the board are built from three sources only.

- The plan catalogue in the site code: the five plan ids, their spoken drafts, first slices, two shapes and open questions.
- The discovery prompts: the Ship a Product questions that do not steer the screen toward a date, a count or a price.
- Beats already stored on the draft card for this meeting: goal, constraints, draft stack, first slice, open question. A beat that carries a price, a date, effort or a team size is left off the screen.

Nothing else is written onto a slide. The visitor's transcript is not copied onto the deck.

## How the deck moves during the call

With no plan and no beats, the deck is the brand and the first discovery question. A stored goal adds a "What we heard" slide and moves the question on. A plan id adds the draft stack, drawn as the named parts of that plan (Next.js, Vercel, Convex, Supabase, Tavus, Resend, or the Vercel AI Gateway), then the two shapes, then the board. Choosing shape A or B marks that shape. Opening a chapter adds that chapter's title to the board.

When `AI_GATEWAY_API_KEY` is set, the Vercel AI SDK asks a model only to reorder those slides and to pick which discovery question leads. The model is not allowed to write a sentence. If the key is unset, the model fails, or the reply is late, the catalogue order stays. A reply that would put a banned line on screen is thrown away.

## Case studies

A case-study slide renders only for a row in the consented catalogue whose plan ids include the plan on stage. The catalogue ships empty. Ming does not invent a client, and she does not present a practice transcript or a mock meeting as a client. Ove adds a row only after that client has agreed in writing to it being shown on a call. A row that is not consented, or that carries a banned line, does not render.

## What this is not

The board is not a shared drawing canvas. There is no pen, no snapshot, and no whiteboard send. Sketching stays on Ming's own video, through Magic Canvas. A freehand line cannot be checked before it is shown, so it is not how notes are kept. Anything worth keeping still goes through a beat or a screen note.

Sending is unchanged. When the visitor asks, `swc_send_resource` emails a chapter deck, the overview, the draft card link, or the build-plan PDF, or texts the card link or the overview link. A text needs a stored opt-in, stays inside quiet hours, and stops after STOP. The deck on the page does not send anything by itself.

The build-plan PDF after the call is still the draft card plus the plan catalogue, with the line that Ove confirms the plan in writing. The deck is not that PDF.
