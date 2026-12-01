-- ============================================================
-- THE ONEA — 加选护理（经典护理）简介更新（2026-11-30）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 只改眼周、唇部、肩颈、手部四项；POLA 臻选护理不动。
-- ============================================================
update services set
  desc_zh = '眼部按摩 · 微电流导入 · 玉石冷敷眼膜 · 眼霜 · 改善浮肿 · 改善干纹 · 提亮眼周',
  desc_en = 'Eye massage · microcurrent infusion · cooling jade eye mask · eye cream · less puffiness · softer dry lines · a brighter eye area'
where cat = 'addon' and name_zh like '%眼周%' and name_en not ilike '%pola%';

update services set
  desc_zh = '角质管理 · 唇部精华导入 · 唇膜 · 唇膏 · 深层滋养 · 改善干燥',
  desc_en = 'Gentle exfoliation · lip serum infusion · lip mask · lip balm · deep nourishment · relief for dry lips'
where cat = 'addon' and name_zh like '%唇%' and name_en not ilike '%pola%';

update services set
  desc_zh = '角质管理 · 肩颈按摩 · 颈膜 · 颈霜 · 舒缓紧绷 · 柔润颈部',
  desc_en = 'Gentle exfoliation · neck and shoulder massage · neck mask · neck cream · eases tension · a smoother-feeling neck'
where cat = 'addon' and name_zh like '%肩颈%' and name_en not ilike '%pola%';

update services set
  desc_zh = '角质管理 · 手部按摩 · 手膜 · 温热蜡疗 · 深层修护 · 改善粗糙',
  desc_en = 'Gentle exfoliation · hand massage · hand mask · warm paraffin wrap · deep repair · softer, smoother hands'
where cat = 'addon' and name_zh like '%手部%' and name_en not ilike '%pola%';

select name_zh, name_en, desc_zh, desc_en from services where cat = 'addon' order by sort;
