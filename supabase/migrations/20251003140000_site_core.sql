-- site_* core schema for spectrumwebco-marketing.
--
-- Replicates the proven build on recruitment-desk (ljeashttbqcbveukutvy),
-- reviewed function-by-function against the app's call sites in
-- app/api/*, lib/newsletter.ts, lib/meetings.ts and lib/members.ts.
-- Idempotent: safe to re-run (CREATE IF NOT EXISTS / CREATE OR REPLACE /
-- DROP POLICY IF EXISTS). Tables are created only when missing — never
-- dropped, so existing data is preserved.
--
-- Deliberate deviations from the old build (2):
--  1. extensions.gen_random_uuid() is schema-qualified in site_subscribe and
--     in column defaults. The old build relies on unqualified resolution
--     inside SECURITY DEFINER functions with an empty search_path; the
--     qualified call is the same function and cannot mis-resolve.
--  2. Adds public.site_newsletter_recipients(p_secret), which the old build
--     lacks and app/api/newsletter/send/route.ts requires (it 503s without it).
--
-- Does NOT seed site_config.server_secret_sha256 — that needs the live
-- SITE_SERVER_SECRET value. Seed it after applying (see runbook):
--   insert into public.site_config(key, value) values
--     ('server_secret_sha256', encode(extensions.digest('<SITE_SERVER_SECRET>', 'sha256'), 'hex'))
--   on conflict (key) do update set value = excluded.value;

-- 0. Extensions ---------------------------------------------------------------
create extension if not exists pgcrypto;
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 1. Tables -------------------------------------------------------------------
create table if not exists public.site_config (
  key text primary key,
  value text not null
);

create table if not exists public.site_contacts (
  id uuid primary key default extensions.gen_random_uuid(),
  name text,
  email text not null,
  phone text,
  preferred text not null default 'email' check (preferred in ('email', 'call')),
  need text,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.site_meetings (
  id uuid primary key default extensions.gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  company text,
  topic text,
  notes text,
  mode text not null default 'scheduled' check (mode in ('now', 'scheduled')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  timezone text,
  meet_url text,
  calendar_event_id text,
  tavus_conversation_id text,
  status text not null default 'requested'
    check (status in ('requested', 'scheduled', 'dispatching', 'live', 'completed', 'cancelled', 'failed')),
  transcript jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.site_newsletter (
  id uuid primary key default extensions.gen_random_uuid(),
  email text not null unique
    check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'unsubscribed')),
  token uuid not null default extensions.gen_random_uuid(),
  source text,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz
);
create unique index if not exists site_newsletter_token_key on public.site_newsletter (token);
create index if not exists site_meetings_starts_at_idx on public.site_meetings (starts_at);

create table if not exists public.site_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  github_username text,
  newsletter boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_repo_requests (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  github_username text not null
    check (github_username ~ '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$'),
  note text check (char_length(note) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'granted', 'declined')),
  created_at timestamptz not null default now()
);

-- 2. Row Level Security --------------------------------------------------------
alter table public.site_config enable row level security;
alter table public.site_contacts enable row level security;
alter table public.site_meetings enable row level security;
alter table public.site_newsletter enable row level security;
alter table public.site_profiles enable row level security;
alter table public.site_repo_requests enable row level security;

-- site_config / site_contacts / site_meetings / site_newsletter: no policies
-- (deny-all for anon/authenticated; SECURITY DEFINER functions bypass RLS).

drop policy if exists site_profiles_select_own on public.site_profiles;
create policy site_profiles_select_own on public.site_profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists site_profiles_insert_own on public.site_profiles;
create policy site_profiles_insert_own on public.site_profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists site_profiles_update_own on public.site_profiles;
create policy site_profiles_update_own on public.site_profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists site_repo_requests_select_own on public.site_repo_requests;
create policy site_repo_requests_select_own on public.site_repo_requests
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists site_repo_requests_insert_own on public.site_repo_requests;
create policy site_repo_requests_insert_own on public.site_repo_requests
  for insert to authenticated with check ((select auth.uid()) = user_id and status = 'pending');

-- 3. Secret guard ---------------------------------------------------------------
create or replace function public.site_check(p_secret text)
returns boolean language sql stable security definer set search_path to '' as $function$
  select exists (
    select 1 from public.site_config
    where key = 'server_secret_sha256'
      and value = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')
  );
$function$;

create or replace function public.site_guard(p_secret text)
returns void language plpgsql stable security definer set search_path to '' as $function$
begin
  if not public.site_check(p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end;
$function$;

-- 4. Contact --------------------------------------------------------------------
create or replace function public.site_contact_create(p_secret text, p jsonb)
returns uuid language plpgsql security definer set search_path to '' as $function$
declare
  new_id uuid;
begin
  perform public.site_guard(p_secret);
  insert into public.site_contacts (name, email, phone, preferred, need, message)
  values (
    left(p->>'name', 120),
    left(lower(p->>'email'), 200),
    left(p->>'phone', 40),
    coalesce(nullif(p->>'preferred', ''), 'email'),
    left(p->>'need', 40),
    left(p->>'message', 5000)
  )
  returning id into new_id;
  return new_id;
end;
$function$;

-- 5. Newsletter ------------------------------------------------------------------
create or replace function public.site_subscribe(p_secret text, p_email text, p_source text default null)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  r public.site_newsletter;
begin
  perform public.site_guard(p_secret);
  insert into public.site_newsletter (email, source)
  values (lower(trim(p_email)), left(p_source, 60))
  on conflict (email) do update
    set status = case when public.site_newsletter.status = 'confirmed' then 'confirmed' else 'pending' end,
        token = case when public.site_newsletter.status = 'confirmed' then public.site_newsletter.token else extensions.gen_random_uuid() end
  returning * into r;
  return jsonb_build_object('status', r.status, 'token', r.token, 'email', r.email);
end;
$function$;

create or replace function public.site_newsletter_confirm(p_secret text, p_token uuid)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  r public.site_newsletter;
begin
  perform public.site_guard(p_secret);
  update public.site_newsletter
    set status = 'confirmed', confirmed_at = coalesce(confirmed_at, now()), unsubscribed_at = null
    where token = p_token
  returning * into r;
  if r.id is null then
    return jsonb_build_object('status', 'missing');
  end if;
  return jsonb_build_object('status', r.status, 'email', r.email, 'token', r.token);
end;
$function$;

create or replace function public.site_newsletter_unsubscribe(p_secret text, p_token uuid)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  r public.site_newsletter;
begin
  perform public.site_guard(p_secret);
  update public.site_newsletter
    set status = 'unsubscribed', unsubscribed_at = now()
    where token = p_token
  returning * into r;
  if r.id is null then
    return jsonb_build_object('status', 'missing');
  end if;
  return jsonb_build_object('status', r.status, 'email', r.email);
end;
$function$;

create or replace function public.site_newsletter_lookup(p_secret text, p_email text)
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare
  r public.site_newsletter;
begin
  perform public.site_guard(p_secret);
  select * into r from public.site_newsletter where email = lower(trim(p_email));
  if r.id is null then
    return jsonb_build_object('status', 'none');
  end if;
  return jsonb_build_object('status', r.status, 'token', r.token);
end;
$function$;

create or replace function public.site_newsletter_recipients(p_secret text)
returns table (email text, token uuid)
language plpgsql stable security definer set search_path to '' as $function$
begin
  perform public.site_guard(p_secret);
  return query
    select s.email, s.token from public.site_newsletter s
    where s.status = 'confirmed'
    order by s.confirmed_at nulls last, s.created_at;
end;
$function$;

-- 6. Meetings --------------------------------------------------------------------
create or replace function public.site_meeting_create(p_secret text, p jsonb)
returns uuid language plpgsql security definer set search_path to '' as $function$
declare
  new_id uuid;
  s timestamptz := (p->>'starts_at')::timestamptz;
  e timestamptz := (p->>'ends_at')::timestamptz;
  m text := coalesce(nullif(p->>'mode', ''), 'scheduled');
begin
  perform public.site_guard(p_secret);
  if m = 'scheduled' and exists (
    select 1 from public.site_meetings x
    where x.mode = 'scheduled'
      and x.status in ('requested', 'scheduled', 'dispatching', 'live')
      and tstzrange(x.starts_at, x.ends_at) && tstzrange(s, e)
  ) then
    raise exception 'slot_taken' using errcode = '23P01';
  end if;
  insert into public.site_meetings (name, email, phone, company, topic, notes, mode, starts_at, ends_at, timezone, status)
  values (
    left(p->>'name', 120),
    left(lower(p->>'email'), 200),
    left(p->>'phone', 40),
    left(p->>'company', 120),
    left(p->>'topic', 60),
    left(p->>'notes', 2000),
    m,
    s,
    e,
    left(p->>'timezone', 60),
    'requested'
  )
  returning id into new_id;
  return new_id;
end;
$function$;

create or replace function public.site_meeting_update(p_secret text, p_id uuid, p jsonb)
returns jsonb language plpgsql security definer set search_path to '' as $function$
declare
  r public.site_meetings;
begin
  perform public.site_guard(p_secret);
  update public.site_meetings set
    meet_url = coalesce(p->>'meet_url', meet_url),
    calendar_event_id = coalesce(p->>'calendar_event_id', calendar_event_id),
    tavus_conversation_id = coalesce(p->>'tavus_conversation_id', tavus_conversation_id),
    status = coalesce(p->>'status', status),
    transcript = coalesce(p->'transcript', transcript),
    updated_at = now()
  where id = p_id
  returning * into r;
  return to_jsonb(r);
end;
$function$;

create or replace function public.site_meetings_claim_due(p_secret text)
returns setof jsonb language plpgsql security definer set search_path to '' as $function$
begin
  perform public.site_guard(p_secret);
  return query
    update public.site_meetings
      set status = 'dispatching', updated_at = now()
      where status = 'scheduled'
        and meet_url is not null
        and starts_at <= now() + interval '2 minutes'
        and starts_at >= now() - interval '20 minutes'
    returning to_jsonb(site_meetings.*);
end;
$function$;

create or replace function public.site_meeting_by_conversation(p_secret text, p_conversation text)
returns jsonb language plpgsql stable security definer set search_path to '' as $function$
declare
  r public.site_meetings;
begin
  perform public.site_guard(p_secret);
  select * into r from public.site_meetings where tavus_conversation_id = p_conversation limit 1;
  return case when r.id is null then null else to_jsonb(r) end;
end;
$function$;

create or replace function public.site_meetings_taken(p_from timestamptz, p_to timestamptz)
returns table (starts_at timestamptz, ends_at timestamptz)
language sql stable security definer set search_path to '' as $function$
  select m.starts_at, m.ends_at
  from public.site_meetings m
  where m.mode = 'scheduled'
    and m.status in ('requested', 'scheduled', 'dispatching', 'live')
    and m.starts_at < p_to
    and m.ends_at > p_from
    and p_to - p_from <= interval '31 days';
$function$;

-- 7. Dispatch ticker (called every minute by pg_cron) ------------------------------
create or replace function public.site_dispatch_tick()
returns void language plpgsql security definer set search_path to '' as $function$
begin
  if exists (
    select 1 from public.site_meetings
    where status = 'scheduled'
      and meet_url is not null
      and starts_at <= now() + interval '2 minutes'
      and starts_at >= now() - interval '20 minutes'
  ) then
    perform net.http_post(
      url := 'https://www.spectrumweb.co/api/meetings/dispatch',
      body := '{}'::jsonb,
      headers := '{"Content-Type": "application/json"}'::jsonb,
      timeout_milliseconds := 8000
    );
  end if;
end;
$function$;

do $cron$
begin
  if exists (select 1 from cron.job where jobname = 'site-meetings-dispatch') then
    perform cron.unschedule('site-meetings-dispatch');
  end if;
  perform cron.schedule('site-meetings-dispatch', '* * * * *', 'select public.site_dispatch_tick()');
end;
$cron$;

-- 8. Grants (PostgREST roles) -------------------------------------------------------
-- Helpers: owner + service_role only (no anon/authenticated execute).
revoke all on function public.site_check(text) from anon, authenticated, public;
grant execute on function public.site_check(text) to service_role;
revoke all on function public.site_guard(text) from anon, authenticated, public;
grant execute on function public.site_guard(text) to service_role;
revoke all on function public.site_dispatch_tick() from anon, authenticated, public;
grant execute on function public.site_dispatch_tick() to service_role;

-- App RPCs: anon + authenticated + service_role.
revoke all on function public.site_contact_create(text, jsonb) from public;
grant execute on function public.site_contact_create(text, jsonb) to anon, authenticated, service_role;
revoke all on function public.site_subscribe(text, text, text) from public;
grant execute on function public.site_subscribe(text, text, text) to anon, authenticated, service_role;
revoke all on function public.site_newsletter_confirm(text, uuid) from public;
grant execute on function public.site_newsletter_confirm(text, uuid) to anon, authenticated, service_role;
revoke all on function public.site_newsletter_unsubscribe(text, uuid) from public;
grant execute on function public.site_newsletter_unsubscribe(text, uuid) to anon, authenticated, service_role;
revoke all on function public.site_newsletter_lookup(text, text) from public;
grant execute on function public.site_newsletter_lookup(text, text) to anon, authenticated, service_role;
revoke all on function public.site_newsletter_recipients(text) from public;
grant execute on function public.site_newsletter_recipients(text) to anon, authenticated, service_role;
revoke all on function public.site_meeting_create(text, jsonb) from public;
grant execute on function public.site_meeting_create(text, jsonb) to anon, authenticated, service_role;
revoke all on function public.site_meeting_update(text, uuid, jsonb) from public;
grant execute on function public.site_meeting_update(text, uuid, jsonb) to anon, authenticated, service_role;
revoke all on function public.site_meetings_claim_due(text) from public;
grant execute on function public.site_meetings_claim_due(text) to anon, authenticated, service_role;
revoke all on function public.site_meeting_by_conversation(text, text) from public;
grant execute on function public.site_meeting_by_conversation(text, text) to anon, authenticated, service_role;
revoke all on function public.site_meetings_taken(timestamptz, timestamptz) from public;
grant execute on function public.site_meetings_taken(timestamptz, timestamptz) to anon, authenticated, service_role;

-- 9. Reload PostgREST schema cache ----------------------------------------------------
notify pgrst, 'reload schema';
