-- ============================================================
-- THE ONEA — 肤色分型（Fitzpatrick）：护理师确认的结果
-- 客人的答案存在 consent_forms.answers.phototype；这里只存你确认的分型。
-- client_comfort 只有登录后台能读，客人看不到。重复运行也安全。
-- ============================================================
alter table public.client_comfort add column if not exists phototype smallint check (phototype between 1 and 6);
alter table public.client_comfort add column if not exists phototype_at timestamptz;
notify pgrst, 'reload schema';
