-- ============================================================
-- THE ONEA — 后台「系统重新发送预约邮件」
-- 在 Supabase → SQL Editor 里整段运行一次即可（重复运行也安全）。
-- 需要先有：onea_booking_mail 那一套发信函数（onea_send_mail / onea_mail_wrap / onea_mail_table / onea_bi / onea_h），
--           以及 shelf-compat.sql 里的 _is_admin。
--
-- 用法：后台客人档案 → 点开一个预约 →「系统重新发送预约邮件」
--   · 已确认的预约：重发「预约信息」邮件（地址、停车、定金说明、到店指南、问卷）
--   · 待付定金的预约：重发「请支付定金」邮件（不再写 1 小时截止时间）
--   · 发件人和自动邮件一样：The ONEA <booking@theonea.ca>，客人回复会到 hello@theonea.ca
--   · 如果预约本身没有邮箱，会把这次用的邮箱存进预约，之后改期 / 取消 / 前一天提醒也会自动发
-- 只有登录后台的你能用。
-- ============================================================

create or replace function public.booking_resend_mail(p_id uuid, p_email text default null)
returns json language plpgsql security definer set search_path = public as $$
declare
  b public.bookings; s jsonb := onea_mail_settings();
  to_email text; tbl text; nm text;
  btn text := 'display:inline-block;background:#1E1E1E;color:#F7F6F2;text-decoration:none;padding:12px 20px;border-radius:99px;font-size:13.5px;margin:6px 6px 0 0';
  btn2 text := 'display:inline-block;border:1px solid #1E1E1E;color:#1E1E1E;text-decoration:none;padding:11px 19px;border-radius:99px;font-size:13.5px;margin:6px 6px 0 0';
  b_intake text; b_guide text; consent_note text := '';
  free_visit boolean; dep_pend_zh text; dep_pend_en text; dep_conf_zh text; dep_conf_en text;
begin
  if not coalesce(public._is_admin(), false) then raise exception 'not_allowed'; end if;
  select * into b from public.bookings where id = p_id;
  if b.id is null then return json_build_object('ok', false, 'error', 'not_found'); end if;
  if b.status not in ('pending','confirmed') then return json_build_object('ok', false, 'error', 'bad_status'); end if;

  to_email := coalesce(public._clean_email(p_email), public._clean_email(b.email));
  if to_email is null then return json_build_object('ok', false, 'error', 'no_email'); end if;

  -- 预约本身还没有邮箱：存进去，之后的自动邮件（改期 / 取消 / 提醒）也能发到
  if public._clean_email(b.email) is null then
    update public.bookings set email = to_email where id = b.id returning * into b;
  end if;

  tbl := onea_mail_table(b, false);
  nm := onea_h(b.name);
  free_visit := coalesce(b.total_price, 1) = 0;
  b_intake := '<a href="' || (s->>'intake') || '" style="' || btn || '">填写到店前问卷 · Pre-visit form</a>';
  b_guide  := '<a href="' || (s->>'guide')  || '" style="' || btn2 || '">到店指南 · Visit guide</a>';

  if free_visit then
    dep_pend_zh := '定金可抵扣之后的完整光子护理；';
    dep_pend_en := 'The deposit goes toward your full IPL treatment later; ';
    dep_conf_zh := '这次面诊和光斑测试免费，$30 定金将抵扣之后的完整光子护理。光斑测试后请观察 1–2 天，没有不适再预约完整护理。';
    dep_conf_en := 'This consultation and patch test are free; your $30 deposit goes toward your full IPL treatment. Please watch your skin for 1–2 days after the patch test, then book your full treatment if all is well.';
  else
    dep_pend_zh := '定金可抵扣当次护理费用；';
    dep_pend_en := 'The deposit is applied to your treatment; ';
    dep_conf_zh := '$30 定金将抵扣护理费用，余款到店支付。';
    dep_conf_en := 'Your $30 deposit is applied to your treatment; the rest is paid at the studio.';
  end if;

  if tbl ilike '%IPL%' or tbl ilike '%DPL%' or tbl like '%超光子%' or tbl like '%脱毛%' then
    consent_note := onea_bi('<b>超光子 / DPL：</b>我们会另外发给你一份知情同意书链接，请在到店前填写并签名。',
                            '<b>Super IPL / DPL:</b> we''ll send you a separate consent form link — please fill it in and sign before your visit.');
  end if;

  if b.status = 'confirmed' then
    perform onea_send_mail(to_email,
      '你的预约信息 · Your booking details · ' || b.ref,
      onea_mail_wrap(nm || '，这是你的预约信息 ✨<br><span style="font-size:15px;color:#5C584F">Hi ' || nm || ', here are your booking details</span>',
        tbl
        || onea_bi('<b>地址：</b>171 Queens Ave，请从大楼旁边 Lash Fairies Salon 的玻璃大门进入。<br><b>停车：</b>旁边的 Municipal Lot 5（用 HONK app 缴费）。<br>' || dep_conf_zh || '取消或改期请至少提前 24 小时告知，否则定金不退、不可转让。期待见到你。',
                   '<b>Address:</b> 171 Queens Ave — please come in through the Lash Fairies Salon glass doors beside the building.<br><b>Parking:</b> Municipal Lot 5 right next door (pay with HONK).<br>' || dep_conf_en || ' Please give at least 24 hours'' notice to cancel or reschedule, otherwise the deposit is non-refundable and non-transferable. See you soon!')
        || consent_note
        || b_guide || b_intake));
  else
    perform onea_send_mail(to_email,
      '你的预约 · 请支付定金 · Your booking — deposit needed · ' || b.ref,
      onea_mail_wrap(nm || '，时段已为你保留<br><span style="font-size:15px;color:#5C584F">Hi ' || nm || ', we''ve held your time</span>',
        tbl
        || '<div style="border:1px solid #1E1E1E;border-radius:12px;padding:16px;font-size:14px;line-height:1.8;margin-bottom:16px">'
        || '<b>请通过 Interac e-Transfer 支付 $30 定金完成预约</b><br><span style="color:#5C584F;font-size:13px">Please send the $30 deposit by Interac e-Transfer to complete your booking</span><br>'
        || '收款邮箱 Send to：<b>' || (s->>'emt') || '</b><br>'
        || '备注填写 Message：<b>' || onea_h(b.ref) || '</b><br>'
        || '<span style="color:#A0533F">请尽快付款，收到后预约即确认。<br>Please send it soon — your booking is confirmed once it''s received.</span></div>'
        || onea_bi('收到定金后我们会再发一封确认邮件。' || dep_pend_zh || '取消或改期请提前 24 小时告知，否则定金不退、不可转让。',
                   'We''ll email you again once your deposit is received. ' || dep_pend_en || 'please give 24 hours'' notice to cancel or reschedule, otherwise it is non-refundable and non-transferable.')
        || b_intake || b_guide));
  end if;

  return json_build_object('ok', true, 'to', to_email, 'kind', b.status);
end $$;

revoke all on function public.booking_resend_mail(uuid, text) from public, anon;
grant execute on function public.booking_resend_mail(uuid, text) to authenticated;
