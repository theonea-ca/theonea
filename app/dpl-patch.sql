-- ============================================================
-- THE ONEA — DPL 脱毛光斑测试（2026-12-25）。重复运行也安全。
--   1) 新增免费项目 dpl_patch  2) 各脱毛部位注明首次先测
--   3) 预约邮件：免费脱毛测试用脱毛的定金说明，不再写成「光子护理」
-- ============================================================
insert into public.services (id, cat, name_zh, name_en, desc_zh, desc_en, minutes, price, price_from, sort, active)
values ('dpl_patch', 'dpl', 'DPL 脱毛光斑测试', 'DPL Patch Test',
  '第一次做脱毛前必做：在要做的部位测一小块皮肤。至少观察 48 小时，没有不适再预约正式脱毛。请在 24 小时内剃干净；比基尼只做外侧比基尼线。',
  'Required before your first DPL hair removal: a small test on the area you''d like treated. Watch it for at least 48 hours, and book your full session if all is well. Please shave within 24 hours before; for bikini, we treat the outer bikini line only.',
  15, 0, false, 79, true)
on conflict (id) do update set name_zh = excluded.name_zh, name_en = excluded.name_en, desc_zh = excluded.desc_zh,
  desc_en = excluded.desc_en, minutes = excluded.minutes, price = excluded.price, sort = excluded.sort;

update public.services set note_zh = '首次请先约光斑测试', note_en = 'First time? Book the patch test first'
where cat = 'dpl' and id <> 'dpl_patch' and note_zh is null;

do $do$
declare fn text; d text; o text; nw text; rec text;
begin
  foreach fn in array array['onea_booking_mail', 'booking_resend_mail'] loop
    select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = fn;
    if d like '%dpl_patch%' then continue; end if;
    rec := case when fn = 'onea_booking_mail' then 'new' else 'b' end;
    o := '  if free_visit then' || chr(10);
    if (length(d) - length(replace(d, o, ''))) / length(o) <> 1 then raise exception 'anchor not found once in %', fn; end if;
    nw := '  if free_visit and ' || rec || '.items::text like ''%dpl_patch%'' and ' || rec || '.items::text not like ''%ipl_consult%'' then
    dep_pend_zh := ''定金可抵扣之后的正式脱毛护理；'';
    dep_pend_en := ''The deposit goes toward your full hair removal session later; '';
    dep_conf_zh := ''这次光斑测试免费，$30 定金将抵扣之后的正式脱毛护理。请在到店前 24 小时内剃干净要测试的部位。测试后请至少观察 48 小时，没有不适再预约正式护理。'';
    dep_conf_en := ''This patch test is free; your $30 deposit goes toward your full hair removal session. Please shave the area within 24 hours before your visit. Watch your skin for at least 48 hours after the test, then book your full session if all is well.'';
  elsif free_visit then
';
    execute replace(d, o, nw);
  end loop;
end $do$;
