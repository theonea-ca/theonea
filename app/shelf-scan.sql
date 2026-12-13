-- ============================================================
-- THE ONEA — 拍照识别护肤品（AI）：次数记录
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql 和 shelf-request.sql。
--
-- · 本季开通了 Shelf Edit 的客人可以用，每季每人最多 25 张照片
-- · 识别由 Edge Function「shelf-scan」调用 Claude 完成；API 密钥在 Supabase Secrets（ANTHROPIC_API_KEY）
-- · 这里只记录用了几张，不保存照片
-- ============================================================

create table if not exists public.shelf_scans (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  season_key text not null,
  photos     int  not null check (photos between 1 and 3),
  mode       text not null check (mode in ('shelf','item')),
  created_at timestamptz not null default now()
);
create index if not exists shelf_scans_client_idx on public.shelf_scans (client_id, season_key);
alter table public.shelf_scans enable row level security;
drop policy if exists shelf_scans_admin_read on public.shelf_scans;
create policy shelf_scans_admin_read on public.shelf_scans for select to authenticated using (true);
grant select on public.shelf_scans to authenticated;

-- ---------- 客人：本季还能识别几张 ----------
create or replace function public.shelf_scan_left(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; used int;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  select coalesce(sum(photos), 0) into used from public.shelf_scans where client_id = a.cid and season_key = public._season_key_now();
  return json_build_object('ok', true, 'open', e.id is not null, 'used', used, 'limit', 25);
end $$;

-- ---------- Edge Function 专用：验证客人 + 扣次数（失败时函数会删掉这条记录） ----------
create or replace function public.shelf_scan_take(p_phone text, p_code text, p_n int, p_mode text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; sk text := public._season_key_now(); used int; nid uuid;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.id is null then return json_build_object('ok', false, 'error', 'not_open'); end if;
  perform pg_advisory_xact_lock(hashtext('shelf_scan' || a.cid::text));
  select coalesce(sum(photos), 0) into used from public.shelf_scans where client_id = a.cid and season_key = sk;
  if used + p_n > 25 then return json_build_object('ok', false, 'error', 'scan_limit', 'left', greatest(0, 25 - used)); end if;
  insert into public.shelf_scans (client_id, season_key, photos, mode) values (a.cid, sk, p_n, p_mode) returning id into nid;
  return json_build_object('ok', true, 'id', nid, 'left', 25 - used - p_n);
end $$;

revoke all on function public.shelf_scan_left(text, text) from public;
revoke all on function public.shelf_scan_take(text, text, int, text) from public, anon, authenticated;
grant execute on function public.shelf_scan_left(text, text) to anon, authenticated;
grant execute on function public.shelf_scan_take(text, text, int, text) to service_role;
