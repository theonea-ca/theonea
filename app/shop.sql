-- ============================================================
-- THE ONEA — App 内产品订购（修丽可 / POLA，EMT 付款，到店自取）
-- 在 Supabase → SQL Editor 里整段运行一次（重复运行也安全），再运行 shop-seed.sql。
-- 需要先运行过：shelf.sql（_shelf_auth）、shelf-compat.sql（_is_admin）、client-email.sql（_clean_email）和预约邮件（onea_send_mail）。
--
-- 流程：客人下单 → 48 小时内 EMT → 你点「已收款」→ 订货 → 「已到店」（自动发邮件）→ 「已取货」
-- 价格以数据库为准；客人看不到日元价、备注和还没上架的产品。
-- ============================================================

create table if not exists public.shop_settings (
  id         boolean primary key default true check (id),
  open_sc    boolean not null default false,
  open_pola  boolean not null default false,
  jpy_markup numeric(6,2) not null default 0 check (jpy_markup between 0 and 500)
);
insert into public.shop_settings (id) values (true) on conflict do nothing;
-- 修丽可结算价 = 官网价合计 ×（1 + 税%），会员再 ×（1 − 优惠%），四舍五入到分。会员身份由 is_member_phone 判断
alter table public.shop_settings add column if not exists sc_tax integer not null default 13 check (sc_tax between 0 and 30);
alter table public.shop_settings add column if not exists sc_off integer not null default 20 check (sc_off between 0 and 90);
-- POLA 汇率：1 加元 = jpy_per_cad 日元；jpy_on = 汇率日期；jpy_auto = 每天自动更新
alter table public.shop_settings add column if not exists jpy_per_cad numeric(8,4) not null default 112 check (jpy_per_cad between 50 and 300);
alter table public.shop_settings add column if not exists jpy_auto boolean not null default true;
alter table public.shop_settings add column if not exists jpy_on date;
alter table public.shop_settings add column if not exists jpy_req bigint;
alter table public.shop_settings drop column if exists jpy_rate;
drop function if exists public.shop_reprice(numeric, numeric);

create table if not exists public.shop_products (
  id          text primary key check (length(id) between 1 and 60),
  brand       text not null check (brand in ('sc','pola')),
  cat         text not null,
  sort        integer not null default 0,
  name_zh     text not null check (length(name_zh) between 1 and 80),
  name_en     text not null check (length(name_en) between 1 and 80),
  size        text not null default '',
  jpy         integer check (jpy > 0),
  price_cents integer check (price_cents between 100 and 1000000),
  img         text,
  shades      boolean not null default false,
  fit         text not null default '' check (fit ~ '^[ODSRPNWT]*$'),
  avoid       text not null default '' check (avoid ~ '^[ODSRPNWT]*$'),
  note_zh     text not null default '',
  note_en     text not null default '',
  hold        text not null default '',      -- 只有后台可见：为什么先不上架
  active      boolean not null default true
);

create table if not exists public.shop_orders (
  id           uuid primary key default gen_random_uuid(),
  no           text not null unique,
  client_id    uuid references public.clients(id) on delete set null,
  client_name  text not null default '',
  client_phone text not null default '',
  items        jsonb not null,
  total_cents  integer not null check (total_cents > 0),
  note         text check (note is null or length(note) <= 300),
  status       text not null default 'pending' check (status in ('pending','paid','ordered','arrived','picked','cancelled')),
  cancelled_by text check (cancelled_by in ('client','admin','expired')),
  pay_method   text,
  admin_note   text,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null default now() + interval '48 hours',
  paid_at timestamptz, ordered_at timestamptz, arrived_at timestamptz, picked_at timestamptz, cancelled_at timestamptz
);
alter table public.shop_orders add column if not exists calc jsonb;   -- 结算明细：修丽可官网价 / 税% / 优惠% / 小计，POLA 小计
create index if not exists shop_orders_client_idx on public.shop_orders (client_id, created_at desc);
create index if not exists shop_orders_status_idx on public.shop_orders (status, expires_at);

alter table public.shop_settings enable row level security;
alter table public.shop_products enable row level security;
alter table public.shop_orders   enable row level security;
revoke all on public.shop_settings, public.shop_products, public.shop_orders from anon, authenticated;
grant select, update on public.shop_settings to authenticated;
grant select, insert, update on public.shop_products to authenticated;
grant select on public.shop_orders to authenticated;
drop policy if exists shop_settings_admin on public.shop_settings;
create policy shop_settings_admin on public.shop_settings for all to authenticated using ((select public._is_admin())) with check ((select public._is_admin()));
drop policy if exists shop_products_admin on public.shop_products;
create policy shop_products_admin on public.shop_products for all to authenticated using ((select public._is_admin())) with check ((select public._is_admin()));
drop policy if exists shop_orders_admin on public.shop_orders;
create policy shop_orders_admin on public.shop_orders for select to authenticated using ((select public._is_admin()));

-- ---------- 内部 ----------
create or replace function public._shop_expire() returns void language sql security definer set search_path = public as $$
  update public.shop_orders set status = 'cancelled', cancelled_by = 'expired', cancelled_at = now()
   where status = 'pending' and expires_at < now();
$$;
create or replace function public._shop_pub(o public.shop_orders) returns json language sql stable set search_path = public as $$
  select json_build_object('id', o.id, 'no', o.no, 'items', o.items, 'total', o.total_cents, 'calc', o.calc, 'note', o.note, 'status', o.status,
    'by', o.cancelled_by, 'created_at', o.created_at, 'expires_at', o.expires_at, 'paid_at', o.paid_at, 'pay_method', o.pay_method, 'cancelled_at', o.cancelled_at,
    'ordered_at', o.ordered_at, 'arrived_at', o.arrived_at, 'picked_at', o.picked_at);
$$;

-- ---------- 客人：产品 + 自己的订单 ----------
create or replace function public.shop_get(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; s public.shop_settings; mem boolean;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  perform public._shop_expire();
  select * into s from public.shop_settings;
  mem := coalesce(public.is_member_phone((select phone from public.clients where id = a.cid)), false);
  return json_build_object('ok', true, 'sc', json_build_object('tax', s.sc_tax, 'off', case when mem then s.sc_off else 0 end, 'moff', s.sc_off, 'member', mem),
    'fx', json_build_object('per', s.jpy_per_cad, 'mk', s.jpy_markup),
    'products', (select coalesce(json_agg(json_build_object('id', p.id, 'brand', p.brand, 'cat', p.cat, 'zh', p.name_zh, 'en', p.name_en,
        'size', p.size, 'price', p.price_cents, 'jpy', p.jpy, 'img', p.img, 'shades', p.shades, 'fit', p.fit, 'avoid', p.avoid,
        'note', json_build_object('zh', p.note_zh, 'en', p.note_en)) order by p.brand desc, p.sort), '[]'::json)
      from public.shop_products p
      where p.active and p.hold = '' and p.price_cents is not null
        and ((p.brand = 'sc' and s.open_sc) or (p.brand = 'pola' and s.open_pola))),
    'orders', (select coalesce(json_agg(public._shop_pub(o) order by o.created_at desc), '[]'::json)
      from public.shop_orders o where o.client_id = a.cid));
end $$;

-- ---------- 客人：下单（价格由数据库计算） ----------
create or replace function public.shop_order_create(p_phone text, p_code text, p_items jsonb, p_total integer, p_note text default null)
returns json language plpgsql security definer set search_path = public as $$
declare a record; s public.shop_settings; c public.clients; o public.shop_orders; x jsonb; p public.shop_products;
  lines jsonb := '[]'; tot integer := 0; q integer; sh text; k text; b bytea; nt text := nullif(btrim(coalesce(p_note, '')), '');
  abc constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; rows_html text := '';
  sc_list integer := 0; sc_tot integer := 0; pola integer := 0; off integer; yen integer := 0;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 20 then
    return json_build_object('ok', false, 'error', 'bad_items'); end if;
  if length(nt) > 300 then return json_build_object('ok', false, 'error', 'note_long'); end if;
  perform pg_advisory_xact_lock(hashtext('shop:' || a.cid::text));
  perform public._shop_expire();
  if (select count(*) from public.shop_orders where client_id = a.cid and status = 'pending') >= 3 then
    return json_build_object('ok', false, 'error', 'too_many'); end if;
  select * into s from public.shop_settings;
  for x in select * from jsonb_array_elements(p_items) loop
    if coalesce(x->>'q', '') !~ '^[1-9]$' then return json_build_object('ok', false, 'error', 'bad_items'); end if;
    q := (x->>'q')::int; sh := left(btrim(coalesce(x->>'shade', '')), 40);
    select * into p from public.shop_products where id = x->>'id' and active and hold = '' and price_cents is not null
      and ((brand = 'sc' and s.open_sc) or (brand = 'pola' and s.open_pola));
    if not found then return json_build_object('ok', false, 'error', 'unavailable', 'id', x->>'id'); end if;
    if p.shades and sh = '' then return json_build_object('ok', false, 'error', 'shade', 'id', p.id); end if;
    if p.brand = 'sc' then sc_list := sc_list + p.price_cents * q; else pola := pola + p.price_cents * q; yen := yen + coalesce(p.jpy, 0) * q; end if;
    lines := lines || jsonb_build_object('id', p.id, 'brand', p.brand, 'zh', p.name_zh, 'en', p.name_en, 'size', p.size,
      'q', q, 'price', p.price_cents, 'jpy', p.jpy, 'shade', case when p.shades then sh else '' end);
    rows_html := rows_html || onea_h(p.name_zh) || ' × ' || q || case when p.shades then ' · ' || onea_h(sh) else '' end || '<br>';
  end loop;
  select * into c from public.clients where id = a.cid;
  off := case when coalesce(public.is_member_phone(c.phone), false) then s.sc_off else 0 end;   -- 只有会员有优惠
  sc_tot := round(sc_list::numeric * (100 + s.sc_tax) * (100 - off) / 10000)::int;
  tot := sc_tot + pola;
  if p_total is distinct from tot then return json_build_object('ok', false, 'error', 'price_changed'); end if;
  for i in 1..5 loop
    b := uuid_send(gen_random_uuid()); k := 'P';
    for j in 0..4 loop k := k || substr(abc, (get_byte(b, j) & 31) + 1, 1); end loop;
    insert into public.shop_orders (no, client_id, client_name, client_phone, items, total_cents, note, calc)
      values (k, a.cid, coalesce(c.name, ''), coalesce(c.phone, ''), lines, tot, nt,
        jsonb_build_object('sc_list', sc_list, 'tax', s.sc_tax, 'off', off, 'sc', sc_tot, 'pola', pola, 'jpy', yen, 'per', s.jpy_per_cad, 'mk', s.jpy_markup)) on conflict (no) do nothing returning * into o;
    exit when o.id is not null;
  end loop;
  if o.id is null then return json_build_object('ok', false, 'error', 'try_again'); end if;
  perform onea_send_mail(onea_mail_settings()->>'owner', '新产品订单 ' || o.no || ' · ' || coalesce(c.name, '') || ' · $' || to_char(tot / 100.0, 'FM999990.00'),
    onea_mail_wrap('新产品订单 ' || o.no, '<p style="font-size:14px;line-height:1.8">' || onea_h(c.name) || '<br>' || rows_html
      || '合计 $' || to_char(tot / 100.0, 'FM999990.00') || '<br>等待 EMT 付款，48 小时内没付会自动取消。</p><a href="'
      || (onea_mail_settings()->>'admin') || '">打开后台</a>'));
  return json_build_object('ok', true, 'order', public._shop_pub(o));
end $$;

create or replace function public.shop_order_cancel(p_phone text, p_code text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a record; o public.shop_orders;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  update public.shop_orders set status = 'cancelled', cancelled_by = 'client', cancelled_at = now()
    where id = p_id and client_id = a.cid and status = 'pending' returning * into o;
  if o.id is null then return json_build_object('ok', false, 'error', 'not_pending'); end if;
  return json_build_object('ok', true, 'order', public._shop_pub(o));
end $$;

-- ---------- 后台 ----------
create or replace function public.shop_admin_load()
returns json language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  perform public._shop_expire();
  return json_build_object('settings', (select row_to_json(s) from public.shop_settings s),
    'products', (select coalesce(json_agg(p order by p.brand desc, p.sort), '[]'::json) from public.shop_products p),
    'orders', (select coalesce(json_agg(o order by o.created_at desc), '[]'::json) from (select * from public.shop_orders order by created_at desc limit 500) o));
end $$;

-- POLA：日元价 ÷ 汇率（1 加元 = 多少日元）×（1 + 加价%），四舍五入到分
create or replace function public._shop_reprice()
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update public.shop_products p set price_cents = round(p.jpy * 100.0 / s.jpy_per_cad * (1 + s.jpy_markup / 100))::int
    from public.shop_settings s where p.jpy is not null;
  get diagnostics n = row_count; return n;
end $$;

-- 自动汇率：加拿大央行 FXCADJPY（每个工作日更新）。send 发请求，apply 几分钟后读结果；和现有汇率差 15% 以上不采用
create or replace function public._shop_rate_send() returns void language plpgsql security definer set search_path = public as $$
begin
  update public.shop_settings set jpy_req = net.http_get('https://www.bankofcanada.ca/valet/observations/FXCADJPY/json?recent=1') where jpy_auto;
end $$;
create or replace function public._shop_rate_apply() returns void language plpgsql security definer set search_path = public as $$
declare s public.shop_settings; o jsonb; v numeric;
begin
  select * into s from public.shop_settings;
  if not s.jpy_auto or s.jpy_req is null then return; end if;
  select content::jsonb->'observations'->0 into o from net._http_response where id = s.jpy_req and status_code = 200;
  v := round((o->'FXCADJPY'->>'v')::numeric, 2);
  if v is null or abs(v / s.jpy_per_cad - 1) > 0.15 then return; end if;
  update public.shop_settings set jpy_per_cad = v, jpy_on = (o->>'d')::date, jpy_req = null;
  perform public._shop_reprice();
exception when others then raise warning '_shop_rate_apply: %', sqlerrm;
end $$;

create or replace function public.shop_rate_set(p_per_cad numeric, p_markup numeric, p_auto boolean)
returns integer language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  if p_per_cad is null or p_per_cad not between 50 and 300 or p_markup is null or p_markup < 0 or p_markup > 500 then raise exception 'bad_rate'; end if;
  update public.shop_settings set jpy_on = case when jpy_per_cad = p_per_cad then jpy_on else (now() at time zone 'America/Toronto')::date end,
    jpy_per_cad = p_per_cad, jpy_markup = p_markup, jpy_auto = coalesce(p_auto, false) where id;
  if p_auto then perform public._shop_rate_send(); end if;
  return public._shop_reprice();
end $$;

create or replace function public.shop_order_set(p_id uuid, p_action text, p_method text default null, p_note text default null)
returns public.shop_orders language plpgsql security definer set search_path = public as $$
declare o public.shop_orders; em text; nm text;
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  select * into o from public.shop_orders where id = p_id for update;
  if o.id is null then raise exception 'not_found'; end if;
  if p_action = 'note' then
    update public.shop_orders set admin_note = nullif(btrim(coalesce(p_note, '')), '') where id = p_id returning * into o; return o;
  elsif p_action = 'paid' and (o.status = 'pending' or (o.status = 'cancelled' and o.cancelled_by = 'expired')) then   -- 过期后才收到钱也可以恢复
    update public.shop_orders set status = 'paid', paid_at = now(), pay_method = left(p_method, 30), cancelled_by = null, cancelled_at = null where id = p_id returning * into o;
  elsif p_action = 'ordered' and o.status = 'paid' then
    update public.shop_orders set status = 'ordered', ordered_at = now() where id = p_id returning * into o;
  elsif p_action = 'arrived' and o.status in ('paid','ordered') then
    update public.shop_orders set status = 'arrived', arrived_at = now() where id = p_id returning * into o;
    select public._clean_email(email) into em from public.clients where id = o.client_id;
    if em is not null then
      nm := onea_h(o.client_name);
      perform onea_send_mail(em, '你的产品到店了 · Your order is ready for pickup · ' || o.no,
        onea_mail_wrap(nm || '，你订的产品到店了<br><span style="font-size:15px;color:#5C584F">Hi ' || nm || ', your order has arrived</span>',
          onea_bi('订单号 <b>' || o.no || '</b>。请先和我们约一个取货时间，或者在下次护理时一起带走。<br>地址：171 Queens Ave，从 Lash Fairies Salon 的玻璃大门进入。回复这封邮件就可以约时间。',
                  'Order <b>' || o.no || '</b>. Please arrange a pickup time with us first, or collect it at your next treatment.<br>171 Queens Ave, through the Lash Fairies Salon glass doors. Just reply to this email to set a time.')));
    end if;
  elsif p_action = 'picked' and o.status = 'arrived' then
    update public.shop_orders set status = 'picked', picked_at = now() where id = p_id returning * into o;
  elsif p_action = 'cancel' and o.status in ('pending','paid','ordered','arrived') then
    update public.shop_orders set status = 'cancelled', cancelled_by = 'admin', cancelled_at = now() where id = p_id returning * into o;
  else raise exception 'not_changed'; end if;
  return o;
end $$;

revoke all on function public._shop_expire(), public._shop_pub(public.shop_orders), public.shop_get(text, text),
  public.shop_order_create(text, text, jsonb, integer, text), public.shop_order_cancel(text, text, uuid), public.shop_admin_load(),
  public._shop_reprice(), public._shop_rate_send(), public._shop_rate_apply(), public.shop_rate_set(numeric, numeric, boolean), public.shop_order_set(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.shop_get(text, text), public.shop_order_create(text, text, jsonb, integer, text),
  public.shop_order_cancel(text, text, uuid) to anon, authenticated;
grant execute on function public.shop_admin_load(), public.shop_rate_set(numeric, numeric, boolean), public.shop_order_set(uuid, text, text, text) to authenticated;

-- 每天 3 次取汇率（UTC）；央行在工作日下午更新
do $$ begin
  perform cron.schedule('onea-shop-rate-send', '0 4,13,22 * * *', 'select public._shop_rate_send()');
  perform cron.schedule('onea-shop-rate-apply', '5 4,13,22 * * *', 'select public._shop_rate_apply()');
end $$;
