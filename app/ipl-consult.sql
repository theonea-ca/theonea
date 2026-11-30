-- ============================================================
-- THE ONEA — 光子面诊 + 光斑测试（2026-11-29）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
--   第一次做光子嫩肤：先约这个免费项目（含 18 项皮肤检测 + 光斑测试），
--   1–2 天后没有不良反应，再预约完整的光子护理。
-- ============================================================
with tpl as (
  select * from services where cat = 'ipl' order by sort limit 1
), idtype as (
  select data_type from information_schema.columns
  where table_schema = 'public' and table_name = 'services' and column_name = 'id'
)
insert into services
select (jsonb_populate_record(null::services,
  to_jsonb(tpl) || jsonb_build_object(
    'id', case when (select data_type from idtype) = 'uuid' then gen_random_uuid()::text else 'ipl_consult' end,
    'cat', 'ipl',
    'name_en', 'IPL Consultation & Patch Test', 'name_zh', '光子面诊 + 光斑测试',
    'desc_en', 'Required before your first IPL. A consultation, an 18-point skin check and a small patch test. If your skin is comfortable after 1–2 days, we book your full treatment.',
    'desc_zh', '第一次做光子前必做：面诊、18 项皮肤检测和小范围光斑测试。回家观察 1–2 天，没有不适再预约完整的光子护理。',
    'note_en', null, 'note_zh', null,
    'price', 0, 'price_from', false, 'minutes', 30,
    'sort', tpl.sort - 1, 'active', true))).*
from tpl
where not exists (select 1 from services where name_en = 'IPL Consultation & Patch Test');

-- 18 项皮肤检测的说明里加上「光子面诊已包含」
update services set
  desc_zh = '用皮肤检测仪做 18 项检测，结果记录在你的皮肤档案里。新客初见和光子面诊已包含；会员每季免费一次。',
  desc_en = 'Device skin analysis across 18 measures, saved to your skin profile. Included in the First Visit and the IPL consultation; free once a season for members.'
where cat = 'check';

select id, cat, name_zh, price, minutes, sort from services where cat in ('ipl','check') order by cat, sort;
