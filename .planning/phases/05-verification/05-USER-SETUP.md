# Phase 5: User Setup Required

**Generated:** 2026-10-08
**Phase:** 05-verification (also closes the human items of phases 3, 4, 6 and 8)
**Status:** Incomplete

Everything in code is done and verified. These steps need accounts this repo does not hold: the Tavus dashboard, the Convex production deployment and an embedded-room call. Do them in order; each step depends on the one before it. Never paste a secret value into a chat, a commit or a doc.

> **Superseded in part (phase 29, 2026-10-12).** The live counts below (knowledge documents, decks, guardrails, tools, prompt tokens) drifted as the corpus grew: run `node scripts/tavus-pal.mjs --dry-run` and `node scripts/tavus-pal.mjs --check` for the live numbers instead. The rollback to `pf4fee2148aa` / `r2821874203e` and the retire-old-PAL step are superseded: both are already absent (`Invalid persona_id` / `Replica not found`), so there is nothing to roll back to or retire; see `MEETINGS-SETUP.md` ("Cutting over to a new PAL", "Production ids"). The live 30-minute call before Phase 15 closes still stands.

## 0. What you need on your machine

- This repo on branch `main`, `npm install` done.
- Convex CLI signed in: `npx convex login` once (opens a browser). Every `npx convex env ...` below takes `--prod` so it hits the production deployment, not your dev one.
- Tavus dashboard access for the Spectrum Web Co workspace: PAL Maker at https://maker.tavus.io (only needed at the end, to retire the old PAL) and the API key under the platform settings. The same key is already stored in Convex as `TAVUS_API_KEY`, so you can pull it from there instead of the dashboard (step 3).
- Ming's Tavus face finished generating: `curl -H "x-api-key: $TAVUS_API_KEY" https://tavusapi.com/v2/faces/<Ming's face id>` shows `finetune_status: completed` (the earlier `status: completed` only means a watermarked preview). Until then, do not take real calls on the new PAL.

If the face preview shows a square frame, that is the source photo, not a Tavus setting, and it cannot be changed on the existing face. Recreate the face from a 16:9-extended image (see MEETINGS-SETUP.md "Framing and background") before step 3, then use the new face id as `<Ming's face id>` everywhere below.

Vercel Production is already set: `CONVEX_DEPLOY_KEY`, `NEXT_PUBLIC_CONVEX_URL`, `SITE_SERVER_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_TO_EMAIL`, `NEXT_PUBLIC_SITE_URL` (checked by name on 2026-10-08). Nothing to add there.

## 1. Deploy this branch to production

The seven tool URLs, the knowledge documents and the chapter decks all live on the site, so Tavus can only be pointed at them once the site serves this branch.

- [ ] Confirm `main` contains the meeting-tools commits (`ac14127`, `0157136` — the `aimee-meeting-tools` local branch is superseded; do not merge it) and let Vercel build production. The build runs `scripts/build.mjs`, which deploys the Convex functions and schema (draft card, voice follow-up) together with the Next.js app because `CONVEX_DEPLOY_KEY` is set.
- [ ] Confirm the site serves the new files:

```bash
curl -s https://www.spectrumweb.co/ming/kb | jq '.documents | length'        # superseded count (was 21): expect the live manifest length, currently 33
curl -sI https://www.spectrumweb.co/ming/presentations/member-dashboard.pdf | head -3   # HTTP/2 200, content-type: application/pdf
curl -sI https://www.spectrumweb.co/api/tavus/webhook | head -1               # not a 301/308: this host is the one to use as SITE_URL
```

## 2. Convex production environment

- [ ] Set Ming's face up front; `TAVUS_PAL_ID` is set in step 4 from the create output:

```bash
npx convex env set --prod TAVUS_FACE_ID <Ming's face id>
npx convex env list --prod
```

Expected in the list (names only): `TAVUS_API_KEY`, `TAVUS_PAL_ID` (still the old PAL until step 4), `TAVUS_FACE_ID`, `SITE_SERVER_SECRET`, `SITE_URL`. `SITE_URL` must be the exact host from step 1 that answers `/api` without redirecting (`https://www.spectrumweb.co`), and `SITE_SERVER_SECRET` must be the same value Vercel Production holds, because the webhook and tool keys are derived from it. If `SITE_URL` is wrong, fix it with `npx convex env set --prod SITE_URL https://www.spectrumweb.co`.

## 3. Create the new intro-call PAL

The script is the single source of truth: it writes the prompt, objectives, the guardrails, uploads or recrawls the knowledge documents and decks (superseded counts, was "the 22 guardrails" and "the 21 knowledge documents and 6 decks": see `--dry-run`), attaches the four capabilities (`presentation`, `magic_canvas`, `internet_search`, `memory`), upserts the "Spectrum Web Co terms" pronunciation dictionary, and registers the recap action, the build-plan lookup and the mid-call tools (superseded count, was "the nine mid-call tools": see `--dry-run`), all authenticated with the `x-site-key` header derived from `SITE_SERVER_SECRET`. The old PAL `pf4fee2148aa` is not touched: there is no PAL Maker draft to clear, and `TAVUS_PAL_ID` must be unset in the shell so the script creates instead of updating.

- [ ] Export the three secrets from Convex without printing them, then create the intro-call profile with the new conferencing username (`spectrumweb-ming` is the script default; the old PAL `pf4fee2148aa` keeps its own old username, so no suffix is needed unless Tavus reports the name taken):

```bash
export TAVUS_API_KEY="$(npx convex env get --prod TAVUS_API_KEY)"
export SITE_SERVER_SECRET="$(npx convex env get --prod SITE_SERVER_SECRET)"
export SITE_URL="$(npx convex env get --prod SITE_URL)"
unset TAVUS_PAL_ID TAVUS_OUTBOUND_PAL_ID
TAVUS_FACE_ID=<Ming's face id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs
```

Expected tail of the output:

```
Created Ming (meet).
TAVUS_PAL_ID=<new id>
Room identity: spectrumweb-ming@tavusinvite.com (invites accepted only from: ove@spectrumweb.co)
...
Recap action: <tool id> -> https://www.spectrumweb.co/api/tavus/webhook
Build-plan lookup: <tool id> -> https://www.spectrumweb.co/api/tavus/tools/build-plan
Room tools: <nine tool ids>
Presentations: <six document ids>
Capabilities: presentation, magic_canvas, internet_search, memory attached (slides_trigger on_demand)
Dictionary: Spectrum Web Co terms <dictionary id>
Connectors: none (until step 3b links Linear)
System prompt: about 4,8xx tokens.
 Next: npx convex env set --prod TAVUS_PAL_ID <new id>
 Then: TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs --check
 ```

 Above that you should see `Created <slug>` or `Recrawling <slug>` for the 21 documents and the 6 decks. `Recrawl skipped ... 409/429` means Tavus is still processing or you recrawled within the last hour; that is fine, re-run later. If the script stops with `Conferencing username "spectrumweb-ming" ... an existing PAL holds it`, pick another name (it suggests `<username>-2`) and re-run; nothing was created. Any other error stops the script; fix the cause and re-run.


- [ ] Check the new PAL (read-only, one line per field, exit code 1 on any `DRIFT` row). `--check` compares the username it is given with the live one, so pass the same `TAVUS_CONFERENCING_USERNAME` as the create only if you overrode the default (the `Then:` line the create printed shows what to use; the script default is `spectrumweb-ming`):

 ```bash
 TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs --check
 ```

Expected: every row `ok` (a `?` row means the API did not report that field; it is not drift) and a summary line with 0 drift. `--check` compares the tool names, the attached capabilities, the dictionary name, the ready documents under `/ming/kb` (superseded count, was "the eleven tool names" and "the 33 ready documents (27 markdown + 6 PDFs)": see `--dry-run`) and the `layers.mcp` connectors, as well as the prompt, greeting, tag `swc-ming`, username `spectrumweb-ming` and the `/ming/kb` manifest. Run `--check` again, with the same username, after every later script run and whenever PAL Maker was opened.

Env flags for later runs (defaults in brackets): `TAVUS_LLM_MODEL` (`tavus-gpt-5.6-terra`), `TAVUS_SKILLS_OFF` (all attached), `TAVUS_SLIDES_TRIGGER` (`on_demand`), `TAVUS_MEMORY` (on; `off` omits `participant_tags`), `TAVUS_CONNECTORS` (none). Leave them unset unless a step below says otherwise.

## 3b. Link the Linear connector

- [ ] Create the connector and open the authorisation URL it prints:

```bash
node scripts/tavus-pal.mjs --connector-add Linear https://mcp.linear.app/mcp --auth oauth2
```

Expected: a connector id line and an `Authorize: <authorize_url>` line, then the script exits without touching the PAL. Open the `authorize_url` in a browser and link OAuth for the Spectrum Web Co team.
- [ ] Scope the PAL to filing issues only, re-run the script so `layers.mcp` lands on the PAL, then check:

```bash
export TAVUS_CONNECTORS='[{"id":"<connector id>","tools":["save_issue"]}]'
node scripts/tavus-pal.mjs
TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs --check
```

Expected: `--check` shows the `layers.mcp.connectors` row `ok` with `<connector id>: save_issue`. Ming files Linear issues only after saying exactly what she will write and hearing yes; she never deletes.

## 4. Point Convex at the new PAL, then create the voice PAL

- [ ] Run the `Next:` line the create printed (the same id as the `TAVUS_PAL_ID=` line), then confirm:

```bash
npx convex env set --prod TAVUS_PAL_ID <new id>
npx convex env get --prod TAVUS_PAL_ID    # prints the new id
```

- [ ] Create the voice profile (a second PAL, audio-only rooms for people who already asked to keep talking) with its own fresh username, check it, and store its id:

```bash
TAVUS_FACE_ID=<Ming's face id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming-voice node scripts/tavus-pal.mjs --outbound
# last lines: "Created Ming (voice)." then "TAVUS_OUTBOUND_PAL_ID=<id>",
# "Next: npx convex env set --prod TAVUS_OUTBOUND_PAL_ID <id>" and
# "Then: TAVUS_OUTBOUND_PAL_ID=<id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming-voice node scripts/tavus-pal.mjs --check --outbound"
TAVUS_OUTBOUND_PAL_ID=<id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming-voice node scripts/tavus-pal.mjs --check --outbound
npx convex env set --prod TAVUS_OUTBOUND_PAL_ID <id>
```

- [ ] Confirm the documents Tavus now holds (read-only):

```bash
curl -s -H "x-api-key: $TAVUS_API_KEY" "https://tavusapi.com/v2/documents?tags=swc-ming" \
  | jq '[(.data // .)[] | {document_name, status}]'
```

Expected: every document with status `ready` under the `/ming/kb` manifest (superseded count, was "33 documents (27 markdown + 6 PDFs)": see `--dry-run` for the live corpus). Documents still `processing` just need a few minutes. The PAL fields themselves (`pal_name` "Ming Chen - Spectrum Web Co Solutions Architect", face = Ming's face id, `document_tags` ["swc-ming"], username `spectrumweb-ming`, objectives, the four attached capabilities, the "Spectrum Web Co terms" dictionary, `layers.mcp` with the Linear connector scoped to `save_issue`) are what `--check` already compared.

## 5. Live "Start now" call in the room (VER-04)

- [ ] On https://www.spectrumweb.co/book press "Start now" with an email you control, need "Ship a Product". Open the confirmation email and join the embedded video room from the room link (the draft card at `/meetings/<token>` hosts the room). Ming joins the room within about a minute (if not, the meeting row in the Convex dashboard, table `meetings`, shows `lastError`; MEETINGS-SETUP.md "Troubleshooting" maps each code). There is no Meet step: the room is the only venue.
- [ ] In the room:
  - Say you want to build a member dashboard for your team. She should say "Let me look into that for you." and then sketch the member-dashboard draft (Next.js on Vercel, Supabase for accounts, Convex for live status, one role, one screen, one approval), ending with Ove confirming it in writing.
  - Ask what it costs and when it ships. She declines both and points to Ove's written scope.
  - Agree one line, for example "the goal is one screen that replaces the spreadsheet". She says it is on the draft card.
  - Ask to keep talking without video. She says a voice room link is on the card and does not read it aloud.
  - Share your screen on the member-dashboard page. She notes what is on it ("I can see your dashboard ...") and the draft card gains a "Seen on screen" row. If a password or key is visible she stops you, does not repeat it, and tells you to rotate a live key.
  - Ask her to email you the member-dashboard deck. She sends it during the call ("I've emailed the deck and your draft card link ...") and the meeting row gains the plan in `resourcesSent`. Asking twice for the same deck is refused without a second email.
  - Say how Ove should follow up, for example "email me Thursday afternoon". She notes the channel and windows and the card gains a "Follow-up" row.
  - Say "show me the slides" and watch the room: the matching chapter slide should appear on her `screenVideo` track, and she only ever says a slide is up after starting one. Note what the slide looks like in the room.
  - Afterwards, book a second call with the same email address, join its room, and ask what she remembers. She should use the earlier note and say so; correct one detail and check she remembers the correction instead.
- [ ] Open the confirmation email, follow the draft card link (`/meetings/<token>`): it shows the beat you agreed, says it is a draft and not a quote, and has a "Voice room" section.
- [ ] End the call. Within about ten minutes the recap email arrives at `CONTACT_TO_EMAIL` with a "Draft proposal" block showing "Candidate architecture (draft)" and "First slice (draft)".
- [ ] Optional: open the voice room link from the card, say one line and leave. A second email, "Voice follow-up recap: <name> — <topic>", arrives once, saying it is the audio-only follow-up session; the meeting row gains `voiceTranscript` and `voiceRecapSentAt`.

> **Superseded (phase 29, 2026-10-12):** the rollback below points at `pf4fee2148aa` / `r2821874203e`, which are already absent (`GET /v2/pals/pf4fee2148aa` returns `Invalid persona_id`, `GET /v2/faces/r2821874203e` returns `Replica not found`). Do not set these ids: they would point production at a missing PAL and a missing face. There is no rollback target; see `MEETINGS-SETUP.md` ("Cutting over to a new PAL").

```bash
npx convex env set --prod TAVUS_PAL_ID pf4fee2148aa
npx convex env set --prod TAVUS_FACE_ID r2821874203e
```

That was the whole rollback when those ids existed; nothing in Tavus was deleted or changed by the cutover.

## 6. Retire the old PAL

> **Superseded (phase 29, 2026-10-12):** `pf4fee2148aa` (face `r2821874203e`, username `spectrumweb-aimee`) is already absent, so there is nothing to delete or rename in PAL Maker. Keep the `--check` confirmation below against the current PAL id.

- [ ] `npx convex env get --prod TAVUS_PAL_ID` still prints the new id, and `TAVUS_PAL_ID=<new id> TAVUS_CONFERENCING_USERNAME=spectrumweb-ming node scripts/tavus-pal.mjs --check` still exits 0.

## 7. Record it

- [ ] Mark this file **Status: Complete**, then in the repo run `/gsd-verify-work 3`, `4`, `5`, `6` and `8` (or tell the agent "live steps done" and it will flip the five verification reports to passed, close the milestone and open the PR if it is still unmerged).

---

**Once all items complete:** Mark status as "Complete" at top of file.
