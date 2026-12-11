-- ============================================================
-- THE ONEA — 护肤人格测试（app 版）结果保存
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql（用到 _shelf_auth 客人验证）。
--
-- 规则：
--   · 每位客人只保存一份结果；重新测试会覆盖上一次
--   · 客人只能通过「手机号 + 访问码」读写自己的结果
--   · 后台（登录的你）可以查看所有客人的结果
--   · 肤质 / 敏感程度只是客人自评；客人档案里你设的「肤质」「敏感程度」不会被自动改动
-- ============================================================

create table if not exists public.skin_quiz (
  client_id  uuid primary key references public.clients(id) on delete cascade,
  version    int  not null default 2,
  ptype      text not null check (ptype in ('MIN','COL','SCI','HYD','EXP','FIX','RIT','FREE')),
  ptype2     text check (ptype2 is null or ptype2 in ('MIN','COL','SCI','HYD','EXP','FIX','RIT','FREE')),
  dual       boolean not null default false,
  skin       text check (skin is null or skin in ('dry','combo','oily','normal')),
  sens       text check (sens is null or sens in ('none','mild','moderate')),
  flush      int  check (flush is null or flush between 0 and 2),
  acne       int  check (acne is null or acne between 0 and 2),
  spf        int  check (spf is null or spf between 0 and 2),
  actives    text check (actives is null or actives in ('none','low','high','unsure')),
  answers    jsonb,
  lang       text check (lang is null or lang in ('zh','en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.skin_quiz enable row level security;
drop policy if exists skin_quiz_admin_read on public.skin_quiz;
create policy skin_quiz_admin_read on public.skin_quiz for select to authenticated using (true);
drop policy if exists skin_quiz_admin_delete on public.skin_quiz;
create policy skin_quiz_admin_delete on public.skin_quiz for delete to authenticated using (true);
grant select, delete on public.skin_quiz to authenticated;

-- ---------- 客人：读取自己的结果（没做过时 result 为 null） ----------
create or replace function public.skinquiz_get(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; r skin_quiz;
begin
  select * into a from _shelf_auth(p_phone, p_code);
  if a.err is not null then return json_build_object('ok', false, 'error', a.err); end if;
  select * into r from skin_quiz where client_id = a.cid;
  if not found then return json_build_object('ok', true, 'result', null); end if;
  return json_build_object('ok', true, 'result', json_build_object(
    'ptype', r.ptype, 'ptype2', r.ptype2, 'dual', r.dual, 'skin', r.skin, 'sens', r.sens,
    'flush', r.flush, 'acne', r.acne, 'spf', r.spf, 'actives', r.actives, 'at', r.updated_at));
end $$;

-- ---------- 客人：保存结果（再测一次会覆盖） ----------
create or replace function public.skinquiz_save(p_phone text, p_code text, p json)
returns json language plpgsql security definer set search_path = public as $$
declare a record;
begin
  select * into a from _shelf_auth(p_phone, p_code);
  if a.err is not null then return json_build_object('ok', false, 'error', a.err); end if;
  insert into skin_quiz (client_id, version, ptype, ptype2, dual, skin, sens, flush, acne, spf, actives, answers, lang, updated_at)
  values (a.cid, coalesce((p->>'version')::int, 2), p->>'ptype', nullif(p->>'ptype2', ''), coalesce((p->>'dual')::boolean, false),
          nullif(p->>'skin', ''), nullif(p->>'sens', ''), (p->>'flush')::int, (p->>'acne')::int, (p->>'spf')::int,
          nullif(p->>'actives', ''), (p->'answers')::jsonb, nullif(p->>'lang', ''), now())
  on conflict (client_id) do update set
    version = excluded.version, ptype = excluded.ptype, ptype2 = excluded.ptype2, dual = excluded.dual,
    skin = excluded.skin, sens = excluded.sens, flush = excluded.flush, acne = excluded.acne, spf = excluded.spf,
    actives = excluded.actives, answers = excluded.answers, lang = excluded.lang, updated_at = now();
  return json_build_object('ok', true);
exception when check_violation or invalid_text_representation then
  return json_build_object('ok', false, 'error', 'bad_data');
end $$;

revoke all on function public.skinquiz_get(text, text) from public;
revoke all on function public.skinquiz_save(text, text, json) from public;
grant execute on function public.skinquiz_get(text, text) to anon, authenticated;
grant execute on function public.skinquiz_save(text, text, json) to anon, authenticated;
