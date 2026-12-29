-- ============================================================
-- THE ONEA — 2026-12-29 更新（重复运行也安全）
--   1. 护理后「有点担心」：客人发送后存档，并发邮件提醒你
--   2. 会员手册 PDF：存进数据库，只有会员能取
--   3. 时光信：全部私密，后台函数不再返回信的内容
--   4. Shelf Edit：11 类，每类每季最多 3 件；可以分几次提交，提交才用掉名额，删除 / 不用了不退回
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

-- ---------- 4. Shelf Edit：每类 3 个名额 ----------
alter table public.shelf_items add column if not exists submitted_at timestamptz;
alter table public.shelf_items add column if not exists submitted_season text;
alter table public.shelf_items add column if not exists in_draft boolean not null default true;   -- 客人改过、还没提交
alter table public.shelf_edits add column if not exists batch_at timestamptz;                      -- 最早一批还没完成的提交

-- 以前按旧规则整单提交过的：当作已提交
update public.shelf_items i set submitted_at = e.submitted_at, submitted_season = e.season_key, in_draft = false
  from public.shelf_edits e
 where e.client_id = i.client_id and e.submitted_at is not null and e.status <> 'cancelled' and i.submitted_at is null and i.created_at <= e.submitted_at;

-- 名额流水：每提交一件记一条。产品删掉，这条还在，所以名额不会退回
create table if not exists public.shelf_slots (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  season_key  text not null,
  category    text not null,
  item_id     uuid not null,          -- 故意不设外键：产品可以删
  created_at  timestamptz not null default now(),
  unique (season_key, item_id)
);
create index if not exists shelf_slots_idx on public.shelf_slots (client_id, season_key);
alter table public.shelf_slots enable row level security;
revoke all on public.shelf_slots from anon;
drop policy if exists shelf_slots_admin on public.shelf_slots;
create policy shelf_slots_admin on public.shelf_slots for select to authenticated using (public._is_admin());

create or replace function public._shelf_cat_limit() returns int language sql immutable as $$ select 3 $$;
-- 11 个类别；A 醇算在精华里；其他 / 没选 = null
create or replace function public._shelf_cat(c text) returns text language sql immutable as $$
  select case when c = 'retinoid' then 'serum'
    when c in ('remover','cleanser','exfoliant','toner','serum','moisturizer','eye','mask','sunscreen','oil','tool') then c end;
$$;
insert into public.shelf_slots (client_id, season_key, category, item_id)
  select client_id, submitted_season, public._shelf_cat(category), id from public.shelf_items
   where submitted_season is not null and public._shelf_cat(category) is not null
on conflict do nothing;

-- 这一类已经占了几个：已提交的 + 还没提交的草稿
create or replace function public._shelf_cat_taken(p_cid uuid, p_season text, p_cat text, p_except uuid default null)
returns int language sql stable security definer set search_path = public as $$
  select (select count(*) from public.shelf_slots where client_id = p_cid and season_key = p_season and category = p_cat)::int
       + (select count(*) from public.shelf_items where client_id = p_cid and stopped_at is null and submitted_season is distinct from p_season
             and public._shelf_cat(category) = p_cat and id is distinct from p_except)::int;
$$;

-- 规则：本季开通后随时可以加；已提交的不能改；每类不超过 3 件
create or replace function public._shelf_items_guard()
returns trigger language plpgsql security definer set search_path = public as $$
declare e public.shelf_edits; cid uuid := coalesce(new.client_id, old.client_id); c text;
begin
  if coalesce(auth.role(), '') <> 'anon' then return coalesce(new, old); end if;
  if current_setting('onea.shelf_bypass', true) = '1' then return coalesce(new, old); end if;
  e := public._shelf_edit_now(cid);
  if e.id is null then raise exception 'shelf_locked'; end if;
  if tg_op <> 'INSERT' and old.submitted_season = e.season_key then raise exception 'shelf_locked'; end if;
  if tg_op = 'DELETE' then return old; end if;
  perform pg_advisory_xact_lock(hashtext('shelf:' || cid::text));
  c := public._shelf_cat(new.category);
  if c is not null and new.stopped_at is null and public._shelf_cat_taken(cid, e.season_key, c, new.id) >= public._shelf_cat_limit() then
    raise exception 'cat_limit';
  end if;
  new.in_draft := true;
  return new;
end $$;

create or replace function public.shelf_save(p_phone text, p_code text, p_id uuid, p_item json)
returns json language plpgsql security definer set search_path = public as $$
declare a record; j jsonb := p_item::jsonb; nm text; new_id uuid;
begin
  select * into a from _shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;

  nm := left(trim(coalesce(j->>'name','')), 120);
  if nm = '' then return json_build_object('ok', false, 'error', 'name_required'); end if;

  begin
    perform _shelf_img(j->>'thumb', 40000), _shelf_img(j->>'front', 400000), _shelf_img(j->>'ingredients', 400000);
  exception when others then
    return json_build_object('ok', false, 'error', 'photo_too_big');
  end;

  if p_id is null then
    if (select count(*) from shelf_items where client_id = a.cid) >= 60 then
      return json_build_object('ok', false, 'error', 'too_many');
    end if;
    insert into shelf_items (client_id, name, brand, category, usage, opened, note, thumb)
    values (a.cid, nm, left(nullif(trim(j->>'brand'),''),120), left(nullif(j->>'category',''),40),
            left(nullif(j->>'usage',''),40), nullif(j->>'opened','')::date,
            left(nullif(trim(j->>'note'),''),1000), nullif(j->>'thumb',''))
    returning id into new_id;
    insert into shelf_photos (item_id, front, ingredients)
    values (new_id, nullif(j->>'front',''), nullif(j->>'ingredients',''));
  else
    update shelf_items set
      name = nm, brand = left(nullif(trim(j->>'brand'),''),120),
      category = left(nullif(j->>'category',''),40), usage = left(nullif(j->>'usage',''),40),
      opened = nullif(j->>'opened','')::date, note = left(nullif(trim(j->>'note'),''),1000),
      thumb = case when j ? 'thumb' then nullif(j->>'thumb','') else thumb end,
      updated_at = clock_timestamp()
    where id = p_id and client_id = a.cid
    returning id into new_id;
    if new_id is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
    insert into shelf_photos (item_id, front, ingredients)
    values (new_id, nullif(j->>'front',''), nullif(j->>'ingredients',''))
    on conflict (item_id) do update set
      front       = case when j ? 'front'       then nullif(j->>'front','')       else shelf_photos.front end,
      ingredients = case when j ? 'ingredients' then nullif(j->>'ingredients','') else shelf_photos.ingredients end;
  end if;
  return json_build_object('ok', true, 'id', new_id);
end $$;

create or replace function public.shelf_list(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits;
begin
  select * into a from _shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  return json_build_object('ok', true, 'limit', 60,
    'slots', coalesce((select json_object_agg(category, n) from (select category, count(*) n from shelf_slots
        where client_id = a.cid and season_key = e.season_key group by category) x), '{}'::json),
    'items', coalesce((select json_agg(json_build_object(
        'id', s.id, 'name', s.name, 'brand', s.brand, 'category', s.category, 'usage', s.usage,
        'opened', s.opened, 'note', s.note, 'thumb', s.thumb,
        'has_front', p.front is not null, 'has_ingredients', p.ingredients is not null,
        'verdict', s.pub_verdict, 'advice_zh', s.pub_advice_zh, 'advice_en', s.pub_advice_en,
        'created_at', s.created_at, 'published_at', s.published_at,
        'submitted_at', s.submitted_at, 'sent', coalesce(s.submitted_season = e.season_key, false),
        -- 等待查看：还没发布过；或者发布后客人又改过
        'needs_review', s.pub_verdict is null or s.updated_at > s.published_at) order by s.created_at)
      from shelf_items s left join shelf_photos p on p.item_id = s.id
      where s.client_id = a.cid), '[]'::json));
end $$;

-- 客人：提交所有草稿，每件用掉一个名额；季内可以再来
create or replace function public.shelf_edit_submit(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; n int; bad text; v timestamptz := clock_timestamp();
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  perform pg_advisory_xact_lock(hashtext('shelf:' || a.cid::text));
  e := public._shelf_edit_now(a.cid);
  if e.id is null then return json_build_object('ok', false, 'error', 'not_open'); end if;
  if not exists (select 1 from public.shelf_items where client_id = a.cid and stopped_at is null and submitted_season is distinct from e.season_key) then
    return json_build_object('ok', false, 'error', 'empty_shelf'); end if;
  if exists (select 1 from public.shelf_items where client_id = a.cid and stopped_at is null and submitted_season is distinct from e.season_key and public._shelf_cat(category) is null) then
    return json_build_object('ok', false, 'error', 'need_cat'); end if;
  select c into bad from (select distinct public._shelf_cat(category) c from public.shelf_items
      where client_id = a.cid and stopped_at is null and submitted_season is distinct from e.season_key) x
   where public._shelf_cat_taken(a.cid, e.season_key, c) > public._shelf_cat_limit() limit 1;
  if bad is not null then return json_build_object('ok', false, 'error', 'cat_limit', 'cat', bad); end if;

  insert into public.shelf_slots (client_id, season_key, category, item_id)
    select client_id, e.season_key, public._shelf_cat(category), id from public.shelf_items
     where client_id = a.cid and stopped_at is null and submitted_season is distinct from e.season_key;
  get diagnostics n = row_count;
  perform set_config('onea.shelf_bypass', '1', true);
  update public.shelf_items set submitted_at = v, submitted_season = e.season_key, in_draft = false, updated_at = v
   where client_id = a.cid and stopped_at is null and submitted_season is distinct from e.season_key;
  perform set_config('onea.shelf_bypass', '0', true);
  update public.shelf_edits set submitted_at = coalesce(submitted_at, v),
      batch_at = case when status = 'done' or batch_at is null then v else batch_at end, status = 'booked'
   where id = e.id returning * into e;
  return json_build_object('ok', true, 'state', 'submitted', 'n', n, 'edit', row_to_json(e));
end $$;

-- 客人：不用了 / 改回在用（名额不变）
create or replace function public.shelf_set_stopped(p_phone text, p_code text, p_id uuid, p_stopped boolean)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits; i public.shelf_items; c text;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  perform pg_advisory_xact_lock(hashtext('shelf:' || a.cid::text));
  e := public._shelf_edit_now(a.cid);
  if e.id is null then return json_build_object('ok', false, 'error', 'not_open'); end if;
  select * into i from public.shelf_items where id = p_id and client_id = a.cid;
  if i.id is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  c := public._shelf_cat(i.category);
  if not p_stopped and i.stopped_at is not null and i.submitted_season is distinct from e.season_key and c is not null
     and public._shelf_cat_taken(a.cid, e.season_key, c, i.id) >= public._shelf_cat_limit() then
    return json_build_object('ok', false, 'error', 'cat_limit'); end if;
  perform set_config('onea.shelf_bypass', '1', true);
  update public.shelf_items set stopped_at = case when p_stopped then coalesce(stopped_at, now()) end where id = i.id;
  perform set_config('onea.shelf_bypass', '0', true);
  return json_build_object('ok', true);
end $$;

-- 客人：删除（已提交的也可以，名额不退回）
create or replace function public.shelf_delete(p_phone text, p_code text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a record; e public.shelf_edits;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  e := public._shelf_edit_now(a.cid);
  if e.id is null then return json_build_object('ok', false, 'error', 'not_open'); end if;
  perform set_config('onea.shelf_bypass', '1', true);
  delete from public.shelf_items where id = p_id and client_id = a.cid;
  perform set_config('onea.shelf_bypass', '0', true);
  return json_build_object('ok', true);
end $$;

-- 后台：把还没看的退回给客人修改，名额一起退回
create or replace function public.shelf_unlock(p_client uuid)
returns json language plpgsql security definer set search_path = public as $$
declare e public.shelf_edits; ids uuid[];
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  e := public._shelf_edit_now(p_client);
  if e.id is null then return json_build_object('ok', false); end if;
  select array_agg(id) into ids from public.shelf_items where client_id = p_client and submitted_season = e.season_key and needs_review;
  update public.shelf_items set submitted_at = null, submitted_season = null, in_draft = true where id = any(ids);
  delete from public.shelf_slots where season_key = e.season_key and item_id = any(ids);
  if exists (select 1 from public.shelf_items where client_id = p_client and submitted_season = e.season_key) then
    update public.shelf_edits set status = 'done', batch_at = null where id = e.id returning * into e;
  else
    update public.shelf_edits set submitted_at = null, batch_at = null where id = e.id returning * into e;
  end if;
  return json_build_object('ok', true, 'n', coalesce(array_length(ids, 1), 0), 'edit', row_to_json(e));
end $$;

drop function if exists public.shelf_swap_add(text, text, uuid, json);   -- 旧的「换新产品 5 次」
revoke all on function public._shelf_cat_taken(uuid, text, text, uuid) from public, anon, authenticated;
revoke all on function public.shelf_unlock(uuid) from public, anon;
grant execute on function public.shelf_unlock(uuid) to authenticated;
grant execute on function public.shelf_save(text, text, uuid, json), public.shelf_list(text, text), public.shelf_edit_submit(text, text),
  public.shelf_set_stopped(text, text, uuid, boolean), public.shelf_delete(text, text, uuid) to anon, authenticated;

-- ---------- 5. 取消「买前问一问」（从来没有人用过，表留空不删） ----------
drop function if exists public.shelf_ask_save(text, text, json);
