-- ============================================================
-- THE ONEA — 删除客人档案 / Delete a client
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
--
-- 规则：
--   · 余额（储值 + 赠送）不为 0：不能删，先用「调整」或「退款」清零
--   · 余额为 0：连同储值流水一起删除（其他记录本来就会跟着删除）
--   · 只有登录后台的你能调用
-- ============================================================

create or replace function public.client_delete(p_client uuid)
returns void language plpgsql security definer set search_path = public as $$
declare b record;
begin
  if auth.role() is distinct from 'authenticated' then raise exception 'not_allowed'; end if;
  select coalesce(sum(paid_cents),0) as paid, coalesce(sum(bonus_cents),0) as bonus
    into b from balance_transactions where client_id = p_client;
  if b.paid <> 0 or b.bonus <> 0 then raise exception 'balance_not_zero'; end if;
  delete from balance_transactions where client_id = p_client;
  delete from clients where id = p_client;
end $$;

revoke all on function public.client_delete(uuid) from public, anon;
grant execute on function public.client_delete(uuid) to authenticated;
