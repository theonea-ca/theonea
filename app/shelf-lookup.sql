-- ============================================================
-- THE ONEA — 自动查找成分表（共享成分表库 + 来源记录）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql、shelf-request.sql、shelf-compat.sql。
--
-- 顺序：客人拍了成分表 → 读照片；没拍 → 先看共享库（免费）→ 再上网查（每季每人 20 次）→ 都没有才请客人补
-- · ingr_library：查到过的产品成分表，下一位客人有同一款直接用
-- · shelf_ingr_src：每件产品的成分表从哪里来（网页来源 / 没查到）
-- · 网上查找只用品牌官网和零售网站，并记下来源链接，你在后台可以核对
-- ============================================================

create table if not exists public.ingr_library (
  key          text primary key,            -- 品牌 + 产品名（小写、去空格）
  brand        text,
  name         text,
  ingredients  text not null,
  source_url   text,
  source_title text,
  note         text,                         -- 例如「美国版配方」
  hits         int not null default 0,
  created_at   timestamptz not null default now()
);
create table if not exists public.shelf_ingr_src (
  item_id      uuid primary key references public.shelf_items(id) on delete cascade,
  kind         text not null check (kind in ('web','library','notfound')),
  url          text,
  title        text,
  note         text,
  created_at   timestamptz not null default now()
);
create table if not exists public.shelf_lookups (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  season_key text not null,
  created_at timestamptz not null default now()
);
create index if not exists shelf_lookups_client_idx on public.shelf_lookups (client_id, season_key);

alter table public.ingr_library   enable row level security;
alter table public.shelf_ingr_src enable row level security;
alter table public.shelf_lookups  enable row level security;
drop policy if exists ingr_library_admin on public.ingr_library;
create policy ingr_library_admin on public.ingr_library for all to authenticated using (true) with check (true);
drop policy if exists shelf_ingr_src_admin on public.shelf_ingr_src;
create policy shelf_ingr_src_admin on public.shelf_ingr_src for all to authenticated using (true) with check (true);
drop policy if exists shelf_lookups_admin on public.shelf_lookups;
create policy shelf_lookups_admin on public.shelf_lookups for select to authenticated using (true);
grant select, insert, update, delete on public.ingr_library, public.shelf_ingr_src to authenticated;
grant select on public.shelf_lookups to authenticated;

-- ---------- 客人：自己产品的成分表来源 ----------
create or replace function public.shelf_ingr_sources(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true, 'left', greatest(0, 20 - (select count(*) from public.shelf_lookups where client_id = a.cid and season_key = public._season_key_now())),
    'items', coalesce((select json_agg(json_build_object('item_id', s.item_id, 'kind', s.kind, 'url', s.url, 'title', s.title, 'note', s.note))
      from public.shelf_ingr_src s join public.shelf_items i on i.id = s.item_id where i.client_id = a.cid), '[]'::json));
end $$;

-- ---------- Edge Function 专用：验证客人（本季开通了 Shelf Edit） ----------
create or replace function public.shelf_lookup_auth(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.id is null then return json_build_object('ok', false, 'error', 'not_open'); end if;
  return json_build_object('ok', true, 'cid', a.cid);
end $$;

-- ---------- Edge Function 专用：扣一次上网查找（每季每人 20 次；失败时函数会删掉这条记录） ----------
create or replace function public.shelf_lookup_take(p_cid uuid)
returns json language plpgsql security definer set search_path = public as $$
declare sk text := public._season_key_now(); used int; nid uuid;
begin
  perform pg_advisory_xact_lock(hashtext('shelf_lookup' || p_cid::text));
  select count(*) into used from public.shelf_lookups where client_id = p_cid and season_key = sk;
  if used >= 20 then return json_build_object('ok', false, 'error', 'lookup_limit', 'left', 0); end if;
  insert into public.shelf_lookups (client_id, season_key) values (p_cid, sk) returning id into nid;
  return json_build_object('ok', true, 'id', nid, 'left', 20 - used - 1);
end $$;

revoke all on function public.shelf_ingr_sources(text, text) from public;
revoke all on function public.shelf_lookup_auth(text, text) from public, anon, authenticated;
revoke all on function public.shelf_lookup_take(uuid) from public, anon, authenticated;
grant execute on function public.shelf_ingr_sources(text, text) to anon, authenticated;
grant execute on function public.shelf_lookup_auth(text, text) to service_role;
grant execute on function public.shelf_lookup_take(uuid) to service_role;
