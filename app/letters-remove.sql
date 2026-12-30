-- ============================================================
-- THE ONEA — 停用时光信（2026-12-30）
-- 没有客人参加过，活动取消。停掉每天寄信的任务，客人端函数不再开放。
-- 保留 _tor_today()：心意礼物、护理问候还在用。
-- 以后想恢复：重新运行 letters.sql 和 dec29-update.sql 第 3 部分。
-- ============================================================
select cron.unschedule('onea-letters-daily') where exists (select 1 from cron.job where jobname = 'onea-letters-daily');
revoke execute on function public.letter_list(text, text) from public, anon, authenticated;
revoke execute on function public.letter_write(text, text, text, int, date, boolean, text) from public, anon, authenticated;
revoke execute on function public.letter_open(text, text, uuid) from public, anon, authenticated;
