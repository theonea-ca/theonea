-- ============================================================
-- THE ONEA — 时光信 · Letters to Future Me
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过：shelf.sql（_shelf_auth）、shelf-compat.sql（_is_admin）、client-email.sql（_clean_email），
--               以及预约邮件那一套发信函数（onea_send_mail / onea_mail_wrap / onea_bi / onea_h）。
--
-- 规则：
--   · 客人在 app 里写一封信给未来的自己，选 3 个月 / 6 个月 / 1 年后，或自选日期（1 个月 – 3 年）
--   · 信写完立刻封存：到日期之前，客人自己也看不到内容，只看到倒计时
--   · 到日期那天（多伦多时间上午约 10 点），系统发一封双语邮件提醒客人登录 app 拆信
--     （客人没有邮箱也没关系，打开 app 首页就会看到「你有一封来自过去的信」）
--   · 每人每天最多写 1 封，同时最多 5 封在路上
--   · 首期「写给自己的100封信」（2027 新年信）：2026 年 12 月 24 日平安夜开始，满 100 位客人或 2 月 28 日结束（先到为准）
--     每位客人一封新年信，统一在 2028 年 1 月 1 日寄达，用限定的 2027 信封和火漆印
--     每位参与者按顺序拿到编号 No.001 – No.100（私密的信也算），app 里可以保存电子纪念卡
--     试营业预热：网址加 ?ny=1 可以提前写，提前写的也算在 100 位里
--   · 客人可以勾选「愿意匿名分享到 100 Letters」——只有勾选的信，后台才看得到内容，并自动编号 No.1、No.2…
--     没勾选的信，后台只显示数量，看不到内容
-- ============================================================

create table if not exists public.future_letters (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  body        text not null check (length(btrim(body)) between 1 and 2000),
  written_on  date not null,
  deliver_on  date not null,
  share_ok    boolean not null default false,
  share_no    int unique,
  opened_at   timestamptz,
  emailed_at  timestamptz,
  theme       text,              -- 'ny2027' = 2027 新年信（限定信封）
  ny_no       int unique,        -- 首期参与编号 1–100
  created_at  timestamptz not null default now(),
  check (deliver_on > written_on)
);
alter table public.future_letters add column if not exists theme text;
alter table public.future_letters add column if not exists ny_no int unique;

create or replace function public._tor_today() returns date language sql stable as $$
  select (now() at time zone 'America/Toronto')::date;
$$;

-- 首期活动设置（要改截止日或人数，改这里再运行一次）
create or replace function public._ny_cfg() returns json language sql immutable as $$
  select json_build_object('end', '2027-02-28', 'max', 100, 'deliver', '2028-01-01');
$$;
create or replace function public._ny_status(p_cid uuid) returns json language sql stable security definer set search_path = public as $$
  select json_build_object('count', (select count(*) from public.future_letters where ny_no is not null),
    'max', (_ny_cfg()->>'max')::int, 'end', _ny_cfg()->>'end',
    'mine', (select ny_no from public.future_letters where client_id = p_cid and ny_no is not null),
    'open', public._tor_today() <= (_ny_cfg()->>'end')::date
            and (select count(*) from public.future_letters where ny_no is not null) < (_ny_cfg()->>'max')::int);
$$;
create index if not exists future_letters_client_idx on public.future_letters (client_id, deliver_on);
create index if not exists future_letters_due_idx on public.future_letters (deliver_on) where emailed_at is null and opened_at is null;

-- 不开放任何直接读写：客人和后台都只能通过下面的函数
alter table public.future_letters enable row level security;
revoke all on public.future_letters from anon, authenticated;


-- ---------- 客人：我的信（未到期的只给日期，不给内容） ----------
create or replace function public.letter_list(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; d date := public._tor_today();
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true, 'today', d, 'ny', public._ny_status(a.cid),
    'letters', coalesce((select json_agg(json_build_object(
        'id', id, 'written', written_on, 'deliver', deliver_on, 'share', share_ok,
        'ready', deliver_on <= d, 'opened', opened_at is not null, 'theme', theme, 'ny_no', ny_no,
        'body', case when deliver_on <= d then body end)
      order by deliver_on, created_at) from public.future_letters where client_id = a.cid), '[]'::json));
end $$;

-- ---------- 客人：写信 ----------
-- p_months：3 / 6 / 12；或者 p_months = 0 并给 p_on（自选日期）
drop function if exists public.letter_write(text, text, text, int, date, boolean);
create or replace function public.letter_write(p_phone text, p_code text, p_body text, p_months int, p_on date default null, p_share boolean default false, p_theme text default null)
returns json language plpgsql security definer set search_path = public as $$
declare a record; d date := public._tor_today(); dl date; b text := btrim(coalesce(p_body, '')); n int; r public.future_letters; th text;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if length(b) < 1 then return json_build_object('ok', false, 'error', 'empty'); end if;
  if length(b) > 2000 then return json_build_object('ok', false, 'error', 'too_long'); end if;

  if p_theme = 'ny2027' then
    perform pg_advisory_xact_lock(hashtext('onea_letter_ny_no'));
    if d > (_ny_cfg()->>'end')::date then return json_build_object('ok', false, 'error', 'ny_over'); end if;
    if exists (select 1 from public.future_letters where client_id = a.cid and ny_no is not null) then
      return json_build_object('ok', false, 'error', 'ny_done'); end if;
    if (select count(*) from public.future_letters where ny_no is not null) >= (_ny_cfg()->>'max')::int then
      return json_build_object('ok', false, 'error', 'ny_full'); end if;
    th := 'ny2027'; dl := (_ny_cfg()->>'deliver')::date;
  elsif coalesce(p_months, 0) in (3, 6, 12) then dl := (d + make_interval(months => p_months))::date;
  elsif p_on is not null and p_on >= (d + interval '1 month')::date and p_on <= (d + interval '3 years')::date then dl := p_on;
  else return json_build_object('ok', false, 'error', 'bad_date'); end if;

  if exists (select 1 from public.future_letters where client_id = a.cid and written_on = d) then
    return json_build_object('ok', false, 'error', 'one_per_day'); end if;
  select count(*) into n from public.future_letters where client_id = a.cid and deliver_on > d;
  if n >= 5 then return json_build_object('ok', false, 'error', 'too_many'); end if;

  insert into public.future_letters (client_id, body, written_on, deliver_on, share_ok, theme)
    values (a.cid, b, d, dl, coalesce(p_share, false), th) returning * into r;
  if th = 'ny2027' then
    update public.future_letters set ny_no = (select coalesce(max(ny_no), 0) + 1 from public.future_letters) where id = r.id returning * into r;
  end if;
  if r.share_ok then
    perform pg_advisory_xact_lock(hashtext('onea_letter_share_no'));
    update public.future_letters set share_no = (select coalesce(max(share_no), 0) + 1 from public.future_letters) where id = r.id;
  end if;
  return json_build_object('ok', true, 'id', r.id, 'written', r.written_on, 'deliver', r.deliver_on, 'share', r.share_ok, 'theme', r.theme, 'ny_no', r.ny_no);
end $$;

-- ---------- 客人：拆信（到期了才能拆） ----------
create or replace function public.letter_open(p_phone text, p_code text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a record; r public.future_letters;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  select * into r from public.future_letters where id = p_id and client_id = a.cid;
  if r.id is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  if r.deliver_on > public._tor_today() then return json_build_object('ok', false, 'error', 'sealed'); end if;
  update public.future_letters set opened_at = coalesce(opened_at, now()) where id = r.id;
  return json_build_object('ok', true, 'id', r.id, 'body', r.body, 'written', r.written_on, 'deliver', r.deliver_on, 'theme', r.theme, 'ny_no', r.ny_no);
end $$;

-- ---------- 后台：统计 + 愿意分享的信（匿名，按编号） ----------
create or replace function public.letter_admin()
returns json language plpgsql security definer set search_path = public as $$
declare d date := public._tor_today();
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  return json_build_object('ok', true,
    'total',   (select count(*) from public.future_letters),
    'writers', (select count(distinct client_id) from public.future_letters),
    'sealed',  (select count(*) from public.future_letters where deliver_on > d),
    'opened',  (select count(*) from public.future_letters where opened_at is not null),
    'next',    (select min(deliver_on) from public.future_letters where deliver_on > d),
    'ny',      public._ny_status(null),
    'shared',  coalesce((select json_agg(json_build_object('no', share_no, 'body', body, 'written', written_on, 'theme', theme) order by share_no)
                 from public.future_letters where share_ok and share_no is not null), '[]'::json));
end $$;

-- ---------- 每天：到期的信发邮件提醒 ----------
create or replace function public.letter_mail_due()
returns int language plpgsql security definer set search_path = public as $$
declare r record; n int := 0; nm text;
  btn text := 'display:inline-block;background:#1E1E1E;color:#F7F6F2;text-decoration:none;padding:12px 20px;border-radius:99px;font-size:13.5px;margin:6px 6px 0 0';
begin
  for r in
    select l.id, l.written_on, l.theme, c.name, public._clean_email(c.email) as em
      from public.future_letters l join public.clients c on c.id = l.client_id
     where l.deliver_on <= public._tor_today() and l.emailed_at is null and l.opened_at is null
       and public._clean_email(c.email) is not null
  loop
    nm := onea_h(coalesce(nullif(btrim(r.name), ''), '你'));
    begin
      perform onea_send_mail(r.em,
        case when r.theme = 'ny2027' then '新年快乐 · 你有一封来自一年前的信 · Happy New Year — a letter from a year ago'
             else '你有一封来自过去的信 · A letter from your past self' end,
        onea_mail_wrap(nm || '，你有一封来自过去的信 ✉️<br><span style="font-size:15px;color:#5C584F">Hi ' || nm || ', a letter from your past self has arrived</span>',
          onea_bi('这封信是你在 <b>' || to_char(r.written_on, 'YYYY年FMMM月FMDD日') || '</b> 写给自己的，今天终于到了。<br>找一个安静的时刻，登录 The ONEA app 拆开它吧。',
                  'You wrote this letter to yourself on <b>' || to_char(r.written_on, 'FMMonth FMDD, YYYY') || '</b>, and today it''s here.<br>Find a quiet moment and open it in The ONEA app.')
          || '<a href="https://theonea.ca/app/" style="' || btn || '">拆开这封信 · Open my letter</a>'));
      update public.future_letters set emailed_at = now() where id = r.id;
      n := n + 1;
    exception when others then
      raise warning 'letter mail failed for %: %', r.id, sqlerrm;   -- 这封明天再试
    end;
  end loop;
  return n;
end $$;

revoke all on function public._ny_status(uuid) from public, anon, authenticated;
revoke all on function public.letter_list(text, text) from public;
revoke all on function public.letter_write(text, text, text, int, date, boolean, text) from public;
revoke all on function public.letter_open(text, text, uuid) from public;
revoke all on function public.letter_admin() from public, anon;
revoke all on function public.letter_mail_due() from public, anon, authenticated;
grant execute on function public.letter_list(text, text) to anon, authenticated;
grant execute on function public.letter_write(text, text, text, int, date, boolean, text) to anon, authenticated;
grant execute on function public.letter_open(text, text, uuid) to anon, authenticated;
grant execute on function public.letter_admin() to authenticated;

-- ---------- 定时：每天 15:00 UTC（多伦多冬令时上午 10 点 / 夏令时上午 11 点） ----------
select cron.schedule('onea-letters-daily', '0 15 * * *', $$select public.letter_mail_due()$$);
