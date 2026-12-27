-- ============================================================
-- THE ONEA — 请柬（取代 $10/$10 介绍优惠）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql、shelf-season.sql、member-tiers.sql。
--
--   · 会员每季 2 张；来过的非会员每季 1 张；还没来过的客人没有
--   · 每张写给一位朋友；到季末有效，但至少有 30 天
--   · 朋友用请柬预约后，请柬算「已使用」（预约取消会恢复）
-- ============================================================

create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  season_key text not null,
  cover text not null,
  from_name text not null,
  guest_name text not null,
  code text not null unique default left(replace(gen_random_uuid()::text, '-', ''), 12),
  expires_on date not null,
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  thanked_at timestamptz
);
create index if not exists invites_client_idx on public.invites (client_id, season_key);
alter table public.invites enable row level security;
drop policy if exists invites_admin on public.invites;
create policy invites_admin on public.invites for all to authenticated
  using (public._is_admin()) with check (public._is_admin());
revoke all on public.invites from anon;
grant select, update, delete on public.invites to authenticated;

-- 每季几张（要改张数，改这里的 2 和 1）
create or replace function public._invite_quota(p_cid uuid)
returns int language plpgsql stable security definer set search_path = public as $$
declare c record;
begin
  select phone, data into c from clients where id = p_cid;
  if public.is_member_phone(c.phone) then return 2; end if;
  if jsonb_typeof(c.data->'history') = 'array' and exists (select 1 from jsonb_array_elements(c.data->'history') h
      where coalesce(h->>'date', '') ~ '^\d{4}-\d{2}-\d{2}$' and h->>'date' <= to_char(now() at time zone 'America/Toronto', 'YYYY-MM-DD')) then return 1; end if;
  if coalesce(c.data->'member'->>'priorVisits', '') ~ '^[1-9]' then return 1; end if;
  return 0;
end $$;
revoke all on function public._invite_quota(uuid) from public, anon, authenticated;

create or replace function public._invite_used(p_code text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bookings
    where position('请柬 Invitation: ' || p_code in coalesce(note, '')) > 0
      and (completed_at is not null or status in ('pending', 'confirmed')));
$$;
revoke all on function public._invite_used(text) from public, anon, authenticated;

create or replace function public._invite_end()
returns date language sql stable set search_path = public as $$
  select greatest(d + 30, (case
    when m = 12 then make_date(y + 1, 3, 1) when m <= 2 then make_date(y, 3, 1)
    when m <= 5 then make_date(y, 6, 1) when m <= 8 then make_date(y, 9, 1) else make_date(y, 12, 1) end) - 1)
  from (select t.d, extract(month from t.d)::int m, extract(year from t.d)::int y
          from (select (now() at time zone 'America/Toronto')::date d) t) x;
$$;

-- ---------- 客人：我的请柬 ----------
create or replace function public.invite_status(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; q int; n int;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  q := public._invite_quota(a.cid);
  select count(*) into n from public.invites where client_id = a.cid and season_key = public._season_key_now() and voided_at is null;
  return json_build_object('ok', true, 'quota', q, 'left', greatest(0, q - n), 'expires_on', public._invite_end(),
    'items', coalesce((select json_agg(json_build_object('code', i.code, 'cover', i.cover, 'from_name', i.from_name, 'guest_name', i.guest_name,
        'expires_on', i.expires_on, 'season_key', i.season_key, 'used', public._invite_used(i.code)) order by i.created_at desc)
      from public.invites i where i.client_id = a.cid and i.voided_at is null and i.created_at > now() - interval '1 year'), '[]'::json));
end $$;

-- ---------- 客人：写一张请柬 ----------
create or replace function public.invite_create(p_phone text, p_code text, p_guest text, p_from text, p_cover text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; n int; g text := left(trim(regexp_replace(coalesce(p_guest, ''), '\s+', ' ', 'g')), 20);
        f text := left(trim(regexp_replace(coalesce(p_from, ''), '\s+', ' ', 'g')), 20); r public.invites;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if g = '' or f = '' then return json_build_object('ok', false, 'error', 'name_required'); end if;
  perform pg_advisory_xact_lock(hashtext('invite:' || a.cid::text));
  select count(*) into n from public.invites where client_id = a.cid and season_key = public._season_key_now() and voided_at is null;
  if n >= public._invite_quota(a.cid) then return json_build_object('ok', false, 'error', 'no_quota'); end if;
  insert into public.invites (client_id, season_key, cover, from_name, guest_name, expires_on)
  values (a.cid, public._season_key_now(), left(coalesce(nullif(regexp_replace(coalesce(p_cover, ''), '[^a-z0-9-]', '', 'g'), ''), 'classic'), 30), f, g, public._invite_end())
  returning * into r;
  return json_build_object('ok', true, 'invite', json_build_object('code', r.code, 'cover', r.cover, 'from_name', r.from_name, 'guest_name', r.guest_name,
    'expires_on', r.expires_on, 'season_key', r.season_key, 'used', false));
end $$;

-- ---------- 客人：撤回（写错名字时用；朋友已预约的不能撤回） ----------
create or replace function public.invite_void(p_phone text, p_code text, p_invite text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; done uuid;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if public._invite_used(p_invite) then return json_build_object('ok', false, 'error', 'used'); end if;
  update public.invites set voided_at = now() where code = p_invite and client_id = a.cid and voided_at is null returning id into done;
  return json_build_object('ok', done is not null);
end $$;

-- ---------- 朋友：打开请柬（不用登录，只有拿到码的人能看） ----------
create or replace function public.invite_view(p_code text)
returns json language plpgsql stable security definer set search_path = public as $$
declare i public.invites;
begin
  select * into i from public.invites where code = p_code and voided_at is null;
  if i.id is null then return json_build_object('ok', false); end if;
  return json_build_object('ok', true, 'cover', i.cover, 'from_name', i.from_name, 'guest_name', i.guest_name, 'expires_on', i.expires_on,
    'state', case when public._invite_used(i.code) then 'used' when i.expires_on < (now() at time zone 'America/Toronto')::date then 'expired' else 'open' end);
end $$;

grant execute on function public.invite_status(text, text) to anon, authenticated;
grant execute on function public.invite_create(text, text, text, text, text) to anon, authenticated;
grant execute on function public.invite_void(text, text, text) to anon, authenticated;
grant execute on function public.invite_view(text) to anon, authenticated;
