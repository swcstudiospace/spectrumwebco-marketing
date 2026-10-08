# Phase 5: User Setup Required

**Generated:** 2026-10-08
**Phase:** 05-verification (also closes the human items of phases 3, 4, 6 and 8)
**Status:** Incomplete

Everything in code is done and verified. These steps need accounts this repo does not hold: the Tavus dashboard, the Convex production deployment and a Google Meet call. Do them in order; each step depends on the one before it. Never paste a secret value into a chat, a commit or a doc.

## 0. What you need on your machine

- This repo on branch `aimee-meeting-tools` (or `main` after the merge), `npm install` done.
- Convex CLI signed in: `npx convex login` once (opens a browser). Every `npx convex env ...` below takes `--prod` so it hits the production deployment, not your dev one.
- Tavus dashboard access for the Spectrum Web Co workspace: PAL Maker at https://maker.tavus.io and the API key under the platform settings. The same key is already stored in Convex as `TAVUS_API_KEY`, so you can pull it from there instead of the dashboard (step 3).

Vercel Production is already set: `CONVEX_DEPLOY_KEY`, `NEXT_PUBLIC_CONVEX_URL`, `SITE_SERVER_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_TO_EMAIL`, `NEXT_PUBLIC_SITE_URL` (checked by name on 2026-10-08). Nothing to add there.

## 1. Deploy this branch to production

The seven tool URLs, the knowledge documents and the chapter decks all live on the site, so Tavus can only be pointed at them once the site serves this branch.

- [ ] Merge `aimee-meeting-tools` into `main` (open the PR when ready; the ship step in this run was held on request) and let Vercel build production. The build runs `scripts/build.mjs`, which deploys the Convex functions and schema (draft card, voice follow-up) together with the Next.js app because `CONVEX_DEPLOY_KEY` is set.
- [ ] Confirm the site serves the new files:

```bash
curl -s https://www.spectrumweb.co/aimee/kb | jq '.documents | length'        # 12 (00-10 plus README)
curl -sI https://www.spectrumweb.co/aimee/presentations/member-dashboard.pdf | head -3   # HTTP/2 200, content-type: application/pdf
curl -sI https://www.spectrumweb.co/api/tavus/webhook | head -1               # not a 301/308: this host is the one to use as SITE_URL
```

## 2. Convex production environment

- [ ] Point the production deployment at Aimee's PAL and face:

```bash
npx convex env set --prod TAVUS_PAL_ID pf4fee2148aa
npx convex env set --prod TAVUS_FACE_ID r2821874203e
npx convex env list --prod
```

Expected in the list (names only): `TAVUS_API_KEY`, `TAVUS_PAL_ID`, `TAVUS_FACE_ID`, `SITE_SERVER_SECRET`, `SITE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`. `SITE_URL` must be the exact host from step 1 that answers `/api` without redirecting (`https://www.spectrumweb.co`), and `SITE_SERVER_SECRET` must be the same value Vercel Production holds, because the webhook and tool keys are derived from it. If `SITE_URL` is wrong, fix it with `npx convex env set --prod SITE_URL https://www.spectrumweb.co`.

## 3. PAL Maker: clear the pending draft

- [ ] Open https://maker.tavus.io, find the PAL `pf4fee2148aa` (Aimee Kim). If it shows unapplied changes, either Apply or Discard them. The script refuses to overwrite an open draft (HTTP 409) unless you run it with `TAVUS_FORCE=1`, which discards the draft.

## 4. Run the provisioning script (meet profile, then voice profile)

The script is the single source of truth: it rewrites the prompt, objectives, the ten guardrails, uploads or recrawls the 12 knowledge documents and 6 decks, attaches the presentation skill, detaches memory / internet_search / magic_canvas, and registers the recap action, the build-plan lookup and the six mid-call tools.

- [ ] Export the three secrets from Convex without printing them, then run the meet profile:

```bash
export TAVUS_API_KEY="$(npx convex env get --prod TAVUS_API_KEY)"
export SITE_SERVER_SECRET="$(npx convex env get --prod SITE_SERVER_SECRET)"
export SITE_URL="$(npx convex env get --prod SITE_URL)"
TAVUS_PAL_ID=pf4fee2148aa TAVUS_FACE_ID=r2821874203e node scripts/tavus-pal.mjs
```

Expected tail of the output:

```
Updated Aimee (meet).
TAVUS_PAL_ID=pf4fee2148aa
Recap action: <tool id> -> https://www.spectrumweb.co/api/tavus/webhook
Build-plan lookup: <tool id> -> https://www.spectrumweb.co/api/tavus/tools/build-plan
Meeting tools: <six tool ids>
Presentations: <six document ids>
System prompt: about 4,6xx tokens.
```

Above that you should see `Created <slug>` or `Recrawling <slug>` for the 12 documents and the 6 decks. `Recrawl skipped ... 409/429` means Tavus is still processing or you recrawled within the last hour; that is fine, re-run later. Any other error stops the script; fix the cause and re-run (it is idempotent).

- [ ] Create the voice profile (a second PAL, audio-only rooms for people who already asked to keep talking) and store its id:

```bash
node scripts/tavus-pal.mjs --outbound
# last lines: "Created Aimee (voice)." then "TAVUS_OUTBOUND_PAL_ID=<id>" and "Next: npx convex env set TAVUS_OUTBOUND_PAL_ID <id>"
npx convex env set --prod TAVUS_OUTBOUND_PAL_ID <id>
```

- [ ] Confirm what Tavus now holds (read-only):

```bash
curl -s -H "x-api-key: $TAVUS_API_KEY" https://tavusapi.com/v2/pals/pf4fee2148aa \
  | jq '{pal_name, default_face_id, document_tags, objectives_id, skills: (.skills | keys?)}'
curl -s -H "x-api-key: $TAVUS_API_KEY" "https://tavusapi.com/v2/documents?tags=swc-aimee" \
  | jq '[(.data // .)[] | {document_name, status}]'
```

Expected: `pal_name` "Aimee Kim - Spectrum Web Co Solutions Architect", `default_face_id` "r2821874203e", `document_tags` ["swc-aimee"], an `objectives_id`, `skills` containing only `presentation` (no memory, internet_search or magic_canvas); 18 documents with status `ready` (12 markdown + 6 PDFs). Documents still `processing` just need a few minutes.

## 5. Live "Start now" call (VER-04)

- [ ] On https://www.spectrumweb.co/book press "Start now" with an email you control, need "Ship a Product". Aimee joins the Meet within about a minute (if not, the meeting row in the Convex dashboard, table `meetings`, shows `lastError`; MEETINGS-SETUP.md "Troubleshooting" maps each code).
- [ ] On the call:
  - Say you want to build a member dashboard for your team. She should say "Let me look into that for you." and then sketch the member-dashboard draft (Next.js on Vercel, Supabase for accounts, Convex for live status, one role, one screen, one approval), ending with Ove confirming it in writing.
  - Ask what it costs and when it ships. She declines both and points to Ove's written scope.
  - Agree one line, for example "the goal is one screen that replaces the spreadsheet". She says it is on the draft card.
  - Ask to keep talking without video. She says a voice room link is on the card and does not read it aloud.
- [ ] Open the confirmation email, follow the draft card link (`/meetings/<token>`): it shows the beat you agreed, says it is a draft and not a quote, and has a "Voice room" section.
- [ ] End the call. Within about ten minutes the recap email arrives at `CONTACT_TO_EMAIL` with a "Draft proposal" block showing "Candidate architecture (draft)" and "First slice (draft)".

## 6. Record it

- [ ] Mark this file **Status: Complete**, then in the repo run `/gsd-verify-work 3`, `4`, `5`, `6` and `8` (or tell the agent "live steps done" and it will flip the five verification reports to passed, close the milestone and open the PR if it is still unmerged).

---

**Once all items complete:** Mark status as "Complete" at top of file.
