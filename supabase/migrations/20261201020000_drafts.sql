-- 2026-12-01 (작가): 임시 보관함. 「게시」 전의 글·그림·사진은 여기(쓴 사람만 볼 수 있음)에 두고,
-- 「게시」하면 pages 에 올라가며 그 순간 알림이 간다(예전엔 자동 저장 때문에 2분 기다렸다).
create table public.page_drafts (
  family_id uuid not null references public.families on delete cascade,
  id text not null,
  author_id text not null check (author_id in ('dad', 'mom')),
  child_id text not null,
  date date not null,
  page jsonb not null check (pg_column_size(page) < 4000000),
  updated_at timestamptz not null default now(),
  primary key (family_id, id)
);
create index on public.page_drafts (family_id, author_id);

alter table public.page_drafts enable row level security;
revoke all on public.page_drafts from anon, authenticated;
grant select, insert, update, delete on public.page_drafts to authenticated;
-- Only the writer's own drafts: the other parent never sees an unpublished page.
create policy own_drafts on public.page_drafts for all to authenticated
  using (exists (select 1 from public.family_members fm
    where fm.user_id = auth.uid() and fm.family_id = page_drafts.family_id
      and fm.member_id = page_drafts.author_id and fm.role in ('owner', 'writer')))
  with check (exists (select 1 from public.family_members fm
    where fm.user_id = auth.uid() and fm.family_id = page_drafts.family_id
      and fm.member_id = page_drafts.author_id and fm.role in ('owner', 'writer')));

-- A page now reaches the table only when it is published: tell the family at once.
create or replace function public.queue_push_event() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'pages' then
    insert into public.push_events (family_id, kind, page_id, actor_id, due_at)
      values (new.family_id, 'page', new.id, new.author_id, now());
  elsif tg_table_name = 'comments' then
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

-- No more waiting for the writer to stop typing: send what is due.
create or replace function public.take_push_batch() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare result jsonb;
begin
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
