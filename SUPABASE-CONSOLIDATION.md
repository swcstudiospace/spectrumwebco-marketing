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
| `site_meetings_taken` | retired; slots are Convex | do not recreate a caller |
| `site_meeting_create` | retired; bookings are Convex | do not recreate a caller |
| `site_meeting_update` | retired | do not recreate a caller |
| `site_meetings_claim_due` | retired | do not recreate a caller |
| `site_meeting_by_conversation` | retired | do not recreate a caller |

Also moves: the `site_config` row (holds the SHA-256 of `SITE_SERVER_SECRET`),
RLS policies on the above (they ship inside the dump), and whatever tables
back the RPCs (newsletter/contact/profiles — names revealed by the dump in §2).
No Storage buckets and no Edge Functions are used by this repo.

Does **not** move: `public.site_dispatch_tick` and the `pg_cron` job
`site-meetings-dispatch`. `/api/meetings/dispatch` has been removed and
bookings run on Convex. A copied row that becomes due must not call that
route. If the old project still has the job, unschedule it there too; do not
bring the function or the job across.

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
   In the ClippyOS SQL editor, both must return zero rows:
   ```sql
   select tablename from pg_tables where schemaname = 'public' and tablename like 'site\_%';
   select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and proname like 'site\_%';
   ```
   A `site_*` table or function collision stops the move. Do not query
   `cron.job` here: this project should not have `pg_cron` enabled (§1.4).
4. **Database → Extensions**: enable the extensions the kept objects need
   (`pgcrypto` at minimum). Do not enable `pg_cron` or `pg_net` for this
   site. Nothing in the current app calls them.

## 2. Dump the site objects from recruitment-desk

Run locally with `psql`/`pg_dump` installed (Homebrew `postgresql`, or any
machine that can reach Supabase):

```sh
# Schema (tables + functions + RLS policies) for everything site_* …
pg_dump "$OLD_DB_URL" --schema-only -n public \
  --no-owner --no-privileges -f recruitment-public-schema.sql
# …then keep ONLY site_* objects: open the file and delete every CREATE for
# non-site_* tables/functions, keeping extension lines. When in doubt, keep a
# CREATE — §3's verification query is the source of truth, and §0 lists every
# object the site needs.
# DELETE site_dispatch_tick and any cron.schedule for site-meetings-dispatch
# before applying. --no-privileges also drops EXECUTE grants. PostgreSQL's
# default is EXECUTE for PUBLIC, which would expose SECURITY DEFINER helpers.
# §3 reapplies the reviewed grants before any traffic moves.

# Data for the site_* tables (profiles, requests, newsletter, contacts, config):
pg_dump "$OLD_DB_URL" --data-only -n public -t 'public.site_*' \
  --no-owner --no-privileges --disable-triggers -f site-data.sql
```

Do not record or copy the dispatch cron. If it is still scheduled on the old
project, unschedule it after the final sync so a leftover job cannot call the
removed route:

```sql
select cron.unschedule(jobname) from cron.job where jobname = 'site-meetings-dispatch';
```

## 3. Apply to the ClippyOS project

```sh
psql "$CLIPPY_DB_URL" -v ON_ERROR_STOP=1 -f recruitment-public-schema.sql
psql "$CLIPPY_DB_URL" -v ON_ERROR_STOP=1 -f site-data.sql
```

Then drop the retired ticker if the dump still created it, and reapply
execute grants **before any traffic uses this database**. `--no-privileges`
omitted them. `site_check` and `site_guard` are `SECURITY DEFINER` and have
no business being callable by `PUBLIC`.

```sql
drop function if exists public.site_dispatch_tick();

revoke all on function public.site_check(text) from anon, authenticated, public;
grant execute on function public.site_check(text) to service_role;
revoke all on function public.site_guard(text) from anon, authenticated, public;
grant execute on function public.site_guard(text) to service_role;
```

If a previous experiment enabled `pg_cron` on ClippyOS, unschedule the retired
job too. Skip this when the extension is absent:

```sql
select cron.unschedule(jobname) from cron.job where jobname = 'site-meetings-dispatch';
```

Reapply the rest of section 8 in
`supabase/migrations/20251003140000_site_core.sql` for functions that already
exist. Skip these lines until §4 creates the function, or the replay errors
on a missing target:

```sql
revoke all on function public.site_newsletter_recipients(text) from public;
grant execute on function public.site_newsletter_recipients(text) to anon, authenticated, service_role;
```

Also skip every `site_dispatch_tick` line: that function must stay absent.
If a dumped function's argument types differ, revoke `PUBLIC` on the dumped
signature before granting the role the app actually uses.

Then verify every §0 object exists (compare counts against the old project)
and that the ticker is gone:

```sql
select tablename from pg_tables where schemaname = 'public' and tablename like 'site\_%' order by 1;
select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and proname like 'site\_%' order by 1;
select * from site_config;
select p.proname
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('site_check', 'site_guard')
  and exists (
    select 1 from aclexplode(p.proacl) a
    where a.grantee = 0 and a.privilege_type = 'EXECUTE'
  );
```

`site_dispatch_tick` must not appear in the function list. The last query
must return zero rows: `grantee = 0` is `PUBLIC`, so a named grant such as
`service_role=X/<owner>` does not fail it. `proacl` must also be non-null
on both helpers. If `pg_cron` is installed, `cron.job` must have no
`site-meetings-dispatch` row; if it is not installed, leave it that way.

## 4. Create the missing recipients function

`site_newsletter_recipients(p_secret text)` was specified for the newsletter
send route but never created. Create it now against the real newsletter table
revealed by the §2 dump, following the same `p_secret` convention as the other
`site_*` functions (see the contract comment in
`app/api/newsletter/send/route.ts`). Do not schedule a cron job in this step.

Immediately after that `CREATE`, apply the two grants §3 skipped:

```sql
revoke all on function public.site_newsletter_recipients(text) from public;
grant execute on function public.site_newsletter_recipients(text) to anon, authenticated, service_role;
```

## 5. Pause writes, final sync, then swap env

Production keeps accepting newsletter and account writes until this pause.
An unsubscribe or profile change saved after the §2 dump and before the swap
exists only on `recruitment-desk`, so the person can be mailed again from
ClippyOS. Do not swap env against a stale copy.

1. Record `$CUTOVER` as a UTC timestamp, then pause writes on the live site:
   stop newsletter subscribe/confirm/unsubscribe, the contact form, and
   account/profile writes (hold the deployment or disable those routes) and
   wait until in-flight requests finish.
2. Final sync. A second apply of `site-data.sql` on top of the §3 load
   does not update rows that are already there: the copy stops on the first
   primary-key conflict, so an unsubscribe or profile change made after the
   first dump never arrives. Replace the copied rows instead. Do not re-run
   the schema file, and do not touch grants.
   ```sh
   pg_dump "$OLD_DB_URL" --data-only -n public -t 'public.site_*' \
     --no-owner --no-privileges --disable-triggers -f site-data.sql
   {
     echo 'begin;'
     echo 'truncate table public.site_repo_requests, public.site_profiles, public.site_newsletter, public.site_contacts, public.site_meetings, public.site_config;'
     cat site-data.sql
     echo 'commit;'
   } > site-data-apply.sql
   psql "$CLIPPY_DB_URL" -v ON_ERROR_STOP=1 -f site-data-apply.sql
   ```
   The truncate and the load are one transaction, with no `CASCADE`, so
   `auth.users` stays. If the load fails, psql stops before `commit` and
   the open transaction rolls back, which puts the previous rows back.
   Writes are still paused, so this copy matches the old database.
3. Either reconnect the Supabase Vercel integration to the ClippyOS project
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

4. Turn writes back on only after that redeploy is serving ClippyOS. Keep
   `$CUTOVER`. Rollback (§8) needs it.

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
5. The §3 privilege query shows `site_check` and `site_guard` are not
   executable by `PUBLIC`, and `site_dispatch_tick` is absent.

## 8. Rollback

Do not point the env back and leave `recruitment-desk` as it was at
`$CUTOVER`. Writes made on ClippyOS after that, including an unsubscribe,
exist only there. A timestamp filter misses a change that clears
`unsubscribed_at` or `confirmed_at`, and inserting the new row onto the old
primary key fails, so the old row stays. Replace the six tables instead.

1. Pause writes again (same routes as §5) and wait for in-flight requests
   to finish.
2. Copy the current ClippyOS rows back over `recruitment-desk`. Do not
   filter by `$CUTOVER`.
   ```sh
   pg_dump "$CLIPPY_DB_URL" --data-only -n public -t 'public.site_*' \
     --no-owner --no-privileges --disable-triggers -f site-data-rollback.sql
   {
     echo 'begin;'
     echo 'truncate table public.site_repo_requests, public.site_profiles, public.site_newsletter, public.site_contacts, public.site_meetings, public.site_config;'
     cat site-data-rollback.sql
     echo 'commit;'
   } > site-rollback-apply.sql
   psql "$OLD_DB_URL" -v ON_ERROR_STOP=1 -f site-rollback-apply.sql
   ```
   Do not truncate in its own session. The truncate has no `CASCADE`. If
   the load fails, psql stops before `commit` and the rollback restores the
   rows that were on `recruitment-desk`.
3. Point the three §5 vars back at `recruitment-desk` and redeploy.
4. Turn writes back on only after that redeploy is serving
   `recruitment-desk`.

Delete nothing on `recruitment-desk` until §7 has been green for a full
business cycle. The dispatch job stays unscheduled on both projects.
