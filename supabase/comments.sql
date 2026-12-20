-- Last Frame: reader comments, no login.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null check (char_length(slug) between 1 and 120),
  parent_id  uuid references public.comments(id) on delete cascade,
  author     text not null check (char_length(btrim(author)) between 1 and 40),
  body       text not null check (char_length(btrim(body)) between 1 and 1000),
  reviewer   text,                       -- set only by the editors, from the dashboard
  likes      integer not null default 0,
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists comments_slug_idx on public.comments (slug, created_at);

alter table public.comments enable row level security;

-- Anyone may read visible comments.
drop policy if exists "read visible" on public.comments;
create policy "read visible" on public.comments
  for select to anon using (hidden = false);

-- Anyone may add a plain comment. They cannot set likes, hidden or reviewer.
drop policy if exists "add comment" on public.comments;
create policy "add comment" on public.comments
  for insert to anon
  with check (hidden = false and likes = 0 and reviewer is null);

-- Flood guard: at most 6 comments per article per minute.
create or replace function public.comments_flood_guard() returns trigger
language plpgsql as $$
begin
  if (select count(*) from public.comments
      where slug = new.slug and created_at > now() - interval '1 minute') >= 6 then
    raise exception 'too many comments, try again in a minute';
  end if;
  return new;
end $$;

drop trigger if exists comments_flood on public.comments;
create trigger comments_flood before insert on public.comments
  for each row execute function public.comments_flood_guard();

-- Likes: a function, so readers never get update rights on the table.
create or replace function public.like_comment(comment_id uuid, delta integer)
returns integer language sql security definer set search_path = public as $$
  update public.comments
     set likes = greatest(0, likes + case when delta > 0 then 1 else -1 end)
   where id = comment_id and hidden = false
  returning likes;
$$;
revoke all on function public.like_comment(uuid, integer) from public;
grant execute on function public.like_comment(uuid, integer) to anon;
