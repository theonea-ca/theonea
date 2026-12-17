-- ============================================================
-- THE ONEA — 肌肤检测报告（皮肤分析仪 PDF）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先运行过：shelf.sql（_shelf_auth）、shelf-compat.sql（_is_admin）。
--
-- 规则：
--   · 后台在客人档案的「皮肤检测记录」里，每一条检测可以：
--       - 填「在线报告链接」（扫报告第一页二维码得到的网址）→ 存在客人档案里
--       - 上传检测仪导出的 report.pdf → 存在这张表里（档案里只记编号）
--   · 客人在 app「我的肌肤档案 → 皮肤检测记录」里点开自己的报告
--   · 客人只能打开自己的报告（手机号 + 访问码验证）
--   · 每份 PDF 最大约 6 MB
-- ============================================================

create table if not exists public.skin_reports (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients(id) on delete cascade,
  file_name   text,
  pdf         text not null check (pdf like 'data:application/pdf;base64,%' and length(pdf) <= 8200000),
  created_at  timestamptz not null default now()
);
create index if not exists skin_reports_client_idx on public.skin_reports (client_id);

-- 客人不能直接读写；后台（已登录的管理员）可以直接读写
alter table public.skin_reports enable row level security;
revoke all on public.skin_reports from anon;
drop policy if exists skin_reports_admin on public.skin_reports;
create policy skin_reports_admin on public.skin_reports for all to authenticated
  using (public._is_admin()) with check (public._is_admin());

-- ---------- 客人：打开自己的一份报告 ----------
create or replace function public.skin_report_pdf(p_phone text, p_code text, p_id uuid)
returns json language plpgsql security definer set search_path = public as $$
declare a record; r record;
begin
  select * into a from public._shelf_auth(p_phone, p_code);
  if a.cid is null then return json_build_object('ok', false, 'error', a.err); end if;
  select pdf, file_name into r from public.skin_reports where id = p_id and client_id = a.cid;
  if r.pdf is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  return json_build_object('ok', true, 'pdf', r.pdf, 'name', r.file_name);
end $$;
revoke all on function public.skin_report_pdf(text, text, uuid) from public;
grant execute on function public.skin_report_pdf(text, text, uuid) to anon, authenticated;
