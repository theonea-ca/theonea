-- ============================================================
-- THE ONEA — 会员等级（2026-12-15）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 预约页判断会员时，到店次数改成和 app 一样的算法：
--   只按到店次数，同一天做几项（含加选）都算 1 次；
--   当天只有「会员赠送 · 眼部 / 手部」或「其他免费项目」记录的不计次。
-- 其他规则不变：储值 = 会员；满 3 次或试营业赠送，且最近一次到店 / 赠送日在 365 天内 = 会员。
-- ============================================================

create or replace function public.is_member_phone(p_phone text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  d text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  c record; dates date[]; cnt int; prior int; visits int; last date; gift date; gifted boolean;
  today date := (now() at time zone 'America/Toronto')::date;
begin
  if length(d) = 11 and left(d, 1) = '1' then d := substr(d, 2); end if;
  if length(d) < 10 then return false; end if;
  select id, data into c from clients where regexp_replace(coalesce(phone, ''), '\D', '', 'g') in (d, '1' || d) limit 1;
  if c.id is null then return false; end if;

  if coalesce((c.data->'member'->>'prepaid')::boolean, false) then return true; end if;
  if exists (select 1 from balance_transactions where client_id = c.id and type = 'topup') then return true; end if;

  select coalesce(array_agg(distinct (h->>'date')::date), '{}') into dates
    from jsonb_array_elements(coalesce(c.data->'history', '[]'::jsonb)) h
   where coalesce(h->>'date', '') ~ '^\d{4}-\d{2}-\d{2}$' and (h->>'date')::date <= today;
  select count(distinct h->>'date') into cnt
    from jsonb_array_elements(coalesce(c.data->'history', '[]'::jsonb)) h
   where coalesce(h->>'date', '') ~ '^\d{4}-\d{2}-\d{2}$' and (h->>'date')::date <= today
     and coalesce(h->>'kind', '') not in ('eye', 'hand', 'free');
  prior := greatest(0, floor(coalesce((c.data->'member'->>'priorVisits')::numeric, 0))::int);
  visits := coalesce(cnt, 0) + prior;

  gifted := coalesce((c.data->'member'->>'gifted')::boolean, false);
  if gifted then
    gift := coalesce(nullif(c.data->'member'->>'giftedSince', ''), nullif(c.data->>'since', ''))::date;
  end if;

  if visits < 3 and not gifted then return false; end if;

  select max(x) into last from unnest(dates) x;
  if last is null and prior > 0 then last := nullif(c.data->>'since', '')::date; end if;
  if gift is not null and (last is null or gift > last) then last := gift; end if;
  return last is null or last + 365 >= today;
exception when others then
  return false;
end $$;

revoke all on function public.is_member_phone(text) from public;
grant execute on function public.is_member_phone(text) to anon, authenticated;

-- 看结果：每位客人的计次（和 app 后台显示的一样）
select name, phone,
  (select count(distinct h->>'date') from jsonb_array_elements(coalesce(data->'history', '[]'::jsonb)) h
    where coalesce(h->>'kind', '') not in ('eye', 'hand', 'free')) as counted_entries,
  public.is_member_phone(phone) as is_member
  from clients order by 3 desc;
