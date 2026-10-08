# Ming Chen face background and PAL cutover — final report (2026-10-08)

Branch `aimee-meeting-tools`. Inputs: `background-findings.md`, `recommendation.md`, `mcp-tools.md`, `discovery-notes.md`, `mutation-plan.md`, `audit-log.md` (this directory). Every Tavus claim cites a docs.tavus.io page; nothing was read from or written to the Tavus account in this session (see (e) and (g)).

## (a) Direct answer

- **Can the background of the existing Ming Chen face be changed?** No. `PATCH /v2/faces/{face_id}` accepts only `face_name` and `default_voice_id`; there is no background, framing or re-train endpoint (https://docs.tavus.io/api-reference/faces/update-face). The only live-call control, `properties.apply_greenscreen`, "resolves to `false` when used with Phoenix-4.5 face" (https://docs.tavus.io/api-reference/conversations/create-conversation), and even where it works it only yields a green backdrop for a WebGL player on a page you own — which Google Meet is not.
- **Do you need to recreate the face?** Yes, if you want non-square framing in Meet. The face renders whatever framing the training photo has; a square photo gives a square-framed tile.
- **Where is the fix?** In the source photo, not in Tavus: extend the square photo to 16:9 (outpaint the backdrop, or composite the chest-up cutout onto a wide, evenly lit background), keep the subject centred with head and both shoulders fully in frame and at least 512 px tall (https://docs.tavus.io/sections/faces/phoenix-45-image-requirements), then `POST /v2/faces` from that image and use the new face id as `MING_FACE_ID`. The current face and the old PAL stay usable until the replacement is verified.

## (b) Findings Q1–Q6

| Q# | Question | Answer | Citation | Confidence |
| --- | --- | --- | --- | --- |
| Q1 | Can a face's background be changed after creation? | No. Update Face is a JSON Merge Patch that takes `face_name` and/or `default_voice_id` only; the faces API has no background endpoint. Background is fixed at creation. | https://docs.tavus.io/api-reference/faces/update-face | cited + schema-inferred |
| Q2 | Which background controls exist, and do any reach a PAL in Meet? | Three layers: face-level `properties.background_green_screen` (creation-time, green only); conversation-level `properties.apply_greenscreen` (green only, "Background customization not compatible with Phoenix-4.5 faces ... resolves to `false`"); video-generation `background_url` / `background_source_url` / `transparent_background` (POST /v2/videos only). The PAL has no visual background field. None gives a custom background in Meet. | https://docs.tavus.io/api-reference/faces/create-face ; https://docs.tavus.io/api-reference/conversations/create-conversation ; https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations ; https://docs.tavus.io/api-reference/video-request/create-video ; https://docs.tavus.io/api-reference/pals/create-pal ; https://docs.tavus.io/sections/conversational-video-interface/faq#how-do-you-change-or-customize-the-background-in-cvi | cited + schema-inferred |
| Q3 | Is a square training image allowed, and how is it rendered? | No aspect ratio is mandated or forbidden; the only dimensional rule is min 512×512, so a square source is accepted ("chest-up portrait ... subject roughly centered with a little headroom, both shoulders in frame", "Head fully in frame"). How a square source maps onto the output canvas is not documented; the square-framed render you observed is the only evidence. | https://docs.tavus.io/sections/faces/phoenix-45-image-requirements ; https://docs.tavus.io/sections/faces/which-training-path#hard-capture-constraints ; https://docs.tavus.io/sections/faces/face-faqs#what-error-messages-might-i-receive-when-attempting-an-image-to-face-training | cited for requirements; docs silent on rendering |
| Q4 | Is the face stream's output resolution / fit / padding documented or controllable? | No. The hooks page's "Video Resolution: 1920x1080" is the `useLocalScreenshare` capture setting, not the face output. Fit controls that exist (`objectFit` CSS, embed `aspect`) are client-side on your own page and do not reach Meet. | https://docs.tavus.io/sections/conversational-video-interface/component-library/hooks ; https://docs.tavus.io/sections/conversational-video-interface/skills/presentation#displaying-the-presentation-video-track-in-your-app ; https://docs.tavus.io/sections/deployments/embed#expanded-overlay | docs silent (1920x1080 misattribution corrected) |
| Q5 | Can the green-screen sample app / WebGL keying fix it? | Only on a page you own: it chroma-keys the Daily `conversation_url` video track and needs `apply_greenscreen`, which is off for Phoenix-4.5. [INFERENCE] In Meet the PAL is an ordinary participant whose tile Meet renders; there is no hook to key or reframe it. The meetings page documents identity, allowlist, `meeting_url` and scheduling only. | https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations#customize-background-in-conversation-setup ; https://docs.tavus.io/sections/conversational-video-interface/pal/meetings | cited for sample app; inference for Meet |
| Q6 | May the square photo be extended to 16:9 before upload, and will the AI Image Fixer do it? | Extending is neither forbidden nor restricted: the docs state no aspect-ratio rule and no prohibition on padding, compositing or outpainting; the only rules are the framing/quality list and the rights wording (unchanged when you edit your own image). The fixer "adjusts the uploaded image to fit" requirements that contain no aspect ratio, so it is not promised to widen anything; the edited image must still pass the checker (head fully in frame, centred, both shoulders, even lighting, single subject). | https://docs.tavus.io/sections/faces/phoenix-45-image-requirements#ai-image-fixer ; https://docs.tavus.io/sections/faces/which-training-path#hard-capture-constraints ; https://docs.tavus.io/sections/faces/overview#platform-policies ; https://docs.tavus.io/sections/faces/face-faqs#rights-&-creation | cited; docs silent on padding/outpainting |

Supporting: face lifecycle (`status: completed` = watermarked preview in ~1 min; `finetune_status: completed` = tuned, a few hours) https://docs.tavus.io/sections/faces/phoenix-45-preview-and-status and https://docs.tavus.io/api-reference/faces/get-face; image-to-face minimal call https://docs.tavus.io/sections/faces/image-to-face-quickstart#1-create-the-face; extra faces billing https://docs.tavus.io/sections/conversational-video-interface/faq ("Your plan includes a fixed number of faces. If you create more faces than your plan allows, additional overage charges may apply." / "Failed training attempts do not count as successful faces"); custom faces plan-gated https://docs.tavus.io/sections/faces/overview#custom-faces.

## (c) Options ranked

| Rank | Option | Effort | Quality | Cost | Reversibility |
| --- | --- | --- | --- | --- | --- |
| 1 | **B — recreate the face from a widened (16:9) source image** | Low–medium: one image edit, one `POST /v2/faces`, env swap | High: output framing follows the training image, the only lever you control | One additional face (plan includes a fixed number; overage may apply; failed trainings do not consume credits) | High: old face and old PAL untouched until cutover; `TAVUS_FACE_ID` / `TAVUS_PAL_ID` swap is a one-line revert |
| 2 | **D — accept square framing** | None | Low–medium: square tile inside Meet's 16:9 grid; fine if it reads as a deliberate portrait crop | None | N/A |
| 3 | **C — client-side compositing (WebGL chroma-key)** | High, and only buildable on a surface you own | N/A for Meet; also needs a non-Phoenix-4.5 face | Engineering time | N/A |
| 4 | **A — server-side background parameter** | Trivial to try | Fails: `apply_greenscreen` resolves to `false` on Phoenix-4.5; face-level `background_green_screen` is creation-time only and would render flat green in Meet; PAL `layers` has no visual background field; video-generation fields apply to `/v2/videos` only | None | N/A |

Rights: same likeness, same image owner, so recreating from an edited copy of a photo you already hold rights to raises no new consent question; if you composite onto a stock or generated backdrop, hold rights to that backdrop too (https://docs.tavus.io/sections/faces/overview#platform-policies).

## (d) Square-photo recipe (square source → 16:9 training image)

1. Start from the highest-resolution square original (≥ 1080×1080 so the finished frame is ≥ 1920×1080; hard floor 512×512).
2. Cut the subject (chest-up, both shoulders) cleanly from the square — or, if the original backdrop is plain and evenly lit, skip the cut and outpaint/extend it left and right to 16:9.
3. Place the cutout on a wide, evenly lit, uncluttered backdrop (soft gradient or lightly blurred office/studio plate); match colour temperature and light direction so there is no seam or shadow mismatch.
4. Centre the subject horizontally with a little headroom; top of head and both shoulders fully inside the frame; no raised arms; crop at mid-chest.
5. Export a 1920×1080 PNG or JPEG: no watermark, no text, no second face or face-like object anywhere in the backdrop (the checker rejects multiple faces).
6. Host it at a public/presigned URL valid ≥ 24 h, submit as `train_image_url` (leave `properties.background_green_screen` unset), and inspect the ~1-minute watermarked preview in a test conversation before waiting for `finetune_status: completed`.

## (e) What changed in Tavus

Nothing. `audit-log.md` has 0 write rows: no face was created, no PAL was created, patched or deleted, no document, tool, guardrail or objective was touched. The only Tavus tooling in this session was the read-only docs MCP (`tavus_docs_search_tavus`, `tavus_docs_query_docs_filesystem_tavus`); the local `node scripts/tavus-pal.mjs --dry-run --skip-documents` run made no network calls and needed no key. `pf4fee2148aa` and `r2821874203e` are untouched.

## (f) Persona change payload (from `mutation-plan.md`; PLAN ONLY, not executed)

| Item | Before (live today) | After |
| --- | --- | --- |
| Convex prod `TAVUS_PAL_ID` | `pf4fee2148aa` | new PAL id printed by the create |
| Convex prod `TAVUS_FACE_ID` | `r2821874203e` | `MING_FACE_ID` (the widened-source face id if option B is taken) |
| Persona | Aimee Kim | Ming Chen (`convex/lib/site.ts:4-5`: `AGENT = "Ming"`, `AGENT_SURNAME = "Chen"`) |
| `pal_name` | old PAL, not read | `Ming Chen - Spectrum Web Co Solutions Architect` |
| Conferencing username | `spectrumweb-aimee` (held by `pf4fee2148aa`) | `spectrumweb-aimee-2` |
| Convex prod `TAVUS_OUTBOUND_PAL_ID` | existing voice PAL (not readable here) | id printed by the `--outbound` create |

Create sequence (secrets read into the shell with `npx convex env get --prod`, never echoed):

1. Pre-conditions (read-only): `GET /v2/faces/MING_FACE_ID` shows `status: completed` (preview) and ideally `finetune_status: completed` (https://docs.tavus.io/api-reference/faces/get-face); the framing decision (gate 7b) is made first, so if the face is recreated from a widened image its id is the `MING_FACE_ID`; written consent on file; site deployed so `https://www.spectrumweb.co/aimee/kb` serves the 21 documents.
2. Environment: export `TAVUS_API_KEY`, `SITE_SERVER_SECRET`, `SITE_URL` from the Convex prod env; `TAVUS_FACE_ID` = `MING_FACE_ID`; `TAVUS_CONFERENCING_USERNAME` = `spectrumweb-aimee-2`; `unset TAVUS_PAL_ID` (create, not update). The script's pre-flight `GET /v2/pals/check-username` refuses a taken name before any write (https://docs.tavus.io/api-reference/pals/check-conferencing-username).
3. Create: `node scripts/tavus-pal.mjs` — username check → `upsertGuardrails` → `POST /v2/pals` (https://docs.tavus.io/api-reference/pals/create-pal) → objectives → documents and decks → presentation skill → recap, lookup and meeting tools → `POST /v2/pals/{id}/tools`. Dry-run payload: `pal_name` as above, `default_face_id: MING_FACE_ID`, greeting "Hi, great to meet you. Quick heads-up: this call is transcribed so Ove can follow up with you personally, and video isn't recorded. ...", `disclosure_type: always`, verbal disclosure "Just so you know, I'm Ming, the AI host for Spectrum Web Co, not a person.", `document_tags: ["swc-aimee"]`, `layers.conferencing: { username: "spectrumweb-aimee-2", allowlist: ["ove@spectrumweb.co"] }`, `layers.llm.model: tavus-gemma-4`, `detach_skills: memory, internet_search, magic_canvas`; 13 objectives, 15 guardrails, 21 documents + 6 decks, 8 tools; system prompt 18,678 characters (~4,670 tokens). Expected tail: `Created Ming (meet).` / `TAVUS_PAL_ID=<new id>` / `Next: npx convex env set --prod TAVUS_PAL_ID <new id>`.
4. Verify (read-only): `TAVUS_PAL_ID=<new id> node scripts/tavus-pal.mjs --check` — every row `ok`, exit 0; any `DRIFT` row stops the cutover.
5. Cutover: `npx convex env set --prod TAVUS_PAL_ID <new id>` and `npx convex env set --prod TAVUS_FACE_ID MING_FACE_ID`; voice profile via `--outbound` with its own username, `--check --outbound`, then `TAVUS_OUTBOUND_PAL_ID`. Then one live Google Meet call (invite `spectrumweb-aimee-2@tavusinvite.com` from `ove@spectrumweb.co`) before anything is retired.
6. Rollback: `npx convex env set --prod TAVUS_PAL_ID pf4fee2148aa` and `... TAVUS_FACE_ID r2821874203e` — the env swap only; nothing is deleted or renamed by the plan.

Why every field is preserved: the same `scripts/tavus-pal.mjs` generated the old PAL and generates the new one from the repo (`lib/content.ts`, `docs/aimee/`, `convex/lib/site.ts`), so the system prompt, greeting, disclosures, 13 objectives, 15 guardrails, 8 tools, 21 documents + 6 decks (`swc-aimee` tag), layers and detached skills are authored by code, not hand-copied; the persona name comes from `AGENT`/`AGENT_SURNAME`, and the dry run contains zero occurrences of "Aimee" as a persona (the only `aimee` strings are the intentionally unchanged `swc-aimee` tag, `spectrumweb-aimee*` usernames and the `/aimee/kb` URL). No prompt find/replace is needed.

## (g) Blocker

The Tavus API MCP is not mounted in this session (only the read-only docs MCP `tavus_docs_*`), and `TAVUS_API_KEY` is absent from the shell (`env | grep -c TAVUS_API_KEY` → 0; the Convex prod env was not queried). Consequently nothing in the Tavus account could be listed, read, created or changed: the Ming face `status`/`finetune_status`, the face id itself, the PAL list and `pf4fee2148aa` were not read, and the create in (f) was not run. Everything account-level in this report is plan, not observation.

## (h) Outstanding user decisions

1. **Recreate the face from a widened (16:9) source image?** Yes → build the image per (d), create the second face, use its id as `MING_FACE_ID`. Credits: additional faces are billed per plan ("Your plan includes a fixed number of faces ... additional overage charges may apply"; failed trainings do not consume credits — https://docs.tavus.io/sections/conversational-video-interface/faq); custom faces need Starter/Growth/Enterprise. No → proceed with the square-sourced face; its framing stays and no Tavus-side fix exists for Phoenix-4.5. Sub-choices: outpaint vs composite (and backdrop rights), reuse the current voice (`default_voice_id`) or change it, and whether to set `auto_fix_training_image: true` as a safety net or submit the hand-edited image unaltered.
2. **Mount the Tavus API MCP, or export `TAVUS_API_KEY` (from `npx convex env get --prod`) into the shell**, so the create and `--check` in (f) can run.
3. **Confirm retiring `pf4fee2148aa`** (and face `r2821874203e`) only after the live Meet call on the new PAL passes: delete or rename in PAL Maker, or `DELETE /v2/pals/{pal_id}` (https://docs.tavus.io/api-reference/pals/delete-pal); or keep them one more cycle as the rollback target.
4. Cutover timing: swap `TAVUS_PAL_ID` on the watermarked preview for an internal test only, and go to production after `finetune_status: completed` (recommended).

Decisions already taken (2026-10-08): the persona swap is **create a new PAL**, not an in-place update of `pf4fee2148aa` (the user's choice, recorded in `.planning/PROJECT.md` Key Decisions; the same script generates both, so no field diff exists until the create runs); name references need no find/replace because the prompt is generated from `AGENT`/`AGENT_SURNAME` = Ming Chen; and the roadmap's live steps (face wait, create, `--check`, Convex cutover, live call) are **separate work** from this branch, so the branch ships ahead of them.

## (i) Acceptance criteria

| AC | Criterion | Status | Note |
| --- | --- | --- | --- |
| AC1 | Direct, cited answer on whether the existing face's background can be changed and whether a recreate is needed | met | (a): no / yes for non-square framing; fix is in the source photo; Update Face and Create Conversation cited |
| AC2 | Findings Q1–Q6 with docs.tavus.io citations and confidence, "docs silent" stated where true | met | (b): 20+ distinct docs URLs; Q3/Q4/Q6 marked docs silent where applicable |
| AC3 | Persona change executed in Tavus (Ming Chen PAL created, `--check` clean, Convex cutover) | not met: blocked | No Tavus API MCP and no `TAVUS_API_KEY` in this session; sequence written in (f) / `mutation-plan.md`, not run |
| AC4 | Options ranked with effort, quality, cost and reversibility, plus a usable square-photo recipe | met | (c) and (d) |
| AC5 | No destructive or unreviewed Tavus action; old PAL `pf4fee2148aa` and face `r2821874203e` untouched; audit log complete | met | (e): 0 writes; nothing created, patched or deleted; rollback is an env swap |
| AC6 | No secrets in any `.planning/tavus/` artefact; secrets only read into the shell via `npx convex env get --prod` | met | No key values, tokens or auth headers written; env-var names only |
| AC7 | Repo docs and planning state updated so the operator sees the framing constraint before the create | met | `MEETINGS-SETUP.md` "Framing and background." paragraph, `05-USER-SETUP.md` step 0 note, `STATE.md` decision + pending todo |
