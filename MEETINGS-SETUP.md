# Meetings: Google Meet + Griffen (Tavus) on Convex

## How it works

1. A visitor books at `/book`. Next.js (`/api/meetings`) validates the form and calls the Convex action `meetings:book`, authenticated with `SITE_SERVER_SECRET`.
2. Convex stores the meeting, creates a Google Calendar event with a Meet link (Google emails the visitor an invite), opens the Meet space so Griffen can join without knocking, and queues Griffen.
3. "Start now": Griffen joins immediately. Scheduled: the Convex scheduler starts Griffen one minute before the call. The `meetings:sweep` cron (every minute) re-queues anything the scheduler missed, retries failed Tavus joins (4 attempts), retries Calendar creation every 5 minutes (up to 12 times) and emails the visitor their link when it finally succeeds.
4. Tavus calls `/api/tavus/webhook` when the transcript is ready. The transcript is stored on the meeting in Convex and Ove gets the recap email.
5. If Griffen cannot join after all retries, Ove gets an "Action needed" email.

Convex needs the Google and Tavus secrets (it makes those calls). Vercel needs `CONVEX_URL`/`NEXT_PUBLIC_CONVEX_URL`, `SITE_SERVER_SECRET` and `RESEND_API_KEY`.

## One-time setup

### Google Cloud
1. Enable **Google Calendar API** and **Google Meet REST API** in the project.
2. OAuth consent screen: set the publishing status to **In production**. In *Testing* mode refresh tokens expire after 7 days, which silently breaks every invite.
3. Create a Web or Desktop OAuth client, then mint a refresh token as the calendar owner:
   `GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... node scripts/google-token.mjs`
   Scopes requested: `calendar.events`, `calendar.freebusy`, `meetings.space.settings`, `gmail.readonly`.

### Tavus
1. Create or pick the face for Griffen, then run `TAVUS_API_KEY=... TAVUS_FACE_ID=... node scripts/tavus-pal.mjs` to create the host PAL.
2. Keep `TAVUS_API_KEY` and `TAVUS_PAL_ID` (optionally `TAVUS_FACE_ID`, and `TAVUS_AGENT_NAME` if the host should not be called Griffen).

### Convex environment (the important part)
Set these in the Convex deployment, not only in Vercel:

```
npx convex env set SITE_SERVER_SECRET ...
npx convex env set SITE_URL https://spectrumweb.co
npx convex env set GOOGLE_CLIENT_ID ...
npx convex env set GOOGLE_CLIENT_SECRET ...
npx convex env set GOOGLE_REFRESH_TOKEN ...
npx convex env set TAVUS_API_KEY ...
npx convex env set TAVUS_PAL_ID ...
```

Or put them in a local file and run `npm run convex:env -- .env.meetings` (add `--prod` for the production deployment). `SITE_SERVER_SECRET` must be identical in Convex and Vercel, because it signs the Tavus webhook URL.

### Deploying the Convex functions
The Vercel build runs `scripts/build.mjs`: with `CONVEX_DEPLOY_KEY` set (Vercel, Production scope; create it in the Convex dashboard under Settings > Deploy Keys) it runs `npx convex deploy --cmd "next build"`, so functions, cron and the Convex URL ship with every deploy. Without the key it builds Next.js only. Locally, `npx convex dev` keeps functions in sync.

## Troubleshooting

Look at the meeting row in the Convex dashboard (table `meetings`). `lastError` says what failed:

| lastError | Meaning |
| --- | --- |
| `calendar_not_configured` | A Google variable is missing in the Convex env. |
| `google_token:invalid_grant...` | Refresh token expired/revoked (consent screen still in Testing, or the token was minted with a different client). Re-run `scripts/google-token.mjs`. |
| `google_403:...` / `google_404:...` | API not enabled, wrong calendar id, or missing scope. |
| `meet_space_not_open` | The Meet REST API call failed; Griffen may be held in the lobby. Check the `meetings.space.settings` scope. |
| `tavus_not_configured` | `TAVUS_API_KEY` or `TAVUS_PAL_ID` missing in the Convex env. |
| `tavus_4xx:...` | Tavus rejected the request (quota, bad PAL/face id, invalid meeting URL). |
| `join_stalled`, `missed_window` | A join hung or the call time passed before Griffen got in. |

The old Supabase `site_meeting_*` functions and the pg_cron job that called `/api/meetings/dispatch` are no longer used and can be unscheduled. Existing rows in Supabase are not migrated.
