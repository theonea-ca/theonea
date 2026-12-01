-- ============================================================
-- THE ONEA — 身体护理 · 背部按摩更新（2026-11-30）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 一共 40 分钟：30 分钟背部按摩 + 赠送 10 分钟真空气罐（不再提供热石）。
-- 价格不变；时长改为 40 分钟，预约系统会按 40 分钟排时段。
-- ============================================================
update services set
  minutes = 40,
  desc_zh = '30 分钟背部按摩 · 赠送 10 分钟真空气罐 · 舒缓背部紧绷',
  desc_en = '30-minute back massage · plus 10 minutes of complimentary vacuum cupping · eases back tension'
where cat = 'body' and (name_zh like '%按摩%' or name_en ilike '%massage%');

select name_zh, name_en, price, minutes, desc_zh, desc_en from services where cat = 'body' order by sort;
