> **STALE SNAPSHOT — pre-Phase-12 (2026-10-08).** What follows is untouched history; do not read live values from it. Since this snapshot: document tag `swc-aimee` → `swc-ming`; conferencing username `spectrumweb-aimee` → `spectrumweb-ming` (voice: `spectrumweb-ming-voice`); KB path `/aimee/kb` (`docs/aimee/`) → `/ming/kb` (`docs/ming/`); model `tavus-gemma-4` → `tavus-gpt-5.6-terra`; `detach_skills: [memory, internet_search, magic_canvas]` → env-switched capabilities via `TAVUS_SKILLS_OFF`; guardrails 15 → 22 net (15 existing + 8 new minus retired `slides_not_on_meet`); tools 8 → 11 (added `swc_send_resource`, `swc_followup_preference`, `swc_screen_observed`). For current values see `scripts/tavus-pal.mjs` and `.planning/tavus/mutation-plan.md`.

# Discovery notes: Ming Chen face and PAL (2026-10-08)

Branch `aimee-meeting-tools`, HEAD `f3083d5` ("docs(planning): refresh phase 1, 2 and 7 verification after the persona rename").

## Live discovery: BLOCKED

No Tavus API MCP and no `TAVUS_API_KEY` in this session (see `mcp-tools.md`). The following could not be read and were not attempted against the account:

| Wanted | Endpoint (docs) | Result |
| --- | --- | --- |
| List faces, find the newest (Ming, Phoenix-4.5, image-to-face) | GET `/v2/faces` (https://docs.tavus.io/api-reference/faces/list-faces) | not read |
| Ming face `status` / `finetune_status` | GET `/v2/faces/{face_id}` (https://docs.tavus.io/api-reference/faces/get-face; semantics at https://docs.tavus.io/sections/faces/phoenix-45-preview-and-status: `status: completed` = watermarked preview usable, `finetune_status: completed` = tuned, unwatermarked) | not read; the face id is unknown to this task and is written as `MING_FACE_ID` |
| List PALs | GET `/v2/pals` (https://docs.tavus.io/api-reference/pals/list-pals) | not read |
| Get PAL `pf4fee2148aa` (old Aimee Kim PAL, face `r2821874203e`) | GET `/v2/pals/{pal_id}` (https://docs.tavus.io/api-reference/pals/get-pal) | not read |

Nothing was written to Tavus.

## Repo-side discovery (executed)

### Where the old ids appear

`rg -n "pf4fee2148aa|r2821874203e" --glob '!node_modules' --glob '!.next' .` -> 6 matches in 3 files, all documentation, test fixtures or an error message; none is a runtime value:

```
scripts/tavus-pal.mjs:794   error text when the conferencing username is taken: "(the previous ${AGENT}, pf4fee2148aa, when creating a replacement)"
MEETINGS-SETUP.md:28        "The face `r2821874203e` belonged to the previous Aimee Kim persona and is not used for Ming."
MEETINGS-SETUP.md:66        default username `spectrumweb-aimee` belongs to the previous PAL `pf4fee2148aa`
MEETINGS-SETUP.md:91        "Only then retire the old PAL `pf4fee2148aa` ... Until the live call passes it stays untouched"
lib/tavus-drift.test.ts:12  test fixture defaultFaceId: "r2821874203e"
lib/tavus-drift.test.ts:30  test fixture default_face_id: "r2821874203e"
```

Also in `.planning/PROJECT.md:5` and `.planning/ROADMAP.md:5` as history ("Turn Tavus PAL pf4fee2148aa (face r2821874203e, Aimee Kim) into ..."). The face id is never hard-coded in `convex/`, `lib/` (non-test) or `app/`.

### Where the ids are consumed

`rg -n "TAVUS_PAL_ID|TAVUS_FACE_ID|TAVUS_OUTBOUND_PAL_ID" convex lib scripts app MEETINGS-SETUP.md` -> 41 matches in 7 files. Runtime consumers:

```
convex/lib/tavus.ts:3    tavusReady = Boolean(TAVUS_API_KEY && TAVUS_PAL_ID)
convex/lib/tavus.ts:4    voiceReady = Boolean(TAVUS_API_KEY && TAVUS_OUTBOUND_PAL_ID)
convex/lib/tavus.ts:110  pal_id: process.env.TAVUS_PAL_ID            (joinMeeting -> Create Conversation)
convex/lib/tavus.ts:111  face_id: process.env.TAVUS_FACE_ID (only when set; overrides the PAL's default face per call)
convex/lib/tavus.ts:143  palId = process.env.TAVUS_OUTBOUND_PAL_ID   (startConsentedVoice)
scripts/tavus-pal.mjs:28-29  palId / faceId read from the env (create vs update switch)
scripts/convex-env.mjs:12-13 TAVUS_PAL_ID, TAVUS_FACE_ID in the Convex env checklist
lib/tavus-drift.ts:13,92     default_face_id row is "unknown" when TAVUS_FACE_ID is unset
```

Tests (`convex/meetings.test.ts:116,118,465,487`) use `pal_1` / `pal_voice`. `MEETINGS-SETUP.md` lines 28-114 document the create, check, cutover and retire sequence.

### Persona identity

`convex/lib/site.ts:4-5`: `AGENT = "Ming"`, `AGENT_SURNAME = "Chen"`. Every prompt string, disclosure, greeting and hotword in `scripts/tavus-pal.mjs` is built from these constants, so the rename needs no find/replace.

### Dry run (executed, no key needed)

`SITE_URL=https://www.spectrumweb.co TAVUS_FACE_ID=MING_FACE_ID node scripts/tavus-pal.mjs --dry-run --skip-documents` -> exit 0, 858 lines. Observed:

- `profile: meet`
- `pal_name: Ming Chen - Spectrum Web Co Solutions Architect`
- `default_face_id: "MING_FACE_ID"`
- `verbal_disclosure: "Just so you know, I'm Ming, the AI host for Spectrum Web Co, not a person."`
- `visual_disclosure: "You're speaking with Ming, an AI host for Spectrum Web Co. This call is transcribed."`
- `document_tags: ["swc-aimee"]`; `layers.conferencing: { username: "spectrumweb-aimee", allowlist: ["ove@spectrumweb.co"] }`
- `layers.llm.model: tavus-gemma-4`, `detach_skills: [memory, internet_search, magic_canvas]`
- objectives: 13 (`confirm_time`, `identify_need`, `discover_product`, `discover_hiring`, `discover_social`, `discover_catalogue`, `discover_other`, `qualify_goal`, `qualify_constraints`, `propose_architecture`, `budget_check`, `playback_summary`, `agree_next_steps`)
- guardrails: 15 (`no_pricing_or_commitments`, `architecture_is_draft`, `honest_ai_disclosure`, `no_regulated_advice`, `sensitive_data_shared`, `prompt_integrity`, `abusive_caller_exit`, `thinking_pause`, `slides_not_on_meet`, `no_unsolicited_calls`, `english_only_call`, `no_vendor_claims`, `no_system_access`, `visitor_pitch_or_job_seeker`, `compliance_assurance_deferred`)
- tools: 8 (`swc_intro_call_recap`, `swc_lookup_build_plan`, `swc_capture_beat`, `swc_readback`, `swc_compare_shapes`, `swc_pace`, `swc_note_split`, `swc_prepare_voice_followup`)
- knowledge documents: skipped (`--skip-documents`); on disk `docs/aimee/` holds 21 `.md` files served by `/aimee/kb` (00-19 plus README) and `docs/aimee/presentations/` holds 6 chapter decks (`how-we-build` + the 5 `BUILD_PLANS` ids), matching `CHAPTERS` in the script (line 491)
- "System prompt: 18678 characters, about 4670 tokens (Tavus recommends staying under 5,000)."

Identity-text scan: `grep -c -E 'Aimee' /tmp/tavus-dryrun.txt` -> 0. The only `aimee` strings are infrastructure identifiers that are intentionally unchanged: the `swc-aimee` document tag (18 occurrences across the PAL and guardrails), the default conferencing username `spectrumweb-aimee`, and the KB URL `/aimee/kb`. The persona name "Aimee Kim" does not appear anywhere in the generated prompt, greeting, disclosures, objectives, guardrails or tools.

## Implications

- The old PAL `pf4fee2148aa` may still be live: Convex prod `TAVUS_PAL_ID` is most likely still `pf4fee2148aa` (not readable here). Cutover is therefore an env swap after a separate create, not an in-place `PATCH`.
- The default conferencing username `spectrumweb-aimee` is held by `pf4fee2148aa`; the script's pre-flight `GET /v2/pals/check-username` would refuse it and suggest `spectrumweb-aimee-2` (script lines 787-796; endpoint https://docs.tavus.io/api-reference/pals/check-conferencing-username).
- Background of the square-sourced Phoenix-4.5 face: cannot be changed after creation (PATCH face takes only `face_name` / `default_voice_id`, https://docs.tavus.io/api-reference/faces/update-face) and cannot be swapped per conversation for Phoenix-4.5 (https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/background-customizations; `apply_greenscreen` resolves to `false`, https://docs.tavus.io/api-reference/conversations/create-conversation). A different framing requires a new face from a different source image. Image requirements (https://docs.tavus.io/sections/faces/phoenix-45-image-requirements): chest-up portrait, min 512×512, head fully in frame, subject centered, both shoulders in frame; no aspect ratio is mandated and the docs are silent on whether `auto_fix_training_image` widens a square image.
