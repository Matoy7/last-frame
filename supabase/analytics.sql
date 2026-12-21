-- Last Frame: visitor statistics for the admin dashboard. No cookies, no IP addresses, no names.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- At the end the result shows your ANALYTICS_TOKEN once. Copy it into the admin's Cloudflare secrets.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.page_views (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  visitor_id  text not null check (char_length(visitor_id) between 8 and 64),
  session_id  text not null check (char_length(session_id) between 8 and 64),
  path        text not null check (char_length(path) between 1 and 200),
  slug        text check (slug is null or char_length(slug) <= 120),
  device      text not null check (device in ('mobile', 'tablet', 'desktop')),
  source      text not null default 'direct' check (char_length(source) <= 60)
);

create index if not exists page_views_time_idx on public.page_views (created_at desc);
create index if not exists page_views_visitor_idx on public.page_views (visitor_id, created_at);
create index if not exists page_views_slug_idx on public.page_views (slug, created_at);

alter table public.page_views enable row level security;

-- Readers' browsers may only add a view. Nobody can read the table with the public key.
drop policy if exists "add view" on public.page_views;
create policy "add view" on public.page_views for insert to anon with check (true);

-- Flood guard: at most 90 views a minute from one visitor id.
create or replace function public.page_views_flood_guard() returns trigger
language plpgsql as $$
begin
  if (select count(*) from public.page_views
      where visitor_id = new.visitor_id and created_at > now() - interval '1 minute') >= 90 then
    raise exception 'too many views';
  end if;
  return new;
end $$;
drop trigger if exists page_views_flood on public.page_views;
create trigger page_views_flood before insert on public.page_views
  for each row execute function public.page_views_flood_guard();

-- The dashboard's key. Only its hash is stored; the admin sends the real value.
create table if not exists public.analytics_admin (id boolean primary key default true check (id), token_hash text not null);
alter table public.analytics_admin enable row level security;  -- no policies: closed to the public key

-- The numbers for the dashboard, as one answer. Needs the token.
create or replace function public.admin_dashboard(token text, days integer default 30)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  since timestamptz;
  tz constant text := 'Asia/Jerusalem';
  result jsonb;
begin
  if not exists (select 1 from analytics_admin where token_hash = encode(digest(coalesce(token, ''), 'sha256'), 'hex')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  days := least(greatest(coalesce(days, 30), 1), 365);
  since := (date_trunc('day', now() at time zone tz) - make_interval(days => days - 1)) at time zone tz;

  with v as (select * from page_views where created_at >= since),
  first_seen as (select visitor_id, min(created_at) as first_at from page_views group by visitor_id),
  period_visitors as (select distinct visitor_id from v),
  daily as (
    select d::date as day,
      (select count(*) from v where (v.created_at at time zone tz)::date = d::date) as views,
      (select count(distinct visitor_id) from v where (v.created_at at time zone tz)::date = d::date) as visitors,
      (select count(*) from first_seen f where (f.first_at at time zone tz)::date = d::date) as new_visitors
    from generate_series((since at time zone tz)::date, (now() at time zone tz)::date, interval '1 day') d
  )
  select jsonb_build_object(
    'days', days,
    'since', since,
    'now_online', (select count(distinct visitor_id) from page_views where created_at > now() - interval '5 minutes'),
    'views', (select count(*) from v),
    'visitors', (select count(*) from period_visitors),
    'new_visitors', (select count(*) from first_seen f join period_visitors p using (visitor_id) where f.first_at >= since),
    'sessions', (select count(distinct session_id) from v),
    'today', jsonb_build_object(
      'views', (select count(*) from page_views where (created_at at time zone tz)::date = (now() at time zone tz)::date),
      'visitors', (select count(distinct visitor_id) from page_views where (created_at at time zone tz)::date = (now() at time zone tz)::date)),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'views', views, 'visitors', visitors, 'new', new_visitors) order by day), '[]') from daily),
    'devices', (select coalesce(jsonb_object_agg(device, n), '{}') from (select device, count(distinct visitor_id) n from v group by device) x),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('source', source, 'visitors', n) order by n desc), '[]')
                from (select source, count(distinct visitor_id) n from v group by source order by n desc limit 10) x),
    'pages', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'path', path, 'views', views, 'visitors', visitors) order by views desc), '[]')
              from (select slug, min(path) path, count(*) views, count(distinct visitor_id) visitors
                    from v where slug is not null group by slug order by count(*) desc limit 40) x),
    'other_pages', (select coalesce(jsonb_agg(jsonb_build_object('path', path, 'views', n) order by n desc), '[]')
                    from (select path, count(*) n from v where slug is null group by path order by n desc limit 10) x),
    'comments_today', (select count(*) from comments where created_at >= now() - interval '24 hours'),
    'comments_period', (select count(*) from comments where created_at >= since),
    'comments_total', (select count(*) from comments where hidden = false),
    'latest_comments', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'slug', slug, 'author', author, 'body', body, 'reply', parent_id is not null, 'hidden', hidden, 'at', created_at) order by created_at desc), '[]')
                        from (select * from comments order by created_at desc limit 20) c)
  ) into result;
  return result;
end $$;

revoke all on function public.admin_dashboard(text, integer) from public;
grant execute on function public.admin_dashboard(text, integer) to anon;

-- Create (or replace) the dashboard token. The result is the token: copy it now, it is not shown again.
with t as (select encode(extensions.gen_random_bytes(24), 'hex') as tok),
saved as (
  insert into public.analytics_admin (id, token_hash)
  select true, encode(extensions.digest(tok, 'sha256'), 'hex') from t
  on conflict (id) do update set token_hash = excluded.token_hash
  returning 1
)
select tok as "ANALYTICS_TOKEN - copy this value" from t, saved;
