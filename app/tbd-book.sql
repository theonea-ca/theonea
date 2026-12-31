-- ============================================================
-- THE ONEA — 待定护理开放给客人自己预约（2026-12-31）
-- 在新版预约页上线前运行一次（重复运行也安全）。
--   1) 待定护理显示为「$149 起」
--   2) 待定护理搭配加选时，和面部护理一样每项减 $10（和预约页显示一致）
-- ============================================================
update public.services set price_from = true where cat = 'tbd';

do $do$
declare d text; o text := $q$cat in ('first','facial')$q$; n text := $q$cat in ('first','facial','tbd')$q$;
begin
  select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace s on s.oid = p.pronamespace
   where s.nspname = 'public' and p.proname = 'create_booking';
  if position(n in d) > 0 then return; end if;
  if position(o in d) = 0 then raise exception 'create_booking changed, please check'; end if;
  execute replace(d, o, n);
end $do$;
