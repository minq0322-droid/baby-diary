-- 2026-12-01 (작가): 새 글·댓글·좋아요가 생기면 다른 가족 기기에 푸시 알림을 보낸다.
-- 쓰는 중인 글은 알리지 않는다: 새 장은 2분 뒤, 그리고 90초 동안 손대지 않았을 때 한 번 알린다.
-- 댓글·좋아요는 바로 알린다. 같은 사람이 같은 장에 누른 좋아요는 하루 한 번만 알린다(인스타그램처럼).
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

-- One row per device. Removing the family membership removes its subscriptions.
create table public.push_subscriptions (
  endpoint text primary key check (endpoint ~ '^https://' and length(endpoint) < 1000),
  user_id uuid not null references public.family_members (user_id) on delete cascade,
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  new_pages boolean not null default true,
  comments boolean not null default true,
  likes boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.push_subscriptions (user_id);

create table public.push_events (
  id bigint generated always as identity primary key,
  family_id uuid not null references public.families on delete cascade,
  kind text not null check (kind in ('page', 'comment', 'like')),
  page_id text not null,
  actor_id text not null,
  comment_id text,
  due_at timestamptz not null,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.push_events (due_at) where sent_at is null;
create index on public.push_events (family_id, page_id, kind);

-- The function address is public (the app bundle already contains the project URL).
create table public.push_config (
  id boolean primary key default true check (id),
  function_url text not null
);
insert into public.push_config (function_url)
values ('https://ymtflfwojyqxgdezhtuz.supabase.co/functions/v1/push');

alter table public.push_subscriptions enable row level security;
alter table public.push_events enable row level security;
alter table public.push_config enable row level security;
revoke all on public.push_subscriptions, public.push_events, public.push_config
  from anon, authenticated;

-- Wakes the push function. pg_net is asynchronous, so a failure never blocks a save.
create function public.kick_push() returns void
language plpgsql security definer set search_path = '' as $$
declare target text;
begin
  select function_url into target from public.push_config;
  if target is null then return; end if;
  perform net.http_post(url := target, body := '{}'::jsonb);
end $$;

create function public.queue_push_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'pages' then
    insert into public.push_events (family_id, kind, page_id, actor_id, due_at)
      values (new.family_id, 'page', new.id, new.author_id, now() + interval '2 minutes');
    return new;
  end if;
  if tg_table_name = 'comments' then
    insert into public.push_events (family_id, kind, page_id, actor_id, comment_id, due_at)
      values (new.family_id, 'comment', new.page_id, new.author_id, new.id, now());
  else
    if exists (select 1 from public.push_events
        where family_id = new.family_id and kind = 'like' and page_id = new.page_id
          and actor_id = new.member_id and created_at > now() - interval '1 day') then
      return new;
    end if;
    insert into public.push_events (family_id, kind, page_id, actor_id, due_at)
      values (new.family_id, 'like', new.page_id, new.member_id, now());
  end if;
  perform public.kick_push();
  return new;
end $$;

create trigger push_new_page after insert on public.pages
  for each row execute function public.queue_push_event();
create trigger push_new_comment after insert on public.comments
  for each row execute function public.queue_push_event();
create trigger push_new_like after insert on public.reactions
  for each row execute function public.queue_push_event();

-- Called by the push function (service role only). Marks due events as sent and returns
-- everything needed to word them, plus the devices that want them.
create function public.take_push_batch() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
  -- Someone still writing: wait another minute (at most 15 minutes in total).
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
        and case t.kind when 'page' then s.new_pages when 'comment' then s.comments else s.likes end)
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

create function public.drop_push_device(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$$;

-- Device-side calls. Membership comes from the signed-in user, never from the client.
create function public.save_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text,
  p_new_pages boolean, p_comments boolean, p_likes boolean
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.family_members where user_id = auth.uid()) then
    raise exception 'not_granted';
  end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth, new_pages, comments, likes)
    values (p_endpoint, auth.uid(), p_p256dh, p_auth, p_new_pages, p_comments, p_likes)
    on conflict (endpoint) do update set user_id = excluded.user_id,
      p256dh = excluded.p256dh, auth = excluded.auth, new_pages = excluded.new_pages,
      comments = excluded.comments, likes = excluded.likes, updated_at = now();
end $$;

create function public.get_push_subscription(p_endpoint text)
returns table (new_pages boolean, comments boolean, likes boolean)
language sql stable security definer set search_path = '' as $$
  select new_pages, comments, likes from public.push_subscriptions
    where endpoint = p_endpoint and user_id = auth.uid();
$$;

create function public.delete_push_subscription(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
$$;

revoke all on function public.kick_push(), public.queue_push_event(), public.take_push_batch(),
  public.drop_push_device(text),
  public.save_push_subscription(text, text, text, boolean, boolean, boolean),
  public.get_push_subscription(text), public.delete_push_subscription(text)
  from public, anon, authenticated;
grant execute on function public.take_push_batch(), public.drop_push_device(text) to service_role;
grant execute on function
  public.save_push_subscription(text, text, text, boolean, boolean, boolean),
  public.get_push_subscription(text), public.delete_push_subscription(text)
  to authenticated;

-- Pages wait two minutes, so a cron tick sends them. It only wakes the function when
-- something is due, so an idle family costs nothing.
select cron.schedule('push-due-events', '* * * * *', $$
  select public.kick_push()
  where exists (select 1 from public.push_events where sent_at is null and due_at <= now())
$$);
