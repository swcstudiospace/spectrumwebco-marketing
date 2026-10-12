# Build plan and checklist

## What the Build Plan contains

The Build Plan is the written shape of the call: an architecture diagram of named nodes joined by labelled edges, the design patterns those nodes follow, two alternative shapes with the confirmed one marked (`Your pick:` beside a stored shape choice of `a` or `b` for that same plan, else neither alternative is marked), the open questions that would change the draft, the visitor confirmations stored through `swc_confirm_draft`, and the discovery checklist outcome in its plain words (`Your draft card has notes on N of 8 discovery topics`, closing with the next question while one remains). It names no other stack, no other shape and no client.

## Where each part comes from

Every part comes from the scene model. `buildPlanScene` in `lib/ming-build-plan-scene.ts` derives the scene only from the plan catalogue (`BUILD_PLANS`), the plan flows (`PLAN_FLOWS`) and the draft card for that meeting. Nodes are the flow steps; edges chain them in order; patterns are the shape labels plus the boundaries line; the chosen marker follows a stored shape choice of `a` or `b` for that same plan, else neither alternative is marked. The checklist outcome comes from `checklistProgress` in `lib/discovery-checklist.ts`, reading the stored beats in the document 28 order, and the PDF closes with its plain words (`sceneChecklistLine` in `lib/build-plan-pdf.tsx`): "Your draft card has notes on N of 8 discovery topics. Still to cover with Ove: <the next question>" while one remains; all eight answered reads "Your draft card has notes on all 8 discovery topics.", and none answered reads "Your draft card has no discovery notes yet. To start with: <the first question>." A null scene falls back to the text layout; a blocked line sends no bytes at all.

## The draft line

Every page carries the line "This build plan is a draft, not a commitment. Ove confirms the plan in writing." The plan is notes for Ove, who follows up in writing. It is never a quote, an offer or agreed scope.

## How the visitor receives it

After the call the attendee send is automatic: the Build Plan PDF goes out by email when an address, a catalogue plan id and a transcript or a stored beat exist, claimed once-only so a duplicate webhook and a sweep retry collapse to one email. The "What you confirmed" section fills from the stored confirmation, and the live card shows the same line as its "You confirmed" row — but only when the stored draft's plan id matches the plan being rendered; a PDF for another plan shows neither the chosen marker nor the confirmations. The attendee email blind-copies Ove (`mailBuildPlanPdf` in `lib/mailers.tsx` passes `bcc` through `sendEmail` in `lib/email.ts`); no other email carries the copy. Where `plan` SMS consent is stored, the same send attempts the PDF link text (`/plan.pdf` on the `/meeting/<cardToken>` page) without changing the email result. On the call, the visitor can ask for the same PDF through `swc_send_resource` with kind `plan-pdf`. The token-addressed PDF route serves the same scene document with noindex and no-store, and answers 404 with no bytes when the token is malformed, unknown, plan-less or blocked.

## The empty case-study rule

The case-study catalogue ships empty. The Build Plan never names a client, and a practice transcript is never retold as client work. Ove adds a row only after that client has agreed in writing to it being shown, and only then may Ming speak the client, title, outcome and shape from that row.

This is a draft, not agreed scope. Ove confirms the plan in writing.
