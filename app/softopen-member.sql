-- ============================================================
-- THE ONEA — 试营业赠送会员（2026-12-10）
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 让预约页也认得「试营业赠送会员」：被赠送的客人可以像会员一样提前 6 周预约。
-- 规则和 app 一致：
--   储值过 = 会员；
--   到店满 3 次，或后台勾选了「试营业赠送会员」，
--   且「最近一次到店 / 赠送日」在 365 天内 = 会员
-- ============================================================

create or replace function public.is_member_phone(p_phone text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  d text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  c record; dates date[]; prior int; visits int; last date; gift date; gifted boolean;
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
  prior := greatest(0, floor(coalesce((c.data->'member'->>'priorVisits')::numeric, 0))::int);
  visits := coalesce(array_length(dates, 1), 0) + prior;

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

-- 看结果：已经勾选了赠送会员的客人
select name, phone, data->'member'->>'giftedSince' as gifted_since
  from clients where coalesce((data->'member'->>'gifted')::boolean, false)
 order by 3;
