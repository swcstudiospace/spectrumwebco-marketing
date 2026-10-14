# Supabase consolidation — move this site onto the ClippyOS project

Goal: run `spectrumwebco-marketing` against the ClippyOS Supabase project
instead of `recruitment-desk` (`ljeashttbqcbveukutvy`), so there is one
database to operate. Everything below is human-run: these steps need dashboard
access and database credentials this repo does not have. Do them in order;
nothing here deletes anything from `recruitment-desk`, so rollback is an env
revert (see §8). For live project/schema pulls during these steps, connect the
Supabase MCP first — see `SUPABASE-MCP.md`.

## 0. What moves (inventory, derived from this repo's code)

Direct table access: `site_profiles`, `site_repo_requests`.

RPCs (all in `public`, all prefixed `site_`):

| Function | Called from | Args (as called) |
|---|---|---|
| `site_contact_create` | contact form | `p` contact payload object |
| `site_subscribe` | newsletter subscribe | email + source + origin (see `lib/newsletter.ts`) |
| `site_newsletter_lookup` | newsletter pages | email/token lookup |
| `site_newsletter_confirm` | confirm page | token |
| `site_newsletter_unsubscribe` | unsubscribe page | token |
| `site_newsletter_recipients` | newsletter send route | none; returns `{email, token}` rows — **does not exist yet in either project** (see §5) |
| `site_meetings_taken` | slots API (public, no secret) | `p_from`, `p_to` |
| `site_meeting_create` | meetings API | `p` booking object |
| `site_meeting_update` | meetings/dispatch/webhook | `p_id`, `p` patch object |
| `site_meetings_claim_due` | dispatch cron | none |
| `site_meeting_by_conversation` | Tavus webhook | `p_conversation` |

Also moves: the `site_config` row (holds the SHA-256 of `SITE_SERVER_SECRET`),
RLS policies on the above (they ship inside the dump), the `pg_cron` job
`site-meetings-dispatch` (runs every minute), and whatever tables back the
RPCs (meetings/newsletter/contact — names revealed by the dump in §2).
No Storage buckets and no Edge Functions are used by this repo.

Does NOT move with a database dump (redo by hand in §6): Auth users, Auth
providers/URL config/SMTP/templates, API keys, extensions list.

## 1. Preflight on the ClippyOS project

1. Supabase Dashboard → ClippyOS project → **Project Settings → Data API**:
   copy the **Project URL** — that is the new `NEXT_PUBLIC_SUPABASE_URL`
   (the "updated URI"). Same page → **API Keys**: copy the **publishable**
   key (`sb_publishable_…`) and the **secret** (`sb_secret_…`, replaces the
   legacy service role key).
   - If this is an older project without the new key format, create them
     under API settings first; this repo reads
     `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
2. **Project Settings → Database**: copy the **connection string** (URI tab,
   with the database password) — the dump/apply steps need it as
   `$CLIPPY_DB_URL`. Copy `recruitment-desk`'s the same way as `$OLD_DB_URL`.
3. Collision check — nothing this site needs may already exist there.
   In the ClippyOS SQL editor, all three must return zero rows:
   ```sql
   select tablename from pg_tables where schemaname = 'public' and tablename like 'site\_%';
   select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and proname like 'site\_%';
   select jobname from cron.job where jobname = 'site-meetings-dispatch';
   ```
   If anything collides, stop and rename on one side before continuing.
4. **Database → Extensions**: enable the same extensions `recruitment-desk`
   has (at minimum `pg_cron` and `pg_net` if the dispatch job uses them —
   compare the two Extensions pages).

## 2. Dump the site objects from recruitment-desk

Run locally with `psql`/`pg_dump` installed (Homebrew `postgresql`, or any
machine that can reach Supabase):

```sh
# Schema (tables + functions + RLS policies) for everything site_* …
pg_dump "$OLD_DB_URL" --schema-only -n public \
  --no-owner --no-privileges -f recruitment-public-schema.sql
# …then keep ONLY site_* objects: open the file and delete every CREATE for
# non-site_* tables/functions, keeping extension lines. When in doubt, keep a
# CREATE — §4's verification query is the source of truth, and §0 lists every
# object the site needs.

# Data for the site_* tables (profiles, requests, meetings, newsletter, config):
pg_dump "$OLD_DB_URL" --data-only -n public -t 'public.site_*' \
  --no-owner --no-privileges --disable-triggers -f site-data.sql
```

Also record the cron job definition (its exact command), from the old project:

```sql
select jobname, schedule, command from cron.job where jobname = 'site-meetings-dispatch';
```

## 3. Apply to the ClippyOS project

```sh
psql "$CLIPPY_DB_URL" -v ON_ERROR_STOP=1 -f recruitment-public-schema.sql
psql "$CLIPPY_DB_URL" -v ON_ERROR_STOP=1 -f site-data.sql
```

Then verify every §0 object exists (compare counts against the old project):

```sql
select tablename from pg_tables where schemaname = 'public' and tablename like 'site\_%' order by 1;
select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and proname like 'site\_%' order by 1;
select * from site_config;
```

## 4. Recreate the cron job and the missing recipients function

1. `pg_cron`: in the ClippyOS SQL editor, re-run the job definition copied
   in §2 (adapted only if the site URL changes — it does not):
   ```sql
   select cron.schedule('site-meetings-dispatch', '* * * * *', '<command from §2>');
   ```
2. `site_newsletter_recipients(p_secret text)` was specified for the
   newsletter send route but never created. Create it now against the real
   newsletter table revealed by the §2 dump, following the same `p_secret`
   convention as the other `site_*` functions (see the contract comment in
   `app/api/newsletter/send/route.ts`).

## 5. Vercel env swap (the cutover)

Either reconnect the Supabase Vercel integration to the ClippyOS project
(rewrites the managed vars automatically) or set these by hand on
**Production** (then redeploy):

| Var | New value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ClippyOS Project URL (§1.1) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | ClippyOS publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | ClippyOS secret key |
| `SITE_SERVER_SECRET` | **unchanged** (ours, not Supabase's; its SHA already moved via `site_config`) |

`SITE_SERVER_SECRET` staying identical is load-bearing: every server RPC call
authenticates against the hash in `site_config`.

## 6. Redo Auth configuration (does not transfer)

In the ClippyOS project's **Authentication** section:

1. Providers: re-enable **Google** with its own OAuth client (Site URL +
   `https://ljeashttbqcbveukutvy.supabase.co/auth/v1/callback` becomes
   `https://xpfoidcvbwmpbwodjvqb.supabase.co/auth/v1/callback` on that client).
   Re-add X/phone later exactly as before.
2. URL Configuration: Site URL `https://www.spectrumweb.co`; redirect URLs
   `https://www.spectrumweb.co/auth/callback`,
   `https://www.spectrumweb.co/auth/confirm`.
3. Emails: SMTP via Resend + paste `supabase/templates/*.html` (same files).
4. Users: the user pool does **not** move — everyone re-registers with the
   same passwordless methods. Only migrate `auth.users` if the current user
   list matters (Dashboard → Authentication → Users to check); say so and
   this doc gets a user-migration appendix.

## 7. Verify (in order, stop on first failure)

1. `/api/newsletter` subscribe round-trip returns `{ok:true}` and the row
   lands in the **ClippyOS** tables.
2. `/book` shows open slots; a test booking returns a Meet link and both
   emails arrive.
3. `/login` Google button is lit (up to ~5 min cache) and signs in.
4. `/api/account/repo-access` from a signed-in session succeeds.
5. `site-meetings-dispatch` run history shows successful recent runs.

## 8. Rollback

Point the three §5 vars back at `recruitment-desk` and redeploy.
`recruitment-desk` is untouched by this plan — delete nothing there until §7
has been green for a full business cycle.
