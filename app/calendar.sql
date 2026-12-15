-- ============================================================
-- THE ONEA — 预约同步到手机日历（iPhone / Google 日历订阅）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf-compat.sql（_is_admin）。
--
-- 原理：后台生成一个只有你知道的私密链接，日历 app 订阅这个链接，
--       就会定时自动拉取 The ONEA 的预约（Edge Function「calendar」负责生成日历内容）。
--   · 已确认、待付定金、占用时间都会显示；取消的预约会自动从日历消失
--   · 链接泄露了可以在后台「重置链接」，旧链接立刻失效
-- ============================================================

create table if not exists public.onea_private (
  key   text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table public.onea_private enable row level security;
revoke all on public.onea_private from anon, authenticated;

-- 后台：取日历链接的密钥（第一次自动生成）
create or replace function public.cal_token(p_reset boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare t text;
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  if not p_reset then select value into t from public.onea_private where key = 'cal_token'; end if;
  if t is null then
    t := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');   -- 64 位随机密钥
    insert into public.onea_private (key, value) values ('cal_token', t)
      on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;
  return t;
end $$;
revoke all on function public.cal_token(boolean) from public, anon;
grant execute on function public.cal_token(boolean) to authenticated;
