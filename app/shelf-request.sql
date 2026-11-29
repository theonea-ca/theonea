-- ============================================================
-- THE ONEA — Shelf Edit 开通 / 提交 / 锁定
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql 和 perks.sql。
--
-- 流程：
--   客人付款（微信 / e-Transfer）→ 你在后台点「开通本季」（建一条 shelf_edits，状态 booked）
--   客人在 app 上传最多 20 件产品 → 点「提交」后锁定，不能再增删改
--   从提交那天起 5 天内，你打标签、发布 Routine Card，把状态改成「已完成 done」
--   季度结束自动关闭：下个季度没有开通的客人，不能再上传
--   以前发布的建议和 Routine Card 一直能看
-- ============================================================

alter table public.shelf_edits add column if not exists paid_on date;
alter table public.shelf_edits add column if not exists submitted_at timestamptz;

-- ---------- 内部：当前季度（和 app 的 seasonOf 一致，例如 2026-winter） ----------
create or replace function public._season_key_now()
returns text language sql stable as $$
  select case
    when m = 12 then y || '-winter'
    when m <= 2 then (y - 1) || '-winter'
    when m <= 5 then y || '-spring'
    when m <= 8 then y || '-summer'
    else y || '-autumn' end
  from (select extract(month from (now() at time zone 'America/Toronto'))::int as m,
               extract(year  from (now() at time zone 'America/Toronto'))::int as y) t;
$$;

-- ---------- 内部：这位客人本季的 Shelf Edit（已取消的不算） ----------
create or replace function public._shelf_edit_now(p_cid uuid)
returns public.shelf_edits language sql stable security definer set search_path = public as $$
  select * from public.shelf_edits
   where client_id = p_cid and season_key = public._season_key_now() and status <> 'cancelled'
   order by visit_date desc limit 1;
$$;

-- ---------- 锁定：客人只有在「本季已开通、还没提交」时才能增删改产品 ----------
-- 后台（登录的你）和 SQL Editor 不受限制，可以照常打标签。
create or replace function public._shelf_items_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare e public.shelf_edits; cid uuid := coalesce(new.client_id, old.client_id);
begin
  -- 只限制客人（anon）；后台和 SQL Editor 不受限制
  if coalesce(auth.role(), '') <> 'anon' then return coalesce(new, old); end if;
  e := public._shelf_edit_now(cid);
  if e.id is null or e.status <> 'booked' or e.submitted_at is not null then
    raise exception 'shelf_locked';
  end if;
  return coalesce(new, old);
end $$;

drop trigger if exists shelf_items_guard on public.shelf_items;
create trigger shelf_items_guard before insert or update or delete on public.shelf_items
  for each row execute function public._shelf_items_guard();

-- ---------- 客人：本季状态 ----------
-- state: closed（没开通）/ open（已开通，可上传）/ submitted（已提交，等结果）/ done（已完成）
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
    'edit', case when e.id is null then null else row_to_json(e) end);
end $$;

-- ---------- 客人：提交（提交后锁定） ----------
create or replace function public.shelf_edit_submit(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; n int;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.id is null or e.status <> 'booked' then return json_build_object('ok', false, 'error', 'not_open'); end if;
  if e.submitted_at is not null then return json_build_object('ok', false, 'error', 'already'); end if;
  select count(*) into n from public.shelf_items where client_id = a.cid;
  if n = 0 then return json_build_object('ok', false, 'error', 'empty_shelf'); end if;
  update public.shelf_edits set submitted_at = now() where id = e.id returning * into e;
  return json_build_object('ok', true, 'state', 'submitted', 'edit', row_to_json(e));
end $$;

-- 上一版（app 内申请）如果运行过，把它移除
drop function if exists public.shelf_edit_request(text, text, boolean);

revoke all on function public._shelf_edit_now(uuid) from public, anon, authenticated;
grant execute on function public.shelf_edit_status(text, text) to anon, authenticated;
grant execute on function public.shelf_edit_submit(text, text) to anon, authenticated;
