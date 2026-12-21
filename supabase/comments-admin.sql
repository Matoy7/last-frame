-- Last Frame: the admin's comments screen (list and delete).
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Needs analytics.sql to have been run before (it uses the same dashboard token). Does NOT create a new token.

create or replace function public.admin_delete_comment(token text, comment_id uuid)
returns integer language plpgsql security definer set search_path = public, extensions as $$
declare
  removed integer;
begin
  if not exists (select 1 from analytics_admin where token_hash = encode(digest(coalesce(token, ''), 'sha256'), 'hex')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  -- Replies to the comment go with it (parent_id is on delete cascade).
  delete from comments where id = comment_id;
  get diagnostics removed = row_count;
  return removed;
end $$;

revoke all on function public.admin_delete_comment(text, uuid) from public;
grant execute on function public.admin_delete_comment(text, uuid) to anon;

-- All comments, newest first (up to 1000), for the admin's comments screen.
create or replace function public.admin_comments(token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from analytics_admin where token_hash = encode(digest(coalesce(token, ''), 'sha256'), 'hex')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'parent_id', parent_id, 'slug', slug, 'author', author, 'body', body,
      'likes', likes, 'hidden', hidden, 'at', created_at) order by created_at desc), '[]')
    from (select * from comments order by created_at desc limit 1000) c);
end $$;

revoke all on function public.admin_comments(text) from public;
grant execute on function public.admin_comments(text) to anon;
