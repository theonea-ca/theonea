-- ============================================================
-- THE ONEA — 面部护理简介更新（2026-11-30）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 更新 10 项面部护理的中英文简介；价目表、预约页、app 会一起同步。
-- ============================================================
update services set
  desc_zh = '漩涡气泡清洁三重奏 · 疏通毛孔 · 平衡水油',
  desc_en = 'Three-step vortex bubble cleanse · clears pores · balances oil and hydration'
where cat = 'facial' and name_en ilike '%clean slate%';

update services set
  desc_zh = '高周波净痘仪 · LED 光疗 · 舒缓镇静',
  desc_en = 'High-frequency blemish care · LED light therapy · soothing and calming'
where cat = 'facial' and name_en ilike '%clearing%';

update services set
  desc_zh = '色修精华舒缓泛红 · 超声波舒缓导入 · 冷疗镇静',
  desc_en = 'SkinCeuticals Phyto Corrective to calm visible redness · ultrasonic soothing infusion · cold therapy'
where cat = 'facial' and name_en ilike '%blue room%';

update services set
  desc_zh = '注氧管理 · B5 精华补水 · 离子导入',
  desc_en = 'Oxygen infusion · SkinCeuticals B5 hydration · ionic infusion'
where cat = 'facial' and name_en ilike '%water study%';

update services set
  desc_zh = '漩涡气泡清洁 · 微晶焕肤 · 注氧 + OXY-Force 氧疗 · LED 光疗 · 柔软细腻',
  desc_en = 'Vortex bubble cleanse · microdermabrasion · oxygen and OXY-Force infusion · LED light therapy · softer, smoother skin'
where cat = 'facial' and name_en ilike '%soft focus%';

update services set
  desc_zh = 'PHA 温和焕肤 · 注氧管理 · OXY-Force 氧疗 · LED 光疗 · 透亮匀净',
  desc_en = 'Gentle PHA resurfacing · oxygen infusion · OXY-Force · LED light therapy · a clearer, more even glow'
where cat = 'facial' and name_en ilike '%even light%';

update services set
  desc_zh = '面肩颈轮廓护理 · 筋膜小颜仪 · LED 光疗 · 紧致轮廓',
  desc_en = 'Face, neck and shoulder contouring · fascia sculpting device · LED light therapy · firmer-looking contours'
where cat = 'facial' and name_en ilike '%sculpture%';

update services set
  desc_zh = '美特丽珍安瓶针对性导入 · LED 修护',
  desc_en = 'Targeted professional ampoule · LED recovery'
where cat = 'facial' and name_en ilike '%microneedling%';

update services set
  desc_zh = '黑 B.A. 专属套组 · 专业面部按摩 · 肩颈按摩 · 吸附清洁 · 头部放松',
  desc_en = 'A POLA Black B.A. set opened just for you · professional facial massage · neck and shoulder massage · gentle suction cleanse · scalp relaxation'
where cat = 'facial' and name_en ilike '%pola%';

update services set
  desc_zh = '魔法泡泡深层清洁 · 注氧管理 · 面部按摩 · 眼周护理',
  desc_en = 'Japanese bubble deep cleanse · oxygen infusion · facial massage · eye care'
where cat = 'facial' and name_en ilike '%final frame%';

select name_zh, name_en, desc_zh, desc_en from services where cat = 'facial' order by sort;
