# Ming Chen face background — recommendation (2026-10-08)

Case: Phoenix-4.5 image-to-face trained from a square photo; square-framed background visible; production surface is Google Meet (PAL conferencing layer); most available source photos are square. Evidence and citations: `background-findings.md` in this directory.

## Direct answer

**If you want to try for non-square framing in Meet, recreate the face from a widescreen source image and judge it on the watermarked preview first.** Tavus has no post-creation background or framing control (Update Face takes only `face_name` / `default_voice_id`: https://docs.tavus.io/api-reference/faces/update-face), and the one live-call background switch, `apply_greenscreen`, "resolves to `false` when used with Phoenix-4.5 face" (https://docs.tavus.io/api-reference/conversations/create-conversation). Whether a wider training image yields a wider output is not documented (the docs mandate no aspect ratio and say nothing about the output canvas), so the source image is the only lever you hold, not a guaranteed fix: create the face, inspect the ~1-minute preview, and only then wait for the finetune or switch `TAVUS_FACE_ID`. The current face stays usable until the replacement is verified.

## Ranking

| Rank | Option | Effort | Quality | Cost | Reversibility |
|---|---|---|---|---|---|
| 1 | **B — recreate from a widened source, verified on the preview** | Low–medium (one image edit + one `POST /v2/faces` + env swap) | Unproven: whether output framing follows the training image is undocumented; the preview is the test | One additional face; plan includes a fixed number, overage may apply (https://docs.tavus.io/sections/conversational-video-interface/faq "Why was I charged for additional faces?"); failed trainings do not consume credits | High: old face and old PAL untouched until cutover; `TAVUS_FACE_ID` / `TAVUS_PAL_ID` swap is a one-line revert each |
| 2 | **D — accept square framing** | None | Low–medium: square tile inside Meet's 16:9 layout; acceptable if the framing reads as a deliberate portrait crop | None | N/A |
| 3 | **C — client-side compositing** | High, and only buildable on a surface you own | N/A for Meet | Engineering time | N/A |
| 4 | **A — server-side background parameter** | Trivial to try, but does not work here | Fails | None | N/A |

### Option A — server-side background parameter (does not work here)

- Conversation level: `properties.apply_greenscreen` only produces a green (RGB 0,255,155) backdrop intended for WebGL keying on your own frontend, and is explicitly disabled for Phoenix-4.5 — "Background customization not compatible with Phoenix-4.5 faces. This property resolves to `false`" (https://docs.tavus.io/api-reference/conversations/create-conversation; page warning at https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations).
- Face level: `properties.background_green_screen` on Create Face ("the face will have a green screen background", https://docs.tavus.io/api-reference/faces/create-face) is creation-time only and would make Ming Chen appear on a flat green background in Meet, because Meet gives you no compositing hook. Do not set it.
- PAL level: `layers` has no visual background field (https://docs.tavus.io/api-reference/pals/create-pal; the only "background" hits are audio `voice_isolation` and MCP "background tasks").
- Video-generation fields (`background_url`, `background_source_url`, `transparent_background`) exist only on `POST /v2/videos` (https://docs.tavus.io/api-reference/video-request/create-video) and do not apply to conversations.

### Option B — recreate the face from a widened source (recommended)

1. Build a 16:9 training image from the square photo (recipe below). Keep: chest-up portrait, subject centred with a little headroom, head fully in frame, both shoulders in frame, even lighting, single subject, height ≥ 512 px (https://docs.tavus.io/sections/faces/phoenix-45-image-requirements).
2. Host it at a publicly downloadable URL (presigned S3 GET URL is fine; keep it valid ≥ 24 h — https://docs.tavus.io/sections/faces/which-training-path#hard-capture-constraints).
3. `POST /v2/faces` with `face_name: "Ming Chen"`, `model_name: "phoenix-4.5"`, `train_image_url`, and exactly one of `voice_name` / `default_voice_id` (image training requires a voice; https://docs.tavus.io/api-reference/faces/create-face). Reuse the voice the current Ming Chen face has. Optional `auto_fix_training_image: true` — but do not rely on it to widen the image; the docs only say it "adjusts the uploaded image to fit" the requirements, and the requirements contain no aspect ratio. Leave `properties.background_green_screen` unset.
4. Poll `GET /v2/faces/{face_id}`: `status: completed` = watermarked preview usable (~1 minute); `finetune_status: completed` = unwatermarked tuned version (a few hours) (https://docs.tavus.io/sections/faces/phoenix-45-preview-and-status). Check the preview framing immediately; only wait for tuning before going live.
5. Create the replacement PAL with `TAVUS_FACE_ID=<new face id>` via `scripts/tavus-pal.mjs` (repo convention: new PAL, not patched in place), swap `TAVUS_PAL_ID` in the Convex prod env, do a live Meet call, then retire the old PAL and old face.
6. Rights/consent: unchanged — same likeness, same image owner (https://docs.tavus.io/sections/faces/overview#platform-policies). Editing the background of an image you already hold rights to introduces no new rights question; if you composite onto a stock or AI-generated backdrop, make sure you hold rights to that backdrop too.

Credits: "Your plan includes a fixed number of faces. If you create more faces than your plan allows, additional overage charges may apply." and "Failed training attempts do not count as successful faces" (https://docs.tavus.io/sections/conversational-video-interface/faq). Custom faces require Starter/Growth/Enterprise (https://docs.tavus.io/sections/faces/overview#custom-faces).

### Option C — client-side compositing (not applicable to Meet)

The documented path is `apply_greenscreen` + WebGL chroma-key on the Daily `conversation_url` video track in your own page (https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations#customize-background-in-conversation-setup). It needs (a) a non-Phoenix-4.5 face and (b) you owning the render surface. [INFERENCE] In Google Meet the PAL is an ordinary participant and Meet renders its tile; there is no hook to key or reframe it. Only relevant if you ever ship a Tavus embed / own page (where `objectFit` CSS or the embed's `aspect` option control fit — https://docs.tavus.io/sections/deployments/embed#expanded-overlay).

### Option D — accept square framing

Zero cost. Reasonable if the square tile reads as an intentional portrait crop inside Meet's grid. Revisit only if stakeholders flag it.

## Recipe: square source photo → acceptable 16:9 training image

1. Start from the highest-resolution square original (≥ 1080×1080 so the finished frame is ≥ 1920×1080; the hard floor is 512×512).
2. Cut the subject (chest-up, both shoulders) cleanly from the square — or, if the original background is plain and evenly lit, skip the cut and outpaint/extend the existing backdrop left and right to 16:9.
3. Place the cutout on a wide, evenly lit, uncluttered backdrop (soft gradient or a lightly blurred office/studio plate); match the colour temperature and light direction of the face so there is no visible seam or shadow mismatch.
4. Position the subject horizontally centred with a little headroom; keep the top of the head and both shoulders fully inside the frame; no raised arms; crop at mid-chest.
5. Export a 1920×1080 PNG or JPEG, no watermark, no text, no second face or face-like object anywhere in the backdrop (the checker rejects multiple faces).
6. Upload to a public/presigned URL and submit as `train_image_url`; inspect the ~1-minute preview in a test conversation before waiting for `finetune_status: completed`.

## Open decisions for the user

1. Is the square framing in Meet actually unacceptable, or is Option D fine? (Decide before spending a face credit.)
2. Which widening method: outpaint the existing backdrop, or composite the cutout onto a chosen backdrop? If compositing, which backdrop (brand colour gradient vs. office plate), and do you hold rights to it?
3. Reuse the current Ming Chen voice (`default_voice_id`) on the new face, or take the chance to change voice?
4. Set `auto_fix_training_image: true` as a safety net, or submit the hand-edited image unaltered so the result is deterministic?
5. Cutover timing: swap `TAVUS_PAL_ID` on the watermarked preview for an internal test only, and go to production only after `finetune_status: completed`? (Recommended.)
6. Retirement: delete the old face/PAL after the first successful live call, or keep them one more cycle as a rollback?
