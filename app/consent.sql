-- ============================================================
-- THE ONEA — IPL / DPL 知情同意书（在线签署）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
--
-- 设计：
--   · 你在后台给某位客人生成一次性链接（7 天有效，填完即失效）
--   · 客人打开链接填写并手写签名；之后每次签，会自动带出上一次的答案
--   · 记录只有登录后台的你能看；客人没有任何读取权限，只能通过链接提交
--   · 记录不能被客人修改或删除，便于留档
-- ============================================================

create table if not exists public.consent_links (
  token       text primary key,
  client_id   uuid not null references public.clients(id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '7 days',
  used_at     timestamptz
);

create table if not exists public.consent_forms (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  link_token  text,
  signed_at   timestamptz not null default now(),
  services    text[] not null default '{}',     -- ipl / dpl
  areas       text,
  answers     jsonb not null default '{}',      -- 健康筛查：{ key: { v: "yes"|"no", note: "" } }
  any_yes     boolean not null default false,
  changed     boolean,                          -- 和上一次相比有没有变化（第一次为 null）
  patch       text,                             -- agree / decline
  photo       text,                             -- record / marketing / none
  signer_name text not null,
  signature   text not null,                    -- 手写签名（PNG data URL）
  lang        text,
  user_agent  text
);
create index if not exists consent_forms_client on public.consent_forms (client_id, signed_at desc);

alter table public.consent_links enable row level security;
alter table public.consent_forms enable row level security;

-- 后台（登录的你）可以读；客人（anon）没有任何直接权限
drop policy if exists consent_links_admin on public.consent_links;
create policy consent_links_admin on public.consent_links for all to authenticated using (true) with check (true);
drop policy if exists consent_forms_admin_read on public.consent_forms;
create policy consent_forms_admin_read on public.consent_forms for select to authenticated using (true);

-- ---------- 后台：生成链接 ----------
create or replace function public.consent_link_create(p_client uuid)
returns json language plpgsql security definer set search_path = public as $$
declare t text;
begin
  if auth.role() is distinct from 'authenticated' then raise exception 'not_allowed'; end if;
  if not exists (select 1 from public.clients where id = p_client) then raise exception 'not_found'; end if;
  t := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.consent_links (token, client_id) values (t, p_client);
  return json_build_object('ok', true, 'token', t, 'expires_at', now() + interval '7 days');
end $$;

-- ---------- 客人：打开链接（返回名字和上一次的答案，用于预填） ----------
create or replace function public.consent_link_get(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare l public.consent_links; nm text; last public.consent_forms; n int;
begin
  select * into l from public.consent_links where token = p_token;
  if l.token is null then return json_build_object('ok', false, 'error', 'invalid'); end if;
  if l.used_at is not null then return json_build_object('ok', false, 'error', 'used'); end if;
  if l.expires_at < now() then return json_build_object('ok', false, 'error', 'expired'); end if;
  select name into nm from public.clients where id = l.client_id;
  select * into last from public.consent_forms where client_id = l.client_id order by signed_at desc limit 1;
  select count(*) into n from public.consent_forms where client_id = l.client_id;
  return json_build_object('ok', true, 'name', nm, 'count', n,
    'last', case when last.id is null then null else json_build_object(
      'signed_at', last.signed_at, 'services', last.services, 'areas', last.areas,
      'answers', last.answers, 'patch', last.patch, 'photo', last.photo) end);
end $$;

-- ---------- 客人：提交 ----------
create or replace function public.consent_submit(p_token text, p_form json)
returns json language plpgsql security definer set search_path = public as $$
declare l public.consent_links; j jsonb := p_form::jsonb; sig text; nm text; svc text[]; ans jsonb; prev jsonb; yes boolean;
begin
  select * into l from public.consent_links where token = p_token for update;
  if l.token is null then return json_build_object('ok', false, 'error', 'invalid'); end if;
  if l.used_at is not null then return json_build_object('ok', false, 'error', 'used'); end if;
  if l.expires_at < now() then return json_build_object('ok', false, 'error', 'expired'); end if;

  sig := j->>'signature';
  if sig is null or sig not like 'data:image/png;base64,%' or length(sig) > 300000 then
    return json_build_object('ok', false, 'error', 'signature');
  end if;
  nm := left(trim(coalesce(j->>'signer_name', '')), 120);
  if nm = '' then return json_build_object('ok', false, 'error', 'name'); end if;
  select coalesce(array_agg(x), '{}') into svc
    from jsonb_array_elements_text(coalesce(j->'services', '[]'::jsonb)) x where x in ('ipl', 'dpl');
  if array_length(svc, 1) is null then return json_build_object('ok', false, 'error', 'service'); end if;
  ans := coalesce(j->'answers', '{}'::jsonb);
  if length(ans::text) > 20000 then return json_build_object('ok', false, 'error', 'too_big'); end if;
  select exists (select 1 from jsonb_each(ans) e where e.value->>'v' = 'yes') into yes;
  select answers into prev from public.consent_forms where client_id = l.client_id order by signed_at desc limit 1;

  insert into public.consent_forms (client_id, link_token, services, areas, answers, any_yes, changed,
                                    patch, photo, signer_name, signature, lang, user_agent)
  values (l.client_id, l.token, svc, left(nullif(trim(j->>'areas'), ''), 300), ans, yes,
          case when prev is null then null else prev is distinct from ans end,
          left(j->>'patch', 20), left(j->>'photo', 20), nm, sig, left(j->>'lang', 5), left(j->>'user_agent', 300));
  update public.consent_links set used_at = now() where token = l.token;
  return json_build_object('ok', true);
end $$;

revoke all on function public.consent_link_create(uuid) from public, anon;
grant execute on function public.consent_link_create(uuid) to authenticated;
grant execute on function public.consent_link_get(text) to anon, authenticated;
grant execute on function public.consent_submit(text, json) to anon, authenticated;
