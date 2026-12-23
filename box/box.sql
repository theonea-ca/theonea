-- ============================================================
-- THE ONEA — 盲盒「一人一码」 / Mystery box, one code per client
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 app/shelf-compat.sql（_is_admin）。
--
-- 流程：后台「盲盒」选客人 → 生成专属链接 → 客人自己开一格 → 结果和库存存在这里
-- 同一活动每位客人只能有一个有效的码；开过之后再打开链接，只会看到同一份礼物。
-- 奖品文字在 box/event.js；这里只存权重和库存（后台打开「盲盒」时自动建好）。
-- ============================================================

create table if not exists public.box_prizes (
  event_id text not null check (length(event_id) between 1 and 60),
  id       text not null check (length(id) between 1 and 40),
  sort     integer not null default 0,
  label    text not null default '',
  weight   integer not null default 0 check (weight between 0 and 100000),
  stock    integer check (stock between 0 and 100000),   -- null = 无限
  primary key (event_id, id)
);

create table if not exists public.box_codes (
  code        text primary key check (code ~ '^[2-9A-HJ-NP-Z]{8}$'),
  event_id    text not null,
  client_id   uuid references public.clients(id) on delete set null,
  client_name text not null default '',
  drawer      integer check (drawer between 1 and 24),
  prize_id    text,
  created_at  timestamptz not null default now(),
  drawn_at    timestamptz,
  redeemed_at timestamptz,
  voided_at   timestamptz,
  check ((drawn_at is null) = (prize_id is null) and (drawn_at is null) = (drawer is null)),
  check (voided_at is null or drawn_at is null)
);
create unique index if not exists box_codes_one_per_client
  on public.box_codes (event_id, client_id) where voided_at is null;
create index if not exists box_codes_client_idx on public.box_codes (client_id);

alter table public.box_prizes enable row level security;
alter table public.box_codes  enable row level security;
revoke all on public.box_prizes, public.box_codes from anon, authenticated;
grant select on public.box_prizes, public.box_codes to authenticated;
drop policy if exists box_prizes_admin_read on public.box_prizes;
create policy box_prizes_admin_read on public.box_prizes for select to authenticated using ((select public._is_admin()));
drop policy if exists box_codes_admin_read on public.box_codes;
create policy box_codes_admin_read on public.box_codes for select to authenticated using ((select public._is_admin()));

-- ---------- 客人：用码查看状态 ----------
create or replace function public.box_state(p_code text)
returns json language plpgsql stable security definer set search_path = public as $$
declare c public.box_codes;
begin
  select * into c from public.box_codes where code = upper(btrim(coalesce(p_code, '')));
  if not found or c.voided_at is not null then return json_build_object('ok', false, 'error', 'invalid'); end if;
  return json_build_object('ok', true, 'event', c.event_id, 'name', c.client_name, 'drawer', c.drawer, 'prize', c.prize_id);
end $$;

-- ---------- 客人：开一格（抽奖在数据库里完成；重复点只返回同一份礼物） ----------
create or replace function public.box_draw(p_code text, p_drawer integer)
returns json language plpgsql volatile security definer set search_path = public as $$
declare c public.box_codes; x record; tot bigint; r double precision; win text;
begin
  if p_drawer is null or p_drawer not between 1 and 24 then return json_build_object('ok', false, 'error', 'drawer'); end if;
  select * into c from public.box_codes where code = upper(btrim(coalesce(p_code, ''))) for update;
  if not found or c.voided_at is not null then return json_build_object('ok', false, 'error', 'invalid'); end if;
  if c.drawn_at is not null then
    return json_build_object('ok', true, 'again', true, 'drawer', c.drawer, 'prize', c.prize_id);
  end if;
  perform 1 from public.box_prizes where event_id = c.event_id order by id for update;   -- 同时开格时排队，库存不会超发
  select coalesce(sum(weight), 0) into tot from public.box_prizes
    where event_id = c.event_id and weight > 0 and (stock is null or stock > 0);
  if tot = 0 then return json_build_object('ok', false, 'error', 'empty'); end if;
  r := random() * tot;
  for x in select id, weight from public.box_prizes
    where event_id = c.event_id and weight > 0 and (stock is null or stock > 0) order by sort, id loop
    win := x.id; r := r - x.weight; exit when r < 0;
  end loop;
  update public.box_prizes set stock = stock - 1 where event_id = c.event_id and id = win and stock is not null;
  update public.box_codes set drawer = p_drawer, prize_id = win, drawn_at = now() where code = c.code;
  return json_build_object('ok', true, 'again', false, 'drawer', p_drawer, 'prize', win);
end $$;

-- ---------- 后台：按 event.js 建好奖品（已有的不动） ----------
create or replace function public.box_sync(p_event text, p_prizes jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  insert into public.box_prizes (event_id, id, sort, label, weight, stock)
    select p_event, e->>'id', o::int, coalesce(e->>'zh', ''), coalesce((e->>'w')::int, 0),
           case when coalesce((e->>'unlimited')::boolean, false) then null else coalesce((e->>'stock')::int, 0) end
    from jsonb_array_elements(p_prizes) with ordinality t(e, o)
  on conflict (event_id, id) do nothing;
end $$;

-- ---------- 后台：改权重 / 库存 ----------
create or replace function public.box_prize_set(p_event text, p_id text, p_weight integer, p_stock integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  update public.box_prizes set weight = coalesce(p_weight, weight),
    stock = case when stock is null then null else coalesce(p_stock, stock) end
    where event_id = p_event and id = p_id;
  if not found then raise exception 'not_found'; end if;
end $$;

-- ---------- 后台：给客人生成码（已有就返回原来的） ----------
create or replace function public.box_code_create(p_event text, p_client uuid)
returns public.box_codes language plpgsql security definer set search_path = public as $$
declare c public.box_codes; nm text; b bytea; k text;
  abc constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  select coalesce(name, '') into nm from public.clients where id = p_client;
  if not found then raise exception 'not_found'; end if;
  if not exists (select 1 from public.box_prizes where event_id = p_event) then raise exception 'no_event'; end if;
  for i in 1..5 loop
    select * into c from public.box_codes where event_id = p_event and client_id = p_client and voided_at is null;
    if found then return c; end if;
    b := uuid_send(gen_random_uuid()); k := '';
    foreach i in array array[0,1,2,3,4,5,10,11] loop k := k || substr(abc, (get_byte(b, i) & 31) + 1, 1); end loop;
    insert into public.box_codes (code, event_id, client_id, client_name) values (k, p_event, p_client, nm)
      on conflict do nothing returning * into c;
    if found then return c; end if;
  end loop;
  raise exception 'try_again';
end $$;

-- ---------- 后台：作废（只限没开过的） / 标记已领取 / 撤销领取 ----------
create or replace function public.box_code_set(p_code text, p_action text)
returns public.box_codes language plpgsql security definer set search_path = public as $$
declare c public.box_codes;
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  if p_action = 'void' then
    update public.box_codes set voided_at = now() where code = p_code and drawn_at is null and voided_at is null returning * into c;
  elsif p_action = 'redeem' then
    update public.box_codes set redeemed_at = now() where code = p_code and drawn_at is not null and redeemed_at is null returning * into c;
  elsif p_action = 'unredeem' then
    update public.box_codes set redeemed_at = null where code = p_code and redeemed_at is not null returning * into c;
  else raise exception 'bad_action'; end if;
  if c.code is null then raise exception 'not_changed'; end if;
  return c;
end $$;

revoke all on function public.box_state(text), public.box_draw(text, integer), public.box_sync(text, jsonb),
  public.box_prize_set(text, text, integer, integer), public.box_code_create(text, uuid), public.box_code_set(text, text)
  from public, anon, authenticated;
grant execute on function public.box_state(text), public.box_draw(text, integer) to anon, authenticated;
grant execute on function public.box_sync(text, jsonb), public.box_prize_set(text, text, integer, integer),
  public.box_code_create(text, uuid), public.box_code_set(text, text) to authenticated;
