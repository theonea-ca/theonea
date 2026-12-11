-- ============================================================
-- THE ONEA — 客人档案加邮箱 / Client email on profile
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql（_shelf_auth）。
--
-- 做了什么：
--   1. clients 表加 email 一栏（后台档案里可以填、可以改）
--   2. 客人在 app「我的会员 → 联系方式」可以查看、填写、修改自己的邮箱
--   3. 自动补齐：档案里还没有邮箱的客人，
--        · 在网上预约时填了邮箱 → 自动存进档案
--        · 到店前问卷里填了邮箱 → 自动存进档案
--      已经有邮箱的不会被覆盖
--   4. 第一次运行时，用过去的预约和问卷，把现有客人的邮箱补上
-- ============================================================

alter table public.clients add column if not exists email text;

-- ---------- 内部：邮箱格式（统一小写、去空格；格式不对返回 null） ----------
create or replace function public._clean_email(p text)
returns text language sql immutable as $$
  select case when lower(btrim(coalesce(p,''))) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(btrim(p)) <= 120
              then lower(btrim(p)) end;
$$;

-- ---------- 内部：手机号统一成 10 位数字 ----------
create or replace function public._norm_phone(p text)
returns text language sql immutable as $$
  select case when length(d) = 11 and left(d, 1) = '1' then substr(d, 2) else d end
  from (select regexp_replace(coalesce(p,''), '\D', '', 'g') as d) t;
$$;

-- ---------- 内部：给还没有邮箱的客人补上 ----------
create or replace function public._fill_client_email(p_phone text, p_email text)
returns void language plpgsql security definer set search_path = public as $$
declare e text := public._clean_email(p_email); ph text := public._norm_phone(p_phone);
begin
  if e is null or length(ph) <> 10 then return; end if;
  update public.clients set email = e
   where phone = ph and (email is null or btrim(email) = '');
end $$;

-- ---------- 自动补齐：网上预约 ----------
create or replace function public._bookings_fill_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is not null then perform public._fill_client_email(new.phone, new.email); end if;
  return new;
end $$;
drop trigger if exists bookings_fill_email on public.bookings;
create trigger bookings_fill_email after insert or update of email on public.bookings
  for each row execute function public._bookings_fill_email();

-- ---------- 自动补齐：到店前问卷（邮箱在 answers 里的「邮箱」） ----------
create or replace function public._intake_fill_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public._fill_client_email(new.phone, new.answers->>'邮箱');
  return new;
end $$;
drop trigger if exists intake_fill_email on public.intake_submissions;
create trigger intake_fill_email after insert on public.intake_submissions
  for each row execute function public._intake_fill_email();

-- ---------- 新建客人档案时，如果以前预约 / 问卷里有邮箱，也自动带上 ----------
create or replace function public._clients_default_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email is null or btrim(new.email) = '' then
    new.email := coalesce(
      (select public._clean_email(b.email) from public.bookings b
        where public._norm_phone(b.phone) = new.phone and public._clean_email(b.email) is not null
        order by b.start_at desc limit 1),
      (select public._clean_email(i.answers->>'邮箱') from public.intake_submissions i
        where public._norm_phone(i.phone) = new.phone and public._clean_email(i.answers->>'邮箱') is not null
        order by i.created_at desc limit 1));
  else
    new.email := coalesce(public._clean_email(new.email), new.email);
  end if;
  return new;
end $$;
drop trigger if exists clients_default_email on public.clients;
create trigger clients_default_email before insert on public.clients
  for each row execute function public._clients_default_email();

-- ---------- 一次性：用过去的记录补上现有客人的邮箱（最新的一条优先） ----------
update public.clients c set email = x.e
  from (select distinct on (ph) ph, e from (
          select public._norm_phone(phone) ph, public._clean_email(email) e, start_at as at from public.bookings
          union all
          select public._norm_phone(phone), public._clean_email(answers->>'邮箱'), created_at from public.intake_submissions
        ) s where e is not null order by ph, at desc) x
 where c.phone = x.ph and (c.email is null or btrim(c.email) = '');

-- ---------- 客人：查看自己的联系方式 ----------
create or replace function public.client_contact(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; c public.clients;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  select * into c from public.clients where id = a.cid;
  return json_build_object('ok', true, 'phone', c.phone, 'email', c.email);
end $$;

-- ---------- 客人：填写 / 修改自己的邮箱（填空 = 删除） ----------
create or replace function public.client_set_email(p_phone text, p_code text, p_email text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e text := public._clean_email(p_email);
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if e is null and btrim(coalesce(p_email,'')) <> '' then return json_build_object('ok', false, 'error', 'bad_email'); end if;
  update public.clients set email = e where id = a.cid;
  return json_build_object('ok', true, 'email', e);
end $$;

revoke all on function public._fill_client_email(text, text) from public, anon, authenticated;
grant execute on function public.client_contact(text, text) to anon, authenticated;
grant execute on function public.client_set_email(text, text, text) to anon, authenticated;
