-- ============================================================
-- THE ONEA — 一份心意（你在后台单独送给某位客人的小礼物，重复运行也安全）
--   · 现在只有 LED 光疗 20 分钟；只有收到的客人能看到
--   · 客人只能读自己的、标记「已拆开」；送出 / 使用 / 收回只有后台能做
-- ============================================================
create table if not exists public.heart_gifts (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  kind        text not null default 'led' check (kind in ('led')),
  note_zh     text not null check (length(note_zh) between 1 and 300),
  note_en     text not null check (length(note_en) between 1 and 600),
  expires_on  date not null,
  created_at  timestamptz not null default now(),
  opened_at   timestamptz,
  used_at     timestamptz
);
create index if not exists heart_gifts_client_idx on public.heart_gifts (client_id);
alter table public.heart_gifts enable row level security;
revoke all on public.heart_gifts from anon;
drop policy if exists heart_gifts_admin on public.heart_gifts;
create policy heart_gifts_admin on public.heart_gifts for all to authenticated
  using (public._is_admin()) with check (public._is_admin());

create or replace function public.heart_gifts_get(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true, 'items', coalesce((select json_agg(json_build_object(
      'id', id, 'kind', kind, 'note_zh', note_zh, 'note_en', note_en, 'expires_on', expires_on, 'opened_at', opened_at) order by created_at desc)
    from public.heart_gifts where client_id = a.cid and used_at is null and expires_on >= public._tor_today()), '[]'::json));
end $$;

create or replace function public.heart_gift_open(p_phone text, p_code text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  update public.heart_gifts set opened_at = coalesce(opened_at, now()) where id = p_id and client_id = a.cid;
  return json_build_object('ok', found);
end $$;
revoke all on function public.heart_gifts_get(text, text), public.heart_gift_open(text, text, uuid) from public;
grant execute on function public.heart_gifts_get(text, text), public.heart_gift_open(text, text, uuid) to anon, authenticated;
