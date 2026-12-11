-- ============================================================
-- THE ONEA — App 内购买礼品卡 / In-app gift card orders
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql（_shelf_auth）和 shelf-compat.sql（_is_admin）。
--
-- 流程：
--   客人在 app「我的会员 → 送一份 The ONEA」选面额、填收礼人 → 提交申请（送卡人自动是登录的客人）
--   你在后台「礼品卡」看到申请 → 联系客人付款 → 点「已收款」
--   为收礼人开账户、充值，用礼卡制作页做好礼卡链接发给客人 → 点「已发送」
--   客人在 app 里能看到自己每张订单的状态
-- ============================================================

create table if not exists public.gift_orders (
  id           uuid primary key default gen_random_uuid(),
  buyer_id     uuid not null references public.clients(id) on delete cascade,
  amount_cents integer not null check (amount_cents in (10000, 15000, 20000)),
  to_name      text not null check (length(to_name) between 1 and 60),
  to_phone     text not null check (length(to_phone) between 10 and 20),
  message      text check (message is null or length(message) <= 200),
  status       text not null default 'requested' check (status in ('requested','paid','sent','cancelled')),
  pay_method   text,           -- 后台填：e-Transfer / 微信 / 支付宝 / 现金…
  card_code    text,           -- 后台填：礼卡编号，例如 ONEA-G001
  admin_note   text,           -- 只有后台可见
  created_at   timestamptz not null default now(),
  paid_at      timestamptz,
  sent_at      timestamptz,
  cancelled_at timestamptz
);
create index if not exists gift_orders_buyer_idx on public.gift_orders (buyer_id, created_at desc);
create index if not exists gift_orders_status_idx on public.gift_orders (status, created_at);

alter table public.gift_orders enable row level security;

-- 后台：只有管理员能读、改；客人只能通过下面的函数（手机号 + 访问码）
drop policy if exists gift_admin_read on public.gift_orders;
create policy gift_admin_read on public.gift_orders for select to authenticated using (public._is_admin());
drop policy if exists gift_admin_update on public.gift_orders;
create policy gift_admin_update on public.gift_orders for update to authenticated using (public._is_admin()) with check (public._is_admin());

-- ---------- 内部：客人能看到的字段（不含后台备注） ----------
create or replace function public._gift_public(g public.gift_orders)
returns json language sql stable as $$
  select json_build_object('id', g.id, 'amount', g.amount_cents, 'to_name', g.to_name, 'to_phone', g.to_phone,
    'message', g.message, 'status', g.status, 'created_at', g.created_at, 'paid_at', g.paid_at, 'sent_at', g.sent_at);
$$;

-- ---------- 客人：我的礼品卡订单 ----------
create or replace function public.gift_orders_mine(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true, 'orders', coalesce((
    select json_agg(public._gift_public(g) order by g.created_at desc)
      from public.gift_orders g where g.buyer_id = a.cid), '[]'::json));
end $$;

-- ---------- 客人：提交购买申请 ----------
-- 同一位客人最多同时有 3 张「待付款」申请，防止误点重复提交
create or replace function public.gift_order_create(p_phone text, p_code text, p_amount integer,
  p_to_name text, p_to_phone text, p_message text default null)
returns json language plpgsql security definer set search_path = public as $$
declare a record; n int; g public.gift_orders; nm text := btrim(coalesce(p_to_name,''));
  ph text := regexp_replace(coalesce(p_to_phone,''), '\D', '', 'g'); msg text := nullif(btrim(coalesce(p_message,'')), '');
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if p_amount not in (10000, 15000, 20000) then return json_build_object('ok', false, 'error', 'bad_amount'); end if;
  if length(ph) = 11 and left(ph, 1) = '1' then ph := substr(ph, 2); end if;
  if nm = '' or length(nm) > 60 then return json_build_object('ok', false, 'error', 'bad_name'); end if;
  if length(ph) <> 10 then return json_build_object('ok', false, 'error', 'bad_phone'); end if;
  if msg is not null and length(msg) > 200 then return json_build_object('ok', false, 'error', 'msg_too_long'); end if;
  perform pg_advisory_xact_lock(hashtext('gift:' || a.cid::text));
  select count(*) into n from public.gift_orders where buyer_id = a.cid and status = 'requested';
  if n >= 3 then return json_build_object('ok', false, 'error', 'too_many'); end if;
  insert into public.gift_orders (buyer_id, amount_cents, to_name, to_phone, message)
    values (a.cid, p_amount, nm, ph, msg) returning * into g;
  return json_build_object('ok', true, 'order', public._gift_public(g));
end $$;

-- ---------- 客人：取消还没付款的申请 ----------
create or replace function public.gift_order_cancel(p_phone text, p_code text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a record; done uuid;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  update public.gift_orders set status = 'cancelled', cancelled_at = now()
   where id = p_id and buyer_id = a.cid and status = 'requested' returning id into done;
  if done is null then return json_build_object('ok', false, 'error', 'not_cancellable'); end if;
  return json_build_object('ok', true);
end $$;

revoke all on function public._gift_public(public.gift_orders) from public, anon, authenticated;
grant execute on function public.gift_orders_mine(text, text) to anon, authenticated;
grant execute on function public.gift_order_create(text, text, integer, text, text, text) to anon, authenticated;
grant execute on function public.gift_order_cancel(text, text, uuid) to anon, authenticated;
