-- ============================================================
-- THE ONEA — Shelf Edit 线上申请 / Request a Shelf Edit in the app
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql 和 perks.sql。
--
-- 流程：
--   客人在 app「护肤柜」页申请 → 记录为「处理中 booked」
--   你在后台点「已收款」→ 记下收款日，从这天起 5 天内完成
--   你发布标签和 Routine Card 后，把状态改成「已完成 done」
-- ============================================================

alter table public.shelf_edits add column if not exists requested_at timestamptz;
alter table public.shelf_edits add column if not exists paid_on date;

-- ---------- 客人：申请本季 Shelf Edit ----------
create or replace function public.shelf_edit_request(p_phone text, p_code text, p_member boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  a record;
  d date := (now() at time zone 'America/Toronto')::date;
  m int := extract(month from (now() at time zone 'America/Toronto'))::int;
  k text;
  y0 int;
  skey text;
  ex public.shelf_edits%rowtype;
  n int;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.err is not null then return json_build_object('ok', false, 'error', a.err); end if;

  select count(*) into n from public.shelf_items where client_id = a.cid;
  if n = 0 then return json_build_object('ok', false, 'error', 'empty_shelf'); end if;

  k := case when m = 12 or m <= 2 then 'winter' when m <= 5 then 'spring' when m <= 8 then 'summer' else 'autumn' end;
  y0 := extract(year from d)::int - case when k = 'winter' and m <> 12 then 1 else 0 end;
  skey := y0 || '-' || k;

  select * into ex from public.shelf_edits
   where client_id = a.cid and season_key = skey
   order by (status = 'cancelled') limit 1;

  if found and ex.status <> 'cancelled' then
    return json_build_object('ok', false, 'error', 'already', 'status', ex.status);
  end if;

  if found then
    update public.shelf_edits
       set status = 'booked', visit_date = d, requested_at = now(), paid_on = null,
           member_price = coalesce(p_member, false),
           price_cents = case when coalesce(p_member, false) then 2900 else 4900 end
     where id = ex.id
     returning * into ex;
  else
    insert into public.shelf_edits (client_id, season_key, visit_date, status, member_price, price_cents, requested_at)
    values (a.cid, skey, d, 'booked', coalesce(p_member, false),
            case when coalesce(p_member, false) then 2900 else 4900 end, now())
    returning * into ex;
  end if;

  return json_build_object('ok', true, 'edit', row_to_json(ex));
end $$;

revoke all on function public.shelf_edit_request(text, text, boolean) from public;
grant execute on function public.shelf_edit_request(text, text, boolean) to anon, authenticated;
