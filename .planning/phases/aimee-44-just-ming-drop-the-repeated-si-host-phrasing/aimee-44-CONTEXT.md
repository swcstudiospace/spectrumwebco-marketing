# Phase 44: Just Ming: Drop the Repeated SI Host Phrasing - Context

**Gathered:** 2026-10-14
**Status:** Ready for planning
**Mode:** Auto-generated (discuss skipped via workflow.skip_discuss), curated by the orchestrator from the owner's request, a full-repo phrase inventory, three read-only review passes (coverage, disclosure integrity, test and gate impact) and the owner's answers on 2026-10-14. Tags: [owner] decided by the owner, [live] observed on 2026-10-14, [orchestrator] made at the orchestrator's discretion from that evidence.

<domain>
## Phase Boundary

Owner request, verbatim: "Can you remove some of the phrasing our saying Ming is an SI Host? It's already in the disclaimers, it doesn't really need to be stated further than that if i am being honest, it's just Ming"

Close WORD-01, WORD-02 and WORD-03: wherever the site, an email, the calendar invite, Ming's per-call greeting and context, the PAL prompt or the knowledge base restates that Ming is an "SI host", she is just "Ming". The disclaimers stay exactly as they are (D-02).

In scope: the files in the D-04 inventory, this phase's planning records, and then (WORD-03, operator) re-provisioning both PALs and recrawling the knowledge base so the prompt and documents reach live calls.

Out of scope: any change to a disclaimer, the SI-versus-AI brand rule (the site still says SI, never AI), the room layout, Ming's behaviour, tools or guardrail set, prices, the product pages that describe SI products, and any dependency.
</domain>

<decisions>
## Implementation Decisions

### What the owner asked for

- **D-01 [owner]:** Remove the restatements, keep the disclaimers. "Some of the phrasing" means selective: the nature of Ming is stated once, in the disclaimers, and everywhere else she is "Ming".

### The disclaimers (keep word for word)

- **D-02 [owner, orchestrator]:** These stay unchanged, and no task may edit them:
  - **Tavus platform disclosure:** `disclosure_type: "always"`, `verbal_disclosure` and `visual_disclosure` in `scripts/tavus-pal.mjs` (about lines 341-343). [live] Tavus documents that `always` speaks `verbal_disclosure` before the greeting and shows `visual_disclosure` on screen on every call (docs.tavus.io EU AI Act guide), so the call itself discloses whatever the greeting says. Both PAL profiles carry the same authored disclosure fields.
  - **The room's pre-join notice:** `components/draft/MingRoom.tsx` about line 1777 ("Ming is an SI (Super Intelligence) host, not a person. The call is transcribed ...").
  - **The booking consent line:** `lib/content.ts` about line 1151 ("I understand the call is hosted by an SI video agent (powered by Tavus) and transcribed ..."). [live] `app/api/meetings/route.ts` (lines 40-43) refuses to book without consent and is the only caller of `mailMeeting`, so every recipient of the invitation and confirmation emails has already accepted it.
  - **The terms and privacy pages:** all of `lib/legal.ts`.
  - **The room name tag** "Ming · SI Solutions Architect": `components/draft/MingRoom.tsx` about lines 1482, 1487 and 1616 and `components/draft/CallVisuals.tsx` about line 93. [owner] Keep: it is her title, not a host claim. `lib/call-visuals.test.ts:28` pins it and is untouched.
  - **Her answer when asked whether she is a person:** the PAL hard rule (`scripts/tavus-pal.mjs` about line 221), the guardrail `honest_ai_disclosure` (about line 498), the STT hotwords line (about line 295, an invisible transcription vocabulary hint), and the knowledge-base answers `docs/ming/00-ming-brief.md` lines 9 and 64, `docs/ming/05-engagement-model-and-boundaries.md` line 48, `docs/ming/08-speech-and-edge-cases.md` line 13 and `docs/ming/18-how-to-probe-by-customer-type.md` line 152.
  - **Machine-readable and guide disclosure:** `app/llms.txt/route.ts` line 51 ("hosted by an SI video agent (powered by Tavus)") and `content/guides/ai-hosted-intro-call.md` line 19 (the guide's own disclosure paragraph).
- **D-03 [orchestrator]:** Also left alone, because they are a title or a product description rather than a restatement that she is a host: the H1 of `docs/ming/00-ming-brief.md` (her title, same as the name tag); `components/account/MemberStudio.tsx` (a product blurb at line 19 and the "SI Agent: Tavus PAL (Ming Chen)" topology badge at line 417); `docs/ming/01-what-we-build.md` line 27, `docs/ming/03-reference-architectures.md` and `docs/ming/27-call-visuals.md` line 7 (stack explanations and the name-tag documentation); the plan-flow step label "3. SI video meeting" in `lib/ming-plan-flows.ts`; `app/api/meetings/notify/route.ts` line 76 (an owner-only email). Also kept and flagged under D-14: the `booking.seo.description` meta description in `lib/content.ts`, the guide's frontmatter `title`, `description` and `seo_title` (they feed listings, Open Graph and search results), and the trailing honest-answer sentence of the identity paragraph in `scripts/tavus-pal.mjs`.

### The change inventory (exact text; an executor finds each anchor by its quoted before-text, line numbers can drift)

- **D-04 [orchestrator]:** Five groups with disjoint files, so five workers can run in parallel.

**Group A, site and UI copy** (`lib/content.ts`, `components/booking/BookingFlow.tsx`, `app/book/page.tsx`, `lib/rigs/meta.ts`, `lib/rigs/states/booth.ts`, `lib/ming-plan-flows.ts`):

| File, about line | Before | After |
|---|---|---|
| `components/booking/BookingFlow.tsx` 320 | `Hosted by {AGENT}, our SI (Super Intelligence) host. She joins the embedded video room on her own.` | `Hosted by {AGENT}. She joins the embedded video room on her own.` |
| `app/book/page.tsx` 14 | label text `SI host · Embedded video room` (key `host`) | `Ming · Embedded video room`, using the `AGENT` constant from `@/convex/lib/site`; keep the key `host` |
| `lib/rigs/meta.ts` 25 | booth spec chip `"1 SI host"` | `AGENT` (the chip reads Ming) |
| `lib/rigs/states/booth.ts` 40 | `st("Your SI host", ...)` | the title argument becomes the template literal `Meet ${AGENT}` (the state title reads "Meet Ming"); keep the rest of the `st(...)` call unchanged |
| `lib/ming-plan-flows.ts` 12 | desc `The SI host meets the visitor in an embedded video room on this site` | `${AGENT} meets the visitor in an embedded video room on this site`; keep the step `3. SI video meeting` and role `Tavus` |
| `lib/content.ts` 200 (pricing FAQ) | `Nothing on the website, and nothing said by the SI host on an intro call, is a quote or an offer` | `Nothing on the website, and nothing said on an intro call, is a quote or an offer` |
| `lib/content.ts` 220 (intro-call FAQ) | `${AGENT}, an SI Solutions Architect host powered by Tavus, joins on time,` and `and the SI host never quotes prices or makes commitments` | `${AGENT} joins on time,` and `and ${AGENT} never quotes prices or makes commitments` |
| `lib/content.ts` 1099 (home booking body) | `${AGENT}, our SI Solutions Architect host, takes the call, and Ove follows up personally.` | `${AGENT} takes the call, and Ove follows up personally.` |
| `lib/content.ts` 1117 (`booking.intro`) | `hosted by ${AGENT}, our SI Solutions Architect. Tell her` | `hosted by ${AGENT}. Tell her` |
| `lib/content.ts` 1120 (`booking.host.title`) | `An SI Solutions Architect host. A human follow-up.` | `${AGENT} on the call. A human follow-up.` (template literal) |
| `lib/content.ts` 1121 (`booking.host.body`) | `${AGENT}, our SI Solutions Architect powered by Tavus, joins the embedded video room on time,` | `${AGENT} joins the embedded video room on time,` |
| `lib/content.ts` 1139 (booking steps) | `${AGENT}, our SI host, joins about a minute before your time` | `${AGENT} joins about a minute before your time` |

`lib/content.ts` line 1151 (`consent`) is a disclaimer and does not change. One worker owns `lib/content.ts`.

**Group B, mail and calendar** (`emails/MeetingConfirmed.tsx`, `emails/MeetingInvite.tsx`, `emails/MeetingNotification.tsx`, `app/api/meetings/route.ts`, `scripts/render-emails.tsx`):

| File, about line | Before | After |
|---|---|---|
| `emails/MeetingConfirmed.tsx` 54 | `{ label: "Host", value: \`${AGENT}, our SI host\` }` | `{ label: "Host", value: AGENT }` |
| `emails/MeetingConfirmed.tsx` 60 | `Your intro call is hosted by {AGENT}, our SI video host (powered by Tavus), in the embedded video room on this site.` | `Your intro call is hosted by {AGENT} in the embedded video room on this site.` (the rest of the paragraph is unchanged) |
| `emails/MeetingInvite.tsx` 32 | `a 30-minute call for you with {AGENT}, our SI host, in the interactive video room on this site.` | `a 30-minute call for you with {AGENT} in the interactive video room on this site.` |
| `emails/MeetingInvite.tsx` 39 | Host row value `${AGENT}, our SI host` | `AGENT` |
| `emails/MeetingNotification.tsx` 58 | `{AGENT}, our SI host, joins the video room on her own and runs the call.` | `{AGENT} joins the video room on her own and runs the call.` |
| `app/api/meetings/route.ts` 128 | `Hosted by ${AGENT}, our SI video host, in the embedded video room on this site.` | `Hosted by ${AGENT} in the embedded video room on this site.` |
| `scripts/render-emails.tsx` 83 | fixture `Hi Jordan, thanks for joining. I'm Ming, the SI host for Spectrum Web Co. What are you hoping to build?` | `Hi Jordan, thanks for joining. I'm Ming. What are you hoping to build?` |

**Group C, editorial** (`content/guides/ai-hosted-intro-call.md`, `content/blog/introducing-spectrum-web-co.md`, `README.md`):

| File, about line | Before | After |
|---|---|---|
| guide line 13 | `Our intro calls are hosted by Ming Chen, our SI video agent, in the interactive video room on this site.` | `Our intro calls are hosted by Ming Chen in the interactive video room on this site.` |
| blog line 28 (FAQ answer) | `Intro calls are hosted by Ming, an SI video host powered by Tavus, and Ove Govender reads every transcript` | `Intro calls are hosted by Ming, and Ove Govender reads every transcript` |
| blog line 176 | `Ming, our SI video host powered by Tavus, joins on time,` | `Ming joins on time,` |
| `README.md` 134 | `with Ming as the Tavus SI host.` | `with Ming as the Tavus PAL.` |

The guide's file name and slug (`ai-hosted-intro-call`) stay. Guide line 19 stays (D-02).

**Group D, what Ming says** (`convex/lib/tavus.ts`, `convex/meetings.test.ts`, `scripts/tavus-pal.mjs`):

| File, about line | Before | After |
|---|---|---|
| `convex/lib/tavus.ts` 105 (`greeting`) | `Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}, the SI Solutions Architect at ${BRAND}. I started at ${BRAND} two years ago ...` | `Hi ${firstName(visit.name)}, great to meet you. I'm ${AGENT}. I started at ${BRAND} two years ago ...` (the rest of the greeting is unchanged) |
| `convex/lib/tavus.ts` 87 (`callContext`, role section) | `You are the SI Solutions Architect for this call. Work the ordered question checklist ...` | `You are the Solutions Architect for this call. Introduce yourself as just ${AGENT}: the opening disclosure has already said what you are, so say it again only if asked. Work the ordered question checklist ...` |
| `convex/meetings.test.ts` 205 and 211 | `expect(body.conversational_context).toContain("You are the SI Solutions Architect for this call.");` and `expect(body.custom_greeting).toContain("SI Solutions Architect");` | both lines deleted, nothing re-pinned (D-06) |
| `scripts/tavus-pal.mjs` 172 (identity paragraph, shared by both profiles) | `the SI Solutions Architect (Super Intelligence) who hosts intro calls for ${BRAND}` and `in the embedded SI video room on this site.` | `the Solutions Architect who hosts intro calls for ${BRAND}` and `in the embedded video room on this site.` The trailing sentence `If asked whether you are a person, say you are ${AGENT}, the SI Solutions Architect, a Super Intelligence host built on Tavus, not a person, and that ${founderFirst} follows up.` stays exactly as it is (D-14), and nothing is added to the PAL prompt: the "introduce yourself as just Ming" instruction lives in the per-call context in `convex/lib/tavus.ts` |

The voice room greeting at `convex/lib/tavus.ts` about line 205 already says only "this is Ming" and stays. `callContext` is shared by both channels, so the new role line applies to the voice room as well.

**Group E, knowledge base** (`docs/ming/00-ming-brief.md`, `06-faq-and-objections.md`, `13-mock-meeting-video-intake.md` to `17-mock-meeting-member-dashboard.md`, `26-meeting-invites.md`, `README.md`):

| File, about line | Before | After |
|---|---|---|
| `docs/ming/00-ming-brief.md` 5 | `is the SI Solutions Architect (Super Intelligence) who hosts intro calls for Spectrum Web Co` and the sentence `Ming is an SI video host built on Tavus.` | `is the Solutions Architect who hosts intro calls for Spectrum Web Co`; the sentence `Ming is an SI video host built on Tavus.` is deleted (the next sentence, "She meets the visitor in an embedded Tavus room ...", stays) |
| `docs/ming/06-faq-and-objections.md` 45 | `Ming, an SI video host powered by Tavus, joins on time,` | `Ming joins on time,` |
| `docs/ming/06-faq-and-objections.md` 77 | `On the call itself: Ming is an SI host, the call is transcribed so Ove can follow up,` | `On the call itself, the conversation is transcribed so Ove can follow up,` (orchestrator copy polish at review so the deletion does not double "call", under the grammar rule below) |
| `docs/ming/13` to `17` line 13 (five mock-meeting greetings) | `Ming: Hi, I'm Ming, an SI host built on Tavus. I'm here on behalf of Ove Govender at Spectrum Web Co.` | `Ming: Hi, I'm Ming. I'm here on behalf of Ove Govender at Spectrum Web Co.` (everything after is unchanged) |
| `docs/ming/26-meeting-invites.md` 17 | `whose description names the topic, the SI video host, the embedded video room on this site` | `whose description names the topic, Ming, the embedded video room on this site` |
| `docs/ming/README.md` 5 | `Ming, Spectrum Web Co's SI Solutions Architect (Super Intelligence) host on Tavus, cites during intro calls` | `Ming, Spectrum Web Co's Solutions Architect on Tavus, cites during intro calls` |

### Tests, budget and drift

- **D-05 [orchestrator]:** Voice follow-up: no change beyond the shared `callContext` line.
- **D-06 [orchestrator]:** Tests: the only existing assertions that fail are `convex/meetings.test.ts` lines 205 and 211, and they pin wording, so they are deleted and not re-pinned. No new permanent test: any test of this copy or prompt wording would be a source-text pin. The evidence is the residual-phrase guard, a scan of the production build and the dry-run budgets (Verification below). The email, KB, plan-flow, content and rig tests do not pin the changed text [live: scout review, confirmed by baseline run 82 files and 1,323 tests green on main `d55b86e`].
- **D-07 [orchestrator]:** Prompt budget: `scripts/tavus-pal.mjs` prompts must stay strictly under 5,000 tokens, where tokens are `Math.round(characters / 4)` (`lib/preflight.ts`, the gate in `lib/tavus-pal-script.test.ts` and `npm run preflight`). Baseline meet 19,959 characters (4,990 tokens) and voice 19,927 (4,982). The edit only removes the SI descriptors (about 26 characters), so both land near 19,933 and 19,901 characters.
- **D-08 [orchestrator]:** Editing `scripts/tavus-pal.mjs` has two expected effects: `node scripts/tavus-pal.mjs --check` reports drift against the live PALs until WORD-03 runs, and phase 38's VERIFICATION goes stale (it covers that file) until it is re-verified after WORD-03. Neither is a defect.

### Owner decisions and operator step

- **D-09 [owner]:** 2026-10-14, "Yes, same scope as phase 38": after the change is merged and deployed, re-provision the meet and voice PALs in place and recrawl the `swc-ming` documents. No Tavus conversation, preview, email, text or deploy. Same secret handling as phase 38 (Sydney Convex `loyal-scorpion-703` with `--deployment`, `env -u CONVEX_DEPLOY_KEY`, secrets only in the child environment, names and ids only in records; `TAVUS_CONNECTORS` carries the Linear connector `cb-957c05c70ed8` with `save_issue` for both profiles, because the script never removes a live `layers.mcp`). The recrawl reads the documents from the production `/ming/kb`, so the deploy comes first.
- **D-10 [owner]:** 2026-10-14, "Yes, both PRs": the code PR and the follow-up docs PR each ship through the ship CLI with `--ignore-gsd` (phases 39 to 42 are still open); Greptile must still reach 5/5 with no open comments before each merge.
- **D-11 [owner]:** 2026-10-14, "Keep the name tag".
- **D-12 [orchestrator]:** The phase 40 live check "she discloses that she is an SI host and that the call is transcribed" stays true, but where to hear it moves: the Tavus spoken disclosure plays before the greeting and says she is an SI host and not a person, then the greeting says only "I'm Ming" and gives the transcription heads-up. CALL-02, ROADMAP phase 40 criterion 1 and phase 40 D-06 get a one-line clarification so the live grader listens in the right place.
- **D-13 [live]:** The ultrathink planning pass for this request returned late, after this CONTEXT, the plans and the first plan check existed (the host had produced nothing for over half an hour). Its tracking rows exist (graph `ut-mv7u4my8-fb5f9b44`, Linear `SPE-12394` to `SPE-12401` and their sub-issues, one Notion Task) and its three non-blocking defaults are applied in D-14. It also advised against creating a milestone phase for a change this small; this run keeps phase 44 because every owner-requested change in v2.2 (phases 37.1 and 43) is tracked as a phase and the operator step needs a record, and says so in the final report.
- **D-14 [orchestrator]:** Planning-pass defaults, applied after resolving what the repository answers: (q1) remove every redundant restatement outside the disclaimers. (q2) Share previews and metadata, which reach people with no disclaimer in view, are kept and flagged: the `booking.seo.description` meta description in `lib/content.ts`, the guide's frontmatter `title`, `description` and `seo_title`, and `app/llms.txt/route.ts`. Emails and the calendar description are changed, because [live] `app/api/meetings/route.ts` rejects a booking without the consent line and is the only sender of both visitor emails and the calendar file, so every recipient already accepted "hosted by an SI video agent (powered by Tavus)" before receiving them, and the pre-join notice follows; the owner-notification email goes to the owner. (q3) Greeting and self-introduction lines say just "Ming"; instructions that govern how she answers "what are you" are left untouched and flagged: the trailing sentence of the identity paragraph, the hard rule, the guardrail and the knowledge-base "if asked" answers. Each kept or flagged item is listed in the final report with its location so any of them can be changed on request.

### Claude's Discretion

- Grammar and punctuation adjustments needed so each edited sentence reads naturally after the removal, as long as no disclaimer is touched and no new "SI host" style phrase is introduced.
</decisions>

<code_context>
## Existing Code Insights

- `AGENT` is `"Ming"` in `convex/lib/site.ts`; app and component files import it as `@/convex/lib/site`, emails and `lib/content.ts` import it relatively (`../convex/lib/site`).
- The recap, resource and attendee emails do not describe her as a host and are not in the inventory.
- Guide and blog frontmatter is string-coerced with no length validation; the slug comes from the file name (`lib/guides.ts`, `lib/blog.ts`). The title feeds the page, Open Graph image and `llms.txt`.
- Rig strings (`spec`, state titles, stage labels) are plain strings; `app/book/page.tsx` must keep the label key `host` because `lib/rigs/states/booth.ts` refers to it.
- The recrawl is part of `node scripts/tavus-pal.mjs` (no documents-only flag); `--skip-documents` skips it.
</code_context>

<verification>
## Verification

- **Residual-phrase guard:** `git grep -n -i -E "SI host|SI video host|SI Solutions Architect host|SI-hosted|SI Solutions Architect powered|SI \(Super Intelligence\) host" -- . ':!.planning'` returns hits only in the kept files: `lib/legal.ts`, `components/draft/MingRoom.tsx` (pre-join notice), `scripts/tavus-pal.mjs` (hotwords and the two disclosure fields), `docs/ming/05-engagement-model-and-boundaries.md` and `docs/ming/18-how-to-probe-by-customer-type.md` (the "if asked" answers), `content/guides/ai-hosted-intro-call.md` (frontmatter and line 19), `lib/content.ts` (the flagged `booking.seo.description` only) and `docs/ming/00-ming-brief.md` lines 9 and 64 only if they match.
- **Disclaimers byte-identical:** a diff of the D-02 lines shows no change.
- **Gates:** `npm test`, `npm run lint`, `npm run build` and `npm run preflight` pass; both dry-run prompts under 5,000 tokens.
- **Built output:** a throwaway scan of the production build for the restated phrases finds none outside the legal pages.
- **Real surface:** the rendered `/book` page shows the new hint and label next to the unchanged consent line; the three email templates render.
- **WORD-03:** after the authorised run, both `--check` commands exit 0, every `swc-ming` document is ready, and an independent read of the live PAL shows the new identity paragraph with the disclosure fields unchanged.
</verification>

<deferred>
## Deferred Ideas

- Dropping the title from the room's name tags (the owner chose to keep it; say so if that changes).
- The "SI Agent: Tavus PAL (Ming Chen)" badge in the member studio and the stack explanations in the knowledge base (D-03).
</deferred>
