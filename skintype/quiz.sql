-- ============================================================
-- THE ONEA Skin Personality · 护肤人格测试 — 匿名统计
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
--
-- 只记录：事件类型、人格结果、语言、一个随机的本次访问编号（关掉网页就失效）。
-- 不记录姓名、电话、邮箱、IP 或任何能识别个人的信息。
-- 网页只能“写入”，不能读取；只有你（后台管理员）能查看统计。
-- ============================================================

create table if not exists public.quiz_events (
  id      bigserial primary key,
  at      timestamptz not null default now(),
  event   text not null check (event in ('view','shared_view','start','complete','share_image','share_link','cta_next','cta_book')),
  ptype   text check (ptype is null or ptype in ('MIN','COL','SCI','HYD','EXP','FIX','RIT','FREE')),
  ptype2  text check (ptype2 is null or ptype2 in ('MIN','COL','SCI','HYD','EXP','FIX','RIT','FREE')),
  ref     text check (ref is null or length(ref) <= 20),
  lang    text check (lang is null or lang in ('zh','en')),
  sid     text check (sid is null or length(sid) <= 16)
);
alter table public.quiz_events enable row level security;

drop policy if exists quiz_events_insert on public.quiz_events;
create policy quiz_events_insert on public.quiz_events for insert to anon, authenticated with check (true);

drop policy if exists quiz_events_admin_read on public.quiz_events;
create policy quiz_events_admin_read on public.quiz_events for select to authenticated using (public._is_admin());

grant insert on public.quiz_events to anon, authenticated;
grant usage, select on sequence public.quiz_events_id_seq to anon, authenticated;
grant select on public.quiz_events to authenticated;

-- 查看统计：在 SQL Editor 里运行下面这段（不用改）
-- select event, count(*) from public.quiz_events group by event order by 2 desc;
-- select ptype, count(*) from public.quiz_events where event = 'complete' group by ptype order by 2 desc;
