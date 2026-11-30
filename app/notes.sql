-- ============================================================
-- THE ONEA — 一签一念 / Healing Notes（客人 app 每天抽一张签）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过 shelf.sql（用到 _shelf_auth 客人验证）。
--
-- 规则：
--   · 每位客人每天（多伦多时间）可以抽一张
--   · 同一位客人在 50 张抽完之前不会抽到重复的，抽完一轮再重新开始
--   · 抽签由服务器决定，客人改不了；记录只能通过「手机号 + 访问码」或登录后台的你读取
-- ============================================================

create table if not exists public.note_draws (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid not null references public.clients(id) on delete cascade,
  note_n     int  not null check (note_n between 1 and 500),
  draw_day   date not null,
  created_at timestamptz not null default now(),
  unique (client_id, draw_day)
);
create index if not exists note_draws_client_idx on public.note_draws (client_id, draw_day desc);

alter table public.note_draws enable row level security;
drop policy if exists note_draws_admin_read on public.note_draws;
create policy note_draws_admin_read on public.note_draws for select to authenticated using (true);
drop policy if exists note_draws_admin_delete on public.note_draws;
create policy note_draws_admin_delete on public.note_draws for delete to authenticated using (true);

-- ---------- 客人：我的签册（今天抽了没有 + 全部记录） ----------
create or replace function public.note_list(p_phone text, p_code text)
returns json language plpgsql security definer set search_path = public as $$
declare a record; d date := (now() at time zone 'America/Toronto')::date;
begin
  select * into a from _shelf_auth(p_phone, p_code);
  if a.err is not null then return json_build_object('ok', false, 'error', a.err); end if;
  return json_build_object('ok', true, 'today', d,
    'draws', coalesce((select json_agg(json_build_object('n', note_n, 'day', draw_day) order by draw_day desc)
                       from note_draws where client_id = a.cid), '[]'::json));
end $$;

-- ---------- 客人：抽今天的签（今天已经抽过就返回今天那张） ----------
create or replace function public.note_draw(p_phone text, p_code text, p_total int default 50)
returns json language plpgsql security definer set search_path = public as $$
declare a record; d date := (now() at time zone 'America/Toronto')::date; tot int := least(greatest(coalesce(p_total, 50), 1), 500);
        cur int; pick int; done_n int;
begin
  select * into a from _shelf_auth(p_phone, p_code);
  if a.err is not null then return json_build_object('ok', false, 'error', a.err); end if;
  select note_n into cur from note_draws where client_id = a.cid and draw_day = d;
  if cur is not null then return json_build_object('ok', true, 'already', true, 'n', cur, 'day', d); end if;

  -- 这一轮已经抽过几张：总次数除以总签数的余数；本轮 = 最近的那几次
  select count(*) % tot into done_n from note_draws where client_id = a.cid;
  select g into pick from generate_series(1, tot) g
   where g not in (select note_n from (select note_n from note_draws where client_id = a.cid order by draw_day desc limit done_n) r)
   order by random() limit 1;

  begin
    insert into note_draws (client_id, note_n, draw_day) values (a.cid, pick, d);
  exception when unique_violation then
    select note_n into pick from note_draws where client_id = a.cid and draw_day = d;   -- 同时点了两次
    return json_build_object('ok', true, 'already', true, 'n', pick, 'day', d);
  end;
  return json_build_object('ok', true, 'already', false, 'n', pick, 'day', d);
end $$;

revoke all on function public.note_list(text, text) from public;
revoke all on function public.note_draw(text, text, int) from public;
grant execute on function public.note_list(text, text) to anon, authenticated;
grant execute on function public.note_draw(text, text, int) to anon, authenticated;
