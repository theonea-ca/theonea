-- ============================================================
-- THE ONEA — 待定护理（到店再决定项目）（2026-12-15）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
--   只在后台「帮 TA 预约」里出现：90 分钟 · $149，先占一个时段，
--   到店看皮肤再决定做哪个项目。不会出现在预约页和价目表。
-- ============================================================
with tpl as (
  select * from services where cat = 'facial' order by sort limit 1
), idtype as (
  select data_type from information_schema.columns
  where table_schema = 'public' and table_name = 'services' and column_name = 'id'
)
insert into services
select (jsonb_populate_record(null::services,
  to_jsonb(tpl) || jsonb_build_object(
    'id', case when (select data_type from idtype) = 'uuid' then gen_random_uuid()::text else 'tbd_treatment' end,
    'cat', 'tbd',
    'name_en', 'Treatment TBD — decided in studio', 'name_zh', '待定护理（到店再决定项目）',
    'desc_en', 'A 90-minute slot held for you. We''ll look at your skin together in the studio and choose the treatment then.',
    'desc_zh', '先为你预留 90 分钟。到店后一起看皮肤状态，再决定当天做哪个护理。',
    'note_en', null, 'note_zh', null,
    'price', 149, 'price_from', false, 'minutes', 90,
    'sort', (select coalesce(min(sort), 0) - 1 from services), 'active', true))).*
from tpl
where not exists (select 1 from services where cat = 'tbd');

select id, cat, name_zh, name_en, price, minutes, active from services where cat = 'tbd';
