-- ============================================================
-- THE ONEA — 2026-12-29 更新（重复运行也安全）
--   1. 护理后「有点担心」：客人发送后存档，并发邮件提醒你
--   2. 会员手册 PDF：存进数据库，只有会员能取
--   3. 时光信：全部私密，后台函数不再返回信的内容
-- ============================================================

-- ---------- 1. 有点担心 ----------
create table if not exists public.care_worries (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  visit_day   date not null,
  care        text,
  note        text check (length(note) <= 500),
  sends       int not null default 1,
  created_at  timestamptz not null default now(),
  handled_at  timestamptz,
  unique (client_id, visit_day)
);
alter table public.care_worries enable row level security;
revoke all on public.care_worries from anon;
drop policy if exists care_worries_admin on public.care_worries;
create policy care_worries_admin on public.care_worries for all to authenticated
  using (public._is_admin()) with check (public._is_admin());

create or replace function public.care_worry(p_phone text, p_code text, p_day date, p_care text default null, p_note text default null)
returns json language plpgsql security definer set search_path = public as $$
declare a record; d date := public._tor_today(); w public.care_worries; nm text; s jsonb;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if p_day is null or p_day > d + 1 or p_day < d - 60 then return json_build_object('ok', false, 'error', 'bad_date'); end if;
  insert into public.care_worries (client_id, visit_day, care, note)
    values (a.cid, p_day, left(p_care, 40), nullif(left(btrim(coalesce(p_note, '')), 500), ''))
  on conflict (client_id, visit_day) do update
    set care = excluded.care, note = coalesce(excluded.note, care_worries.note), sends = care_worries.sends + 1, created_at = now(), handled_at = null
  returning * into w;
  if w.sends <= 5 then   -- 同一次护理最多发 5 封提醒
    begin
      s := public.onea_mail_settings();
      select onea_h(coalesce(nullif(btrim(name), ''), '客人')) into nm from public.clients where id = a.cid;
      -- 邮件里不写皮肤情况，只提醒你登录后台看
      perform onea_send_mail(s->>'owner', '护理后有点担心 · 请联系客人',
        onea_mail_wrap(nm || ' 护理后有点担心', '<p style="font-size:14px;line-height:1.8">' || nm || ' 在 app 里点了「有点担心」（' || to_char(p_day, 'YYYY-MM-DD') || ' 的护理）。请登录后台查看，并尽快联系她。</p>'
          || '<a href="' || (s->>'admin') || '" style="display:inline-block;background:#1E1E1E;color:#F7F6F2;text-decoration:none;padding:12px 20px;border-radius:99px;font-size:13.5px">打开后台</a>'));
    exception when others then raise warning 'care_worry mail failed: %', sqlerrm;   -- 邮件失败也已存档，后台看得到
    end;
  end if;
  return json_build_object('ok', true);
end $$;
revoke all on function public.care_worry(text, text, date, text, text) from public;
grant execute on function public.care_worry(text, text, date, text, text) to anon, authenticated;

-- ---------- 2. 会员手册 ----------
create table if not exists public.kit_files (
  lang        text primary key check (lang in ('zh', 'en')),
  pdf         text not null check (pdf like 'data:application/pdf;base64,%' and length(pdf) <= 8200000),
  file_name   text,
  updated_at  timestamptz not null default now()
);
alter table public.kit_files enable row level security;
revoke all on public.kit_files from anon;
drop policy if exists kit_files_admin on public.kit_files;
create policy kit_files_admin on public.kit_files for all to authenticated
  using (public._is_admin()) with check (public._is_admin());

create or replace function public.member_kit_pdf(p_phone text, p_code text, p_lang text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; r record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  if not coalesce(public.is_member_phone((select phone from public.clients where id = a.cid)), false) then
    return json_build_object('ok', false, 'error', 'not_member'); end if;
  select pdf, file_name into r from public.kit_files where lang = p_lang;
  if r.pdf is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  return json_build_object('ok', true, 'pdf', r.pdf, 'name', r.file_name);
end $$;
revoke all on function public.member_kit_pdf(text, text, text) from public;
grant execute on function public.member_kit_pdf(text, text, text) to anon, authenticated;

-- ---------- 3. 时光信全部私密 ----------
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
    values (a.cid, b, d, dl, false, th) returning * into r;
  if th = 'ny2027' then
    update public.future_letters set ny_no = (select coalesce(max(ny_no), 0) + 1 from public.future_letters) where id = r.id returning * into r;
  end if;
  return json_build_object('ok', true, 'id', r.id, 'written', r.written_on, 'deliver', r.deliver_on, 'share', r.share_ok, 'theme', r.theme, 'ny_no', r.ny_no);
end $$;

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
    'ny',      public._ny_status(null));
end $$;
