-- ============================================================
-- THE ONEA — 预约页「还不确定 · 到店前帮你选」（2026-12-14）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
--
-- 用途：老客人不知道这次做什么时选它
--   · 预约系统按 120 分钟占位（够做最长的面部护理），不会压到下一位客人
--   · 价格显示「$149 起」，定金照常 $30
--   · 你看完到店前问卷后，在后台点开这个预约 →「定护理」，选好实际护理，
--     预约就会缩短成实际时长，多出来的时间马上重新开放给别人约
--   · 第一次来的新客人请选「初见」（说明里有写）
-- 这个项目不会出现在 theonea.ca/menu 价目表里，只在预约页显示。
-- ============================================================
with tpl as (
  select * from services where cat = 'facial' and active order by sort limit 1
), idtype as (
  select data_type from information_schema.columns
  where table_schema = 'public' and table_name = 'services' and column_name = 'id'
)
insert into services
select (jsonb_populate_record(null::services,
  to_jsonb(tpl) || jsonb_build_object(
    'id', case when (select data_type from idtype) = 'uuid' then gen_random_uuid()::text else 'not_sure' end,
    'cat', 'facial',
    'name_zh', '还不确定 · 到店前帮你选',
    'name_en', 'Not sure yet · We''ll choose together',
    'desc_zh', '不知道这次做什么护理？先约时间就好。预约后请填写到店前问卷，我会根据你的皮肤状况，在到店前一两天微信或邮件告诉你推荐的护理和时长。价格按最终护理结算，定金同样抵扣。第一次来的新客人请直接选「初见」。',
    'desc_en', 'Not sure which treatment to choose? Just book the time. After booking, fill in the pre-visit form and I''ll message or email you a recommended treatment and its length a day or two before your visit. You pay for the treatment we choose, and your deposit goes toward it. First time here? Please choose the First Visit instead.',
    'note_zh', '老客人适用', 'note_en', 'For returning clients',
    'price', 149, 'price_from', true, 'minutes', 120,
    'sort', tpl.sort - 1, 'active', true))).*
from tpl
where not exists (select 1 from services where name_en like 'Not sure yet%');

select id, cat, name_zh, price, price_from, minutes, sort from services where cat in ('first','facial') order by sort;
