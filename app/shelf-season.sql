-- ============================================================
-- THE ONEA — Shelf Edit：本季日期 / 提前开通下一季 / 续季申请
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf-request.sql、shelf-v2.sql。
--
--   · 季末最后 21 天（shelfEditEarlyDays）新开通的，直接算下一季，当天就能用
--   · 本季已经有 Shelf Edit 的客人续下一季：下一季第一天自动接上
--   · 客人在 app 点「开启下一季」→ 记在 shelf_renewals，后台能看到
-- ============================================================

create or replace function public._season_key_on(p_day date)
returns text language sql immutable as $$
  select case
    when m = 12 then y || '-winter'
    when m <= 2 then (y - 1) || '-winter'
    when m <= 5 then y || '-spring'
    when m <= 8 then y || '-summer'
    else y || '-autumn' end
  from (select extract(month from p_day)::int as m, extract(year from p_day)::int as y) t;
$$;

create or replace function public._season_key_next()
returns text language sql stable set search_path = public as $$
  select case split_part(k, '-', 2)
    when 'winter' then (split_part(k, '-', 1)::int + 1) || '-spring'
    when 'spring' then split_part(k, '-', 1) || '-summer'
    when 'summer' then split_part(k, '-', 1) || '-autumn'
    else split_part(k, '-', 1) || '-winter' end
  from (select public._season_key_now() as k) t;
$$;

-- 这位客人现在用的 Shelf Edit：先看本季；本季没有，再看有没有提前开通的下一季
create or replace function public._shelf_edit_now(p_cid uuid)
returns public.shelf_edits language sql stable security definer set search_path = public as $$
  select * from public.shelf_edits
   where client_id = p_cid and status <> 'cancelled'
     and season_key in (public._season_key_now(), public._season_key_next())
   order by (season_key = public._season_key_now()) desc, visit_date desc limit 1;
$$;
revoke all on function public._shelf_edit_now(uuid) from public, anon, authenticated;

-- ---------- 续季申请 ----------
create table if not exists public.shelf_renewals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  season_key text not null,
  created_at timestamptz not null default now(),
  unique (client_id, season_key)
);
alter table public.shelf_renewals enable row level security;
drop policy if exists shelf_renewals_admin on public.shelf_renewals;
create policy shelf_renewals_admin on public.shelf_renewals for all to authenticated
  using (public._is_admin()) with check (public._is_admin());
revoke all on public.shelf_renewals from anon;
grant select, delete on public.shelf_renewals to authenticated;

-- 客人现在续，应该续到哪一季：本季已有 → 下一季；本季没有 → 本季，最后 21 天算下一季
create or replace function public._shelf_renew_key(p_cid uuid)
returns text language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from public.shelf_edits where client_id = p_cid and status <> 'cancelled' and season_key = public._season_key_now())
      then public._season_key_next()
    else public._season_key_on((now() at time zone 'America/Toronto')::date + 21) end;
$$;
revoke all on function public._shelf_renew_key(uuid) from public, anon, authenticated;

create or replace function public.shelf_renew_request(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; k text;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  k := public._shelf_renew_key(a.cid);
  if exists (select 1 from public.shelf_edits where client_id = a.cid and season_key = k and status <> 'cancelled') then
    return json_build_object('ok', false, 'error', 'already_open'); end if;
  insert into public.shelf_renewals (client_id, season_key) values (a.cid, k) on conflict do nothing;
  return json_build_object('ok', true, 'season_key', k);
end $$;
grant execute on function public.shelf_renew_request(text, text) to anon, authenticated;

-- 状态：多了 next（下一季已开通）/ past（以前做过）/ renew（已申请续季）
create or replace function public.shelf_edit_status(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  return json_build_object('ok', true, 'season', public._season_key_now(),
    'state', case when e.id is null then 'closed' when e.status = 'done' then 'done'
                  when e.submitted_at is not null then 'submitted' else 'open' end,
    'edit', case when e.id is null then null else row_to_json(e) end,
    'next', exists (select 1 from public.shelf_edits where client_id = a.cid and status <> 'cancelled' and season_key = public._season_key_next()),
    'past', exists (select 1 from public.shelf_edits where client_id = a.cid and status <> 'cancelled'
                     and season_key not in (public._season_key_now(), public._season_key_next())),
    'renew', exists (select 1 from public.shelf_renewals where client_id = a.cid and season_key = public._shelf_renew_key(a.cid)));
end $$;
grant execute on function public.shelf_edit_status(text, text) to anon, authenticated;
