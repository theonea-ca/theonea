-- ============================================================
-- THE ONEA — 会员福利更新（2026-11-29）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
--   1. 新增预约项目「18 项皮肤检测」$20，15 分钟（只能搭配护理预约）
--   2. 预约页判断会员：4 周以后的时段只有会员能约
-- ============================================================

-- ---------- 0. 允许新的项目分类 check（预约项目表对分类有限制） ----------
do $$
declare cats text;
begin
  select string_agg(quote_literal(c), ',') into cats from (
    select distinct cat as c from public.services where cat is not null
    union select unnest(array['first','facial','addon','shelf','body','ipl','dpl','check'])
  ) t;
  alter table public.services drop constraint if exists services_cat_check;
  execute 'alter table public.services add constraint services_cat_check check (cat in (' || cats || '))';
end $$;

-- ---------- 1. 18 项皮肤检测 ----------
-- 以第一个加选护理为模板复制其他设置，只改名称、描述、价格、时长和分类
with tpl as (
  select * from services where cat = 'addon' order by sort limit 1
), idtype as (
  select data_type from information_schema.columns
  where table_schema = 'public' and table_name = 'services' and column_name = 'id'
)
insert into services
select (jsonb_populate_record(null::services,
  to_jsonb(tpl) || jsonb_build_object(
    'id', case when (select data_type from idtype) = 'uuid' then gen_random_uuid()::text else 'skin_check' end,
    'cat', 'check',
    'name_en', '18-Point Skin Check', 'name_zh', '18 项皮肤检测',
    'desc_en', 'Device skin analysis across 18 measures, saved to your skin profile. Included in the First Visit; free once a season for members.',
    'desc_zh', '用皮肤检测仪做 18 项检测，结果记录在你的皮肤档案里。新客初见已包含；会员每季免费一次。',
    'note_en', null, 'note_zh', null,
    'price', 20, 'price_from', false, 'minutes', 15,
    'sort', tpl.sort - 1, 'active', true))).*
from tpl
where not exists (select 1 from services where cat = 'check');

-- ---------- 2. 预约页：这个手机号是不是会员 ----------
-- 规则和 app 一致：储值过（开关或有充值记录）= 会员；或到店满 3 次，且最近一次到店在 365 天内
create or replace function public.is_member_phone(p_phone text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  d text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  c record; dates date[]; prior int; visits int; last date; today date := (now() at time zone 'America/Toronto')::date;
begin
  if length(d) = 11 and left(d, 1) = '1' then d := substr(d, 2); end if;
  if length(d) < 10 then return false; end if;
  select id, data into c from clients where regexp_replace(coalesce(phone, ''), '\D', '', 'g') in (d, '1' || d) limit 1;
  if c.id is null then return false; end if;

  if coalesce((c.data->'member'->>'prepaid')::boolean, false) then return true; end if;
  -- 有充值且没有全部退款（充值 + 退款 > 0）
  if (select coalesce(sum(paid_cents), 0) from balance_transactions where client_id = c.id and type in ('topup','refund')) > 0 then return true; end if;

  select coalesce(array_agg(distinct (h->>'date')::date), '{}') into dates
    from jsonb_array_elements(coalesce(c.data->'history', '[]'::jsonb)) h
   where coalesce(h->>'date', '') ~ '^\d{4}-\d{2}-\d{2}$' and (h->>'date')::date <= today;
  prior := greatest(0, floor(coalesce((c.data->'member'->>'priorVisits')::numeric, 0))::int);
  visits := coalesce(array_length(dates, 1), 0) + prior;
  if visits < 3 then return false; end if;

  select max(x) into last from unnest(dates) x;
  if last is null and prior > 0 then last := nullif(c.data->>'since', '')::date; end if;
  return last is null or last + 365 >= today;
exception when others then
  return false;
end $$;

revoke all on function public.is_member_phone(text) from public;
grant execute on function public.is_member_phone(text) to anon, authenticated;

-- 看结果
select cat, name_en, name_zh, price, minutes, active from services where cat in ('check', 'addon') order by sort;
