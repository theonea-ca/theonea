-- ============================================================
-- THE ONEA — Shelf Edit 升级：季中回访 + 买前问一问
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql 和 shelf-request.sql。
--
-- 季中回访（每季一次）：
--   · 客人提交护肤柜满 28 天后，app 请她回答三个问题
--   · 你在后台看到回答，按需要调整 Routine Card
-- 买前问一问（每季 5 次）：
--   · 本季开通了 Shelf Edit 的客人，可以在买新产品前提交（照片 + 成分表）
--   · app 先用成分规则检查一遍，把结果存在 sys 里；你再回复建议
-- ============================================================

create table if not exists public.shelf_checkins (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  season_key text not null,
  feel       text not null check (feel in ('better','same','worse')),
  sore_ids   uuid[] not null default '{}',
  followed   text not null check (followed in ('mostly','partly','rarely')),
  note       text,
  created_at timestamptz not null default now(),
  seen_at    timestamptz,
  unique (client_id, season_key)
);

create table if not exists public.shelf_asks (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  season_key  text not null,
  name        text not null,
  brand       text,
  category    text,
  usage       text,
  ingr_text   text,
  note        text,
  thumb       text,
  front       text,
  ingredients text,
  sys         jsonb,
  verdict     text check (verdict is null or verdict in ('good','skip','dup','avoid')),
  reply_zh    text,
  reply_en    text,
  created_at  timestamptz not null default now(),
  replied_at  timestamptz
);
create index if not exists shelf_asks_client_idx on public.shelf_asks (client_id, created_at);

alter table public.shelf_checkins enable row level security;
alter table public.shelf_asks     enable row level security;
-- 后台（已登录的你）：读、改、删；客人只能通过下面的函数读写自己的
drop policy if exists shelf_checkins_admin on public.shelf_checkins;
create policy shelf_checkins_admin on public.shelf_checkins for all to authenticated using (true) with check (true);
drop policy if exists shelf_asks_admin on public.shelf_asks;
create policy shelf_asks_admin on public.shelf_asks for all to authenticated using (true) with check (true);
grant select, update, delete on public.shelf_checkins to authenticated;
grant select, update, delete on public.shelf_asks to authenticated;

-- ---------- 客人：本季的回访和买前问一问 ----------
create or replace function public.shelf_plus_status(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; sk text := public._season_key_now(); ck public.shelf_checkins; due date; used int;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.submitted_at is not null then due := (e.submitted_at at time zone 'America/Toronto')::date + 28; end if;
  select * into ck from public.shelf_checkins where client_id = a.cid and season_key = sk;
  select count(*) into used from public.shelf_asks where client_id = a.cid and season_key = sk;
  return json_build_object('ok', true, 'season', sk,
    'checkin_due', due,
    'checkin', case when ck.id is null then null else json_build_object('feel', ck.feel, 'sore_ids', ck.sore_ids, 'followed', ck.followed, 'note', ck.note, 'at', ck.created_at) end,
    'asks_open', e.id is not null, 'asks_used', used, 'asks_limit', 5,
    'asks', coalesce((select json_agg(json_build_object('id', q.id, 'season_key', q.season_key, 'name', q.name, 'brand', q.brand, 'category', q.category,
        'usage', q.usage, 'thumb', q.thumb, 'sys', q.sys, 'verdict', q.verdict, 'reply_zh', q.reply_zh, 'reply_en', q.reply_en,
        'created_at', q.created_at, 'replied_at', q.replied_at) order by q.created_at desc)
      from public.shelf_asks q where q.client_id = a.cid and q.created_at > now() - interval '1 year'), '[]'::json));
end $$;

-- ---------- 客人：提交季中回访（每季一次，提交护肤柜满 28 天后） ----------
create or replace function public.shelf_checkin_save(p_phone text, p_code text, p json)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; sk text := public._season_key_now();
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.submitted_at is null or (now() at time zone 'America/Toronto')::date < (e.submitted_at at time zone 'America/Toronto')::date + 28 then
    return json_build_object('ok', false, 'error', 'not_due'); end if;
  if exists (select 1 from public.shelf_checkins where client_id = a.cid and season_key = sk) then
    return json_build_object('ok', false, 'error', 'already'); end if;
  insert into public.shelf_checkins (client_id, season_key, feel, sore_ids, followed, note)
  values (a.cid, sk, p->>'feel',
          coalesce((select array_agg(x::uuid) from json_array_elements_text(coalesce(p->'sore_ids', '[]'::json)) x
                    where exists (select 1 from public.shelf_items s where s.id = x::uuid and s.client_id = a.cid)), '{}'),
          p->>'followed', left(nullif(trim(p->>'note'), ''), 1000));
  return json_build_object('ok', true);
exception when check_violation or not_null_violation or invalid_text_representation then
  return json_build_object('ok', false, 'error', 'bad_data');
end $$;

-- ---------- 客人：提交买前问一问（本季开通了 Shelf Edit，每季 5 次） ----------
create or replace function public.shelf_ask_save(p_phone text, p_code text, p json)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; sk text := public._season_key_now(); n int; nid uuid;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.id is null then return json_build_object('ok', false, 'error', 'not_open'); end if;
  select count(*) into n from public.shelf_asks where client_id = a.cid and season_key = sk;
  if n >= 5 then return json_build_object('ok', false, 'error', 'ask_limit'); end if;
  if nullif(trim(p->>'name'), '') is null then return json_build_object('ok', false, 'error', 'name_required'); end if;
  insert into public.shelf_asks (client_id, season_key, name, brand, category, usage, ingr_text, note, thumb, front, ingredients, sys)
  values (a.cid, sk, left(trim(p->>'name'), 120), left(nullif(trim(p->>'brand'), ''), 120), nullif(p->>'category', ''), nullif(p->>'usage', ''),
          left(nullif(trim(p->>'ingr_text'), ''), 8000), left(nullif(trim(p->>'note'), ''), 1000),
          public._shelf_img(p->>'thumb', 40000), public._shelf_img(p->>'front', 400000), public._shelf_img(p->>'ingredients', 400000),
          case when json_typeof(p->'sys') = 'object' then (p->'sys')::jsonb else null end)
  returning id into nid;
  return json_build_object('ok', true, 'id', nid);
exception when raise_exception then
  return json_build_object('ok', false, 'error', 'photo_too_big');
end $$;

revoke all on function public.shelf_plus_status(text, text) from public;
revoke all on function public.shelf_checkin_save(text, text, json) from public;
revoke all on function public.shelf_ask_save(text, text, json) from public;
grant execute on function public.shelf_plus_status(text, text) to anon, authenticated;
grant execute on function public.shelf_checkin_save(text, text, json) to anon, authenticated;
grant execute on function public.shelf_ask_save(text, text, json) to anon, authenticated;
