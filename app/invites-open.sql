-- ============================================================
-- THE ONEA — 请柬：朋友圈扫码领取版
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。先运行 invites.sql。
--   · 每位客人每季一个朋友圈码，和写名字的请柬共用名额
--   · 先预约先得；预约取消会自动还回来
-- ============================================================
alter table public.invites add column if not exists kind text not null default 'named';
alter table public.invites add column if not exists thanked_ids uuid[] not null default '{}';
create unique index if not exists invites_one_open on public.invites (client_id, season_key) where kind = 'open' and voided_at is null;

create or replace function public._invite_claims(p_code text)
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.bookings
   where position('请柬 Invitation: ' || p_code in coalesce(note, '')) > 0
     and (completed_at is not null or status in ('pending', 'confirmed'));
$$;
revoke all on function public._invite_claims(text) from public, anon, authenticated;

-- 这一季还剩几张 = 名额 − 写了名字的 − 朋友圈已领的
create or replace function public._invite_left(p_cid uuid, p_season text)
returns int language sql stable security definer set search_path = public as $$
  select greatest(0, public._invite_quota(p_cid) - coalesce((
    select sum(case when kind = 'open' then public._invite_claims(code) else 1 end)
      from public.invites where client_id = p_cid and season_key = p_season and voided_at is null), 0))::int;
$$;
revoke all on function public._invite_left(uuid, text) from public, anon, authenticated;

create or replace function public.invite_status(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; k text := public._season_key_now();
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true, 'quota', public._invite_quota(a.cid), 'left', public._invite_left(a.cid, k), 'expires_on', public._invite_end(),
    'claimed', coalesce((select sum(public._invite_claims(code)) from public.invites where client_id = a.cid and season_key = k and kind = 'open' and voided_at is null), 0),
    'items', coalesce((select json_agg(json_build_object('code', i.code, 'cover', i.cover, 'from_name', i.from_name, 'guest_name', i.guest_name,
        'expires_on', i.expires_on, 'season_key', i.season_key, 'used', public._invite_used(i.code)) order by i.created_at desc)
      from public.invites i where i.client_id = a.cid and i.kind = 'named' and i.voided_at is null and i.created_at > now() - interval '1 year'), '[]'::json));
end $$;

create or replace function public.invite_create(p_phone text, p_code text, p_guest text, p_from text, p_cover text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; g text := left(trim(regexp_replace(coalesce(p_guest, ''), '\s+', ' ', 'g')), 20);
        f text := left(trim(regexp_replace(coalesce(p_from, ''), '\s+', ' ', 'g')), 20); r public.invites;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if g = '' or f = '' then return json_build_object('ok', false, 'error', 'name_required'); end if;
  perform pg_advisory_xact_lock(hashtext('invite:' || a.cid::text));
  if public._invite_left(a.cid, public._season_key_now()) <= 0 then return json_build_object('ok', false, 'error', 'no_quota'); end if;
  insert into public.invites (client_id, season_key, cover, from_name, guest_name, expires_on)
  values (a.cid, public._season_key_now(), left(coalesce(nullif(regexp_replace(coalesce(p_cover, ''), '[^a-z0-9-]', '', 'g'), ''), 'classic'), 30), f, g, public._invite_end())
  returning * into r;
  return json_build_object('ok', true, 'invite', json_build_object('code', r.code, 'cover', r.cover, 'from_name', r.from_name, 'guest_name', r.guest_name,
    'expires_on', r.expires_on, 'season_key', r.season_key, 'used', false));
end $$;

-- ---------- 客人：朋友圈版（同一季重复点，用同一个码） ----------
create or replace function public.invite_open(p_phone text, p_code text, p_from text, p_cover text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; f text := left(trim(regexp_replace(coalesce(p_from, ''), '\s+', ' ', 'g')), 20); n int; r public.invites; k text := public._season_key_now();
        cv text := left(coalesce(nullif(regexp_replace(coalesce(p_cover, ''), '[^a-z0-9-]', '', 'g'), ''), 'classic'), 30);
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if f = '' then return json_build_object('ok', false, 'error', 'name_required'); end if;
  perform pg_advisory_xact_lock(hashtext('invite:' || a.cid::text));
  n := public._invite_left(a.cid, k);
  if n <= 0 then return json_build_object('ok', false, 'error', 'no_quota'); end if;
  update public.invites set from_name = f, cover = cv, expires_on = public._invite_end()
   where client_id = a.cid and season_key = k and kind = 'open' and voided_at is null returning * into r;
  if r.id is null then
    insert into public.invites (client_id, season_key, cover, from_name, guest_name, expires_on, kind)
    values (a.cid, k, cv, f, '', public._invite_end(), 'open') returning * into r;
  end if;
  return json_build_object('ok', true, 'code', r.code, 'left', n, 'expires_on', r.expires_on);
end $$;
grant execute on function public.invite_open(text, text, text, text) to anon, authenticated;

create or replace function public.invite_view(p_code text)
returns json language plpgsql stable security definer set search_path = public as $$
declare i public.invites; gone boolean;
begin
  select * into i from public.invites where code = p_code and voided_at is null;
  if i.id is null then return json_build_object('ok', false); end if;
  gone := case when i.kind = 'open' then public._invite_left(i.client_id, i.season_key) <= 0 else public._invite_used(i.code) end;
  return json_build_object('ok', true, 'kind', i.kind, 'cover', i.cover, 'from_name', i.from_name, 'guest_name', i.guest_name, 'expires_on', i.expires_on,
    'state', case when gone then 'used' when i.expires_on < (now() at time zone 'America/Toronto')::date then 'expired' else 'open' end);
end $$;
grant execute on function public.invite_view(text) to anon, authenticated;
