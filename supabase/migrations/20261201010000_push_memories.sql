-- 2026-12-01 (작가): 「1년 전 오늘」 아침 알림. 매일 08:30(서울)에 1년 전 같은 날 쓴 장이 있으면
-- 가족 모두에게 한 번 알린다(쓴 사람도 받는다). 설정 › 알림에서 따로 끌 수 있다.
alter table public.push_subscriptions add column memories boolean not null default true;

alter table public.push_events drop constraint push_events_kind_check;
alter table public.push_events add constraint push_events_kind_check
  check (kind in ('page', 'comment', 'like', 'memory'));

-- p_memories has a default, so devices on the previous app version keep working.
drop function public.save_push_subscription(text, text, text, boolean, boolean, boolean);
create function public.save_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text,
  p_new_pages boolean, p_comments boolean, p_likes boolean, p_memories boolean default true
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.family_members where user_id = auth.uid()) then
    raise exception 'not_granted';
  end if;
  insert into public.push_subscriptions
      (endpoint, user_id, p256dh, auth, new_pages, comments, likes, memories)
    values (p_endpoint, auth.uid(), p_p256dh, p_auth, p_new_pages, p_comments, p_likes, p_memories)
    on conflict (endpoint) do update set user_id = excluded.user_id,
      p256dh = excluded.p256dh, auth = excluded.auth, new_pages = excluded.new_pages,
      comments = excluded.comments, likes = excluded.likes, memories = excluded.memories,
      updated_at = now();
end $$;

drop function public.get_push_subscription(text);
create function public.get_push_subscription(p_endpoint text)
returns table (new_pages boolean, comments boolean, likes boolean, memories boolean)
language sql stable security definer set search_path = '' as $$
  select new_pages, comments, likes, memories from public.push_subscriptions
    where endpoint = p_endpoint and user_id = auth.uid();
$$;

revoke all on function
  public.save_push_subscription(text, text, text, boolean, boolean, boolean, boolean),
  public.get_push_subscription(text)
  from public, anon;
grant execute on function
  public.save_push_subscription(text, text, text, boolean, boolean, boolean, boolean),
  public.get_push_subscription(text)
  to authenticated;

-- One page per family: the last one written that day a year ago.
create function public.queue_memories() returns void
language plpgsql security definer set search_path = '' as $$
declare target date := (now() at time zone 'Asia/Seoul')::date - interval '1 year';
begin
  insert into public.push_events (family_id, kind, page_id, actor_id, due_at)
    select distinct on (p.family_id) p.family_id, 'memory', p.id, 'family', now()
    from public.pages p
    where p.date = target
      and (p.text <> '' or jsonb_array_length(p.drawing) > 0 or jsonb_array_length(p.photos) > 0)
    order by p.family_id, p.updated_at desc;
  if found then perform public.kick_push(); end if;
end $$;
revoke all on function public.queue_memories() from public, anon, authenticated;

-- 'family' is nobody's member id, so everyone gets memories.
create or replace function public.take_push_batch() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  update public.push_events e set due_at = now() + interval '1 minute'
    from public.pages p
    where e.sent_at is null and e.kind = 'page' and e.due_at <= now()
      and p.family_id = e.family_id and p.id = e.page_id
      and p.updated_at > now() - interval '90 seconds'
      and e.created_at > now() - interval '15 minutes';
  with taken as (
    update public.push_events set sent_at = now()
      where id in (select id from public.push_events
        where sent_at is null and due_at <= now()
        order by id limit 100 for update skip locked)
      returning *
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', t.id,
    'kind', t.kind,
    'pageId', t.page_id,
    'actor', coalesce(m.display_name, case t.actor_id when 'mom' then '엄마' else '아빠' end),
    'actorId', t.actor_id,
    'child', coalesce(nullif(c.nickname, ''), c.name),
    'date', p.date,
    'text', left(p.text, 300),
    'hasDrawing', jsonb_array_length(p.drawing) > 0,
    'photoCount', jsonb_array_length(p.photos),
    'comment', left(cm.content, 300),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object(
        'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb)
      from public.push_subscriptions s
      join public.family_members fm on fm.user_id = s.user_id
      where fm.family_id = t.family_id and fm.member_id <> t.actor_id
        and case t.kind when 'page' then s.new_pages when 'comment' then s.comments
          when 'like' then s.likes else s.memories end)
  ) order by t.id), '[]'::jsonb)
  into result
  from taken t
  join public.pages p on p.family_id = t.family_id and p.id = t.page_id
  left join public.children c on c.family_id = p.family_id and c.id = p.child_id
  left join public.members m on m.family_id = t.family_id and m.member_id = t.actor_id
  left join public.comments cm on cm.family_id = t.family_id and cm.id = t.comment_id;
  delete from public.push_events where sent_at < now() - interval '30 days';
  return result;
end $$;

-- 23:30 UTC = 08:30 in Seoul.
select cron.schedule('push-memories', '30 23 * * *', $$ select public.queue_memories() $$);
