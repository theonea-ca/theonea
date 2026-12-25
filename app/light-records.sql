-- ============================================================
-- THE ONEA — 光子 / 脱毛参数记录（2026-12-25）。重复运行也安全。
-- 只有后台管理员能读写；客人端没有任何权限。
-- ============================================================
create table if not exists public.client_light_records (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  treated_on  date not null,
  kind        text not null default 'patch' check (kind in ('patch','session')),   -- 光斑测试 / 正式护理
  service     text not null default 'ipl'   check (service in ('ipl','dpl')),
  area        text,
  phototype   smallint check (phototype between 1 and 6),                          -- 当天确认的分型
  fluence     numeric(5,1) check (fluence >= 0 and fluence <= 60),                 -- J/cm²
  reactions   text[] not null default '{}',                                        -- 即时反应
  followups   jsonb  not null default '[]',                                        -- 24–72 小时及之后的反馈
  data        jsonb  not null default '{}',                                        -- 脉宽、脉冲、冷却、色素 / 红区等
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists client_light_records_client on public.client_light_records (client_id, treated_on desc);
alter table public.client_light_records enable row level security;
revoke all on public.client_light_records from anon;
grant select, insert, update, delete on public.client_light_records to authenticated;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'client_light_records' and policyname = 'light_admin_all') then
    create policy light_admin_all on public.client_light_records for all to authenticated using (public._is_admin()) with check (public._is_admin());
  end if;
end $$;
notify pgrst, 'reload schema';
