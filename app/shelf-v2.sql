-- ============================================================
-- THE ONEA — Shelf Edit 改版：停用 / 替换新产品 / 不适说明
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql、shelf-request.sql、shelf-compat.sql。
--
-- 新规则：
--   · 提交后，客人仍可以把某件产品标为「不用了」（或改回在用）
--   · 标为不用了的产品，可以换成一件新产品；每季最多换 5 件
--   · 新换的产品会变成「待查看」，你在 5 个工作日内回复
--   · 用后不适可以写明哪里不舒服
--   · 续订下一季时，上一季的产品都还在，客人在原来的基础上修改
--   · 后台成分标签多了：香精/致敏香料、精油、常见致敏防腐剂、可能致痘成分
-- ============================================================

alter table public.shelf_items add column if not exists discomfort_note text;
alter table public.shelf_items add column if not exists stopped_at timestamptz;
alter table public.shelf_items add column if not exists swap_for uuid references public.shelf_items(id) on delete set null;
alter table public.shelf_items add column if not exists swap_season text;
alter table public.shelf_items add column if not exists swap_at timestamptz;

-- ---------- 锁定规则：加一个「内部放行」，只给下面的停用 / 替换函数用 ----------
create or replace function public._shelf_items_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare e public.shelf_edits; cid uuid := coalesce(new.client_id, old.client_id);
begin
  if coalesce(auth.role(), '') <> 'anon' then return coalesce(new, old); end if;
  if current_setting('onea.shelf_bypass', true) = '1' then return coalesce(new, old); end if;
  e := public._shelf_edit_now(cid);
  if e.id is null or e.status <> 'booked' or e.submitted_at is not null then
    raise exception 'shelf_locked';
  end if;
  return coalesce(new, old);
end $$;

-- ---------- 客人：读取附加信息（多了不适说明、停用、替换） ----------
create or replace function public.shelf_extra_list(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true,
    'swaps_used', (select count(*) from public.shelf_items where client_id = a.cid and swap_season = public._season_key_now()),
    'items', coalesce((select json_agg(json_build_object(
        'id', s.id, 'ingr_text', s.ingr_text, 'rx', s.rx, 'discomfort', s.discomfort, 'discomfort_note', s.discomfort_note,
        'actives_admin', s.actives_admin, 'stopped_at', s.stopped_at, 'swap_for', s.swap_for, 'swap_season', s.swap_season, 'swap_at', s.swap_at))
      from public.shelf_items s where s.client_id = a.cid), '[]'::json));
end $$;

-- ---------- 客人：保存附加信息（多了不适说明） ----------
create or replace function public.shelf_extra_save(p_phone text, p_code text, p_id uuid, p_extra json)
returns json language plpgsql security definer set search_path = public as $$
declare a record; j jsonb := p_extra::jsonb; v_txt text; v_rx text; v_dis boolean; v_dn text; done uuid;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  v_txt := left(nullif(trim(coalesce(j->>'ingr_text','')),''), 8000);
  v_rx  := nullif(j->>'rx','');
  if v_rx is not null and v_rx not in ('yes','no','unsure') then v_rx := null; end if;
  v_dis := coalesce((j->>'discomfort')::boolean, false);
  v_dn  := case when v_dis then left(nullif(trim(coalesce(j->>'discomfort_note','')),''), 500) end;
  update public.shelf_items set
    ingr_text = v_txt, rx = v_rx, discomfort = v_dis, discomfort_note = v_dn,
    updated_at = case when ingr_text is distinct from v_txt or rx is distinct from v_rx or discomfort is distinct from v_dis
                        or discomfort_note is distinct from v_dn
                      then clock_timestamp() else updated_at end
  where id = p_id and client_id = a.cid
  returning id into done;
  if done is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  return json_build_object('ok', true);
exception when others then
  if sqlerrm like '%shelf_locked%' then return json_build_object('ok', false, 'error', 'locked'); end if;
  raise;
end $$;

-- ---------- 客人：标为「不用了」/ 改回在用（本季开通后都可以，提交后也可以） ----------
create or replace function public.shelf_set_stopped(p_phone text, p_code text, p_id uuid, p_stopped boolean)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; done uuid;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.id is null then return json_build_object('ok', false, 'error', 'not_open'); end if;
  if not p_stopped and exists (select 1 from public.shelf_items where swap_for = p_id) then
    return json_build_object('ok', false, 'error', 'replaced');
  end if;
  perform set_config('onea.shelf_bypass', '1', true);
  update public.shelf_items set stopped_at = case when p_stopped then coalesce(stopped_at, now()) else null end
   where id = p_id and client_id = a.cid returning id into done;
  perform set_config('onea.shelf_bypass', '0', true);
  if done is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  return json_build_object('ok', true);
end $$;

-- ---------- 客人：把一件「不用了」的产品换成新产品（提交后，每季最多 5 件） ----------
create or replace function public.shelf_swap_add(p_phone text, p_code text, p_replaces uuid, p_item json)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; j jsonb := p_item::jsonb; nm text; new_id uuid; used int; v_rx text; v_dis boolean;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.id is null or e.submitted_at is null then return json_build_object('ok', false, 'error', 'not_submitted'); end if;
  if not exists (select 1 from public.shelf_items where id = p_replaces and client_id = a.cid and stopped_at is not null) then
    return json_build_object('ok', false, 'error', 'not_stopped');
  end if;
  if exists (select 1 from public.shelf_items where swap_for = p_replaces) then
    return json_build_object('ok', false, 'error', 'already_replaced');
  end if;
  select count(*) into used from public.shelf_items where client_id = a.cid and swap_season = public._season_key_now();
  if used >= 5 then return json_build_object('ok', false, 'error', 'swap_limit'); end if;

  nm := left(trim(coalesce(j->>'name','')), 120);
  if nm = '' then return json_build_object('ok', false, 'error', 'name_required'); end if;
  begin
    perform public._shelf_img(j->>'thumb', 40000), public._shelf_img(j->>'front', 400000), public._shelf_img(j->>'ingredients', 400000);
  exception when others then
    return json_build_object('ok', false, 'error', 'photo_too_big');
  end;
  v_rx := nullif(j->>'rx',''); if v_rx is not null and v_rx not in ('yes','no','unsure') then v_rx := null; end if;
  v_dis := coalesce((j->>'discomfort')::boolean, false);

  perform set_config('onea.shelf_bypass', '1', true);
  insert into public.shelf_items (client_id, name, brand, category, usage, opened, note, thumb,
                                  ingr_text, rx, discomfort, discomfort_note, swap_for, swap_season, swap_at)
  values (a.cid, nm, left(nullif(trim(j->>'brand'),''),120), left(nullif(j->>'category',''),40),
          left(nullif(j->>'usage',''),40), nullif(j->>'opened','')::date,
          left(nullif(trim(j->>'note'),''),1000), nullif(j->>'thumb',''),
          left(nullif(trim(coalesce(j->>'ingr_text','')),''), 8000), v_rx, v_dis,
          case when v_dis then left(nullif(trim(coalesce(j->>'discomfort_note','')),''), 500) end,
          p_replaces, public._season_key_now(), now())
  returning id into new_id;
  insert into public.shelf_photos (item_id, front, ingredients)
  values (new_id, nullif(j->>'front',''), nullif(j->>'ingredients',''));
  perform set_config('onea.shelf_bypass', '0', true);
  return json_build_object('ok', true, 'id', new_id, 'swaps_used', used + 1);
end $$;

-- ---------- 后台成分标签：加上致敏 / 致痘类别 ----------
create or replace function public.shelf_set_actives(p_id uuid, p_actives text[])
returns json language plpgsql security definer set search_path = public as $$
declare done uuid;
begin
  if not public._is_admin() then raise exception 'not_allowed'; end if;
  if p_actives is not null and exists (select 1 from unnest(p_actives) x
     where x not in ('retinoid','tretinoin','rxret','aha','bha','pha','vc','bpo','hq','scrub','spf','fragrance','eoil','preserv','comedo')) then
    raise exception 'bad_active';
  end if;
  update public.shelf_items set actives_admin = p_actives where id = p_id returning id into done;
  if done is null then raise exception 'not_found'; end if;
  return json_build_object('ok', true);
end $$;
revoke all on function public.shelf_set_actives(uuid, text[]) from public, anon;
grant execute on function public.shelf_set_actives(uuid, text[]) to authenticated;

grant execute on function public.shelf_extra_list(text, text) to anon, authenticated;
grant execute on function public.shelf_extra_save(text, text, uuid, json) to anon, authenticated;
grant execute on function public.shelf_set_stopped(text, text, uuid, boolean) to anon, authenticated;
grant execute on function public.shelf_swap_add(text, text, uuid, json) to anon, authenticated;
