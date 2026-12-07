-- ============================================================
-- THE ONEA — 护肤搭配提醒 Routine Review（护肤柜的附加信息）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql 和 shelf-request.sql。
--
-- 只加新的列和新的函数，不改动原来的 shelf_list / shelf_save：
--   · ingr_text      客人粘贴的成分表文字（选填）
--   · rx             是否医生开的处方：yes / no / unsure
--   · discomfort     用后是否有刺痛、发红、脱皮等不适
--   · actives_admin  你在后台改过的活性成分标签（null = 用系统自动识别）
-- 客人改动这几项后，这件产品会重新变成「待查看」。
-- 本季已提交后，客人不能再改（沿用原来的锁定规则）。
-- ============================================================

alter table public.shelf_items add column if not exists ingr_text text;
alter table public.shelf_items add column if not exists rx text;
alter table public.shelf_items add column if not exists discomfort boolean not null default false;
alter table public.shelf_items add column if not exists actives_admin text[];

do $$ begin
  alter table public.shelf_items add constraint shelf_items_rx_chk check (rx is null or rx in ('yes','no','unsure'));
exception when duplicate_object then null; end $$;

-- ---------- 客人：读取自己每件产品的附加信息 ----------
create or replace function public.shelf_extra_list(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true,
    'items', coalesce((select json_agg(json_build_object(
        'id', s.id, 'ingr_text', s.ingr_text, 'rx', s.rx, 'discomfort', s.discomfort, 'actives_admin', s.actives_admin))
      from public.shelf_items s where s.client_id = a.cid), '[]'::json));
end $$;

-- ---------- 客人：保存某一件的附加信息 ----------
-- p_extra: ingr_text, rx, discomfort
create or replace function public.shelf_extra_save(p_phone text, p_code text, p_id uuid, p_extra json)
returns json language plpgsql security definer set search_path = public as $$
declare a record; j jsonb := p_extra::jsonb; v_txt text; v_rx text; v_dis boolean; done uuid;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  v_txt := left(nullif(trim(coalesce(j->>'ingr_text','')),''), 8000);
  v_rx  := nullif(j->>'rx','');
  if v_rx is not null and v_rx not in ('yes','no','unsure') then v_rx := null; end if;
  v_dis := coalesce((j->>'discomfort')::boolean, false);
  update public.shelf_items set
    ingr_text = v_txt, rx = v_rx, discomfort = v_dis,
    updated_at = case when ingr_text is distinct from v_txt or rx is distinct from v_rx or discomfort is distinct from v_dis
                      then clock_timestamp() else updated_at end
  where id = p_id and client_id = a.cid
  returning id into done;
  if done is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  return json_build_object('ok', true);
exception when others then
  if sqlerrm like '%shelf_locked%' then return json_build_object('ok', false, 'error', 'locked'); end if;
  raise;
end $$;

-- ---------- 管理员名单：只有名单里的账号能改后台数据 ----------
-- 第一次运行时，会把当前所有 Supabase 登录账号加进名单（现在应该只有你一个）。
-- 运行后请到 Table Editor → app_admins 看一眼，确认只有你自己的账号。
-- 另外请在 Authentication 设置里关闭「Allow new users to sign up」。
create table if not exists public.app_admins (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.app_admins enable row level security;
insert into public.app_admins (user_id)
  select id from auth.users where not exists (select 1 from public.app_admins)
  on conflict do nothing;

create or replace function public._is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.role() = 'authenticated' and exists (select 1 from public.app_admins where user_id = auth.uid());
$$;
revoke all on function public._is_admin() from public, anon;
grant execute on function public._is_admin() to authenticated;

-- ---------- 后台：手动改活性成分标签（null = 恢复自动识别） ----------
create or replace function public.shelf_set_actives(p_id uuid, p_actives text[])
returns json language plpgsql security definer set search_path = public as $$
declare done uuid;
begin
  if not public._is_admin() then raise exception 'not_allowed'; end if;
  if p_actives is not null and exists (select 1 from unnest(p_actives) x
     where x not in ('retinoid','tretinoin','rxret','aha','bha','pha','vc','bpo','hq','scrub','spf')) then
    raise exception 'bad_active';
  end if;
  update public.shelf_items set actives_admin = p_actives where id = p_id returning id into done;
  if done is null then raise exception 'not_found'; end if;
  return json_build_object('ok', true);
end $$;

revoke all on function public.shelf_set_actives(uuid, text[]) from public, anon;
grant execute on function public.shelf_extra_list(text, text) to anon, authenticated;
grant execute on function public.shelf_extra_save(text, text, uuid, json) to anon, authenticated;
grant execute on function public.shelf_set_actives(uuid, text[]) to authenticated;
