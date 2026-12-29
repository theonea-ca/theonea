/* THE ONEA — shared data layer + bilingual presets */
(function () {
  const CFG = window.ONEA_CONFIG || {};
  const LIVE = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);

  /* ---------- presets (bilingual) ---------- */
  const PRESETS = {
    skinType: {
      dry: { zh: "干性", en: "Dry" },
      combo_dry: { zh: "混合偏干", en: "Combination–dry" },
      combo: { zh: "混合性", en: "Combination" },
      combo_oily: { zh: "混合偏油", en: "Combination–oily" },
      oily: { zh: "油性", en: "Oily" },
      normal: { zh: "中性", en: "Normal" }
    },
    sensitivity: {
      none: { zh: "不敏感", en: "Not sensitive" },
      mild: { zh: "轻度敏感", en: "Mildly sensitive" },
      moderate: { zh: "中度敏感", en: "Moderately sensitive" },
      high: { zh: "高度敏感", en: "Highly sensitive" }
    },
    concerns: {
      barrier: { zh: "屏障受损", en: "Weakened barrier" },
      redness: { zh: "泛红", en: "Redness" },
      dehydration: { zh: "缺水紧绷", en: "Dehydration" },
      oil: { zh: "T区出油", en: "Oily T-zone" },
      acne: { zh: "痘痘", en: "Breakouts" },
      pores: { zh: "毛孔", en: "Visible pores" },
      blackheads: { zh: "黑头", en: "Blackheads" },
      dullness: { zh: "暗沉", en: "Dullness" },
      pigment: { zh: "色斑", en: "Pigmentation" },
      lines: { zh: "细纹", en: "Fine lines" },
      firmness: { zh: "松弛", en: "Loss of firmness" },
      puffiness: { zh: "浮肿", en: "Puffiness" }
    },
    avoid: {
      aha: { zh: "果酸", en: "AHAs" },
      bha: { zh: "水杨酸", en: "BHA" },
      retinoid: { zh: "A醇类", en: "Retinoids" },
      alcohol: { zh: "含酒精爽肤水", en: "Alcohol-based toners" },
      scrub: { zh: "磨砂去角质", en: "Physical scrubs" },
      vitc: { zh: "高浓度VC", en: "High-strength vitamin C" },
      fragrance: { zh: "香精", en: "Fragrance" },
      oils: { zh: "精油", en: "Essential oils" },
      hotwater: { zh: "热水洗脸", en: "Hot water on face" }
    }
  };

  /* ---------- 护肤柜 / My Shelf ---------- */
  const SHELF = {
    category: {
      // 按护肤步骤排序（客人按这个顺序填写）；retinoid / other 是旧类别，只用来显示以前的产品
      remover: { zh: "卸妆", en: "Makeup remover" },
      cleanser: { zh: "洁面", en: "Cleanser" },
      exfoliant: { zh: "去角质", en: "Exfoliant" },
      toner: { zh: "爽肤水 / 化妆水", en: "Toner" },
      serum: { zh: "精华", en: "Serum" },
      moisturizer: { zh: "乳液 / 面霜", en: "Lotion / cream" },
      eye: { zh: "眼精华 / 眼霜", en: "Eye serum / cream" },
      sunscreen: { zh: "防晒", en: "Sunscreen" },
      mask: { zh: "面膜", en: "Mask" },
      oil: { zh: "面油", en: "Face oil" },
      tool: { zh: "美容仪 / 工具", en: "Device / tool" },
      retinoid: { zh: "A醇 / 视黄醇", en: "Retinoid" },
      other: { zh: "其他", en: "Other" }
    },
    steps: ["remover", "cleanser", "exfoliant", "toner", "serum", "moisturizer", "eye", "mask", "sunscreen", "oil", "tool"],
    catLimit: 3,   // 每类每季最多几件（改这里也要改 dec29-update.sql 的 _shelf_cat_limit）
    usage: {
      am: { zh: "早上用", en: "Mornings" },
      pm: { zh: "晚上用", en: "Evenings" },
      both: { zh: "早晚都用", en: "Morning & evening" },
      weekly: { zh: "每周几次", en: "A few times a week" },
      sometimes: { zh: "偶尔用", en: "Now and then" },
      not_using: { zh: "目前没在用", en: "Not using now" }
    },
    verdict: {
      keep: { zh: "保留", en: "Keep" },
      pause: { zh: "暂停", en: "Pause" },
      duplicate: { zh: "重复", en: "Duplicate" },
      stop: { zh: "停用", en: "Stop" }
    },
    limit: 60,   // 护肤柜总上限（包括以前季度和不用了的）
    // Routine Card 自动生成时的步骤顺序
    // Routine Card 里的步骤顺序（清洁 → 去角质 → 爽肤水 → 仪器 → 面膜 → 精华 → 维A类 → 眼部 → 面霜 → 面油 → 防晒）
    order: ["remover", "cleanser", "exfoliant", "toner", "tool", "mask", "serum", "retinoid", "eye", "moisturizer", "oil", "sunscreen", "other"],
    freq: {
      daily: { zh: "每天", en: "Daily" },
      "3-4w": { zh: "每周 3–4 次", en: "3–4× a week" },
      "1-2w": { zh: "每周 1–2 次", en: "1–2× a week" },
      asneeded: { zh: "按需使用", en: "As needed" }
    },
    // 护理节奏 Treatment Rhythm 预设（双语）
    rhythm: [
      { zh: "每 4–6 周一次深层清洁", en: "A deep cleanse every 4–6 weeks" },
      { zh: "本季建议 1 次色修护理", en: "One tone-correcting treatment this season" },
      { zh: "每月一次补水护理", en: "A hydrating facial once a month" },
      { zh: "本季建议 2–3 次屏障修护护理", en: "2–3 barrier-repair treatments this season" },
      { zh: "屏障修护期：暂停所有酸类和 A 醇", en: "While repairing the barrier: pause all acids and retinoids" },
      { zh: "每天防晒，阴天和冬天也要", en: "Sunscreen every day — cloudy days and winter too" },
      { zh: "下个季度再做一次 Shelf Edit", en: "Another Shelf Edit next season" }
    ]
  };
  // 自然季：12–2 冬，3–5 春，6–8 夏，9–11 秋
  // 后台什么时候显示客人的护肤柜：客人点了「确认提交」之后才显示（还在整理的草稿不显示）
  function seasonOf(iso) {
    const d = iso ? new Date(iso + "T12:00:00") : new Date(), m = d.getMonth() + 1;
    const k = m === 12 || m <= 2 ? "winter" : m <= 5 ? "spring" : m <= 8 ? "summer" : "autumn";
    const y0 = k === "winter" && m !== 12 ? d.getFullYear() - 1 : d.getFullYear();   // 冬季跨年：12 月所在年份开始
    const y = k === "winter" ? `${y0}–${String(y0 + 1).slice(2)}` : String(y0);
    const n = { winter: ["冬季", "Winter"], spring: ["春季", "Spring"], summer: ["夏季", "Summer"], autumn: ["秋季", "Autumn"] }[k];
    const pad = n => String(n).padStart(2, "0");
    const start = { winter: `${y0}-12-01`, spring: `${y0}-03-01`, summer: `${y0}-06-01`, autumn: `${y0}-09-01` }[k];
    const febEnd = new Date(y0 + 1, 2, 0).getDate();
    const end = { winter: `${y0 + 1}-02-${pad(febEnd)}`, spring: `${y0}-05-31`, summer: `${y0}-08-31`, autumn: `${y0}-11-30` }[k];
    return { key: `${y0}-${k}`, zh: `${y} ${n[0]}`, en: `${n[1]} ${y}`, start, end };
  }

  const isoOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function nextSeason(iso) { const d = new Date(seasonOf(iso).end + "T12:00:00"); d.setDate(d.getDate() + 1); return seasonOf(isoOf(d)); }
  function seasonByKey(k) { const [y, s] = String(k || "").split("-"), m = { winter: "12", spring: "03", summer: "06", autumn: "09" }[s]; return m && /^\d{4}$/.test(y) ? seasonOf(`${y}-${m}-01`) : null; }
  const seasonLeft = iso => Math.round((new Date(seasonOf(iso).end + "T12:00:00") - new Date((iso || isoOf(new Date())) + "T12:00:00")) / 864e5);   // 离季末还有几天
  // 现在用的 Shelf Edit：先看本季；本季没有，再看提前开通的下一季（和 shelf-season.sql 的 _shelf_edit_now 一致）
  function liveEdit(edits, iso) {
    const a = (edits || []).filter(e => e.status !== "cancelled"), k = seasonOf(iso).key, n = nextSeason(iso).key;
    return a.find(e => e.season_key === k) || a.find(e => e.season_key === n) || null;
  }
  // 现在开通，应该算哪一季：本季已有 → 下一季；没有 → 本季，季末最后几天算下一季
  function openSeason(edits, iso) {
    const has = (edits || []).some(e => e.status !== "cancelled" && e.season_key === seasonOf(iso).key);
    return has || seasonLeft(iso) < (Number(CFG.shelfEditEarlyDays) || 21) ? nextSeason(iso) : seasonOf(iso);
  }

  const METRICS = [
    { key: "hydration", zh: "水分", en: "Hydration" },
    { key: "barrier", zh: "屏障", en: "Barrier" },
    { key: "redness", zh: "泛红", en: "Redness", lower: true },
    { key: "sebum", zh: "油脂（T区）", en: "Sebum (T-zone)", lower: true },
    { key: "elasticity", zh: "弹性", en: "Elasticity" }
  ];

  // Skin Journey：每个节点是「第一次体验」，不是每位客人都会做完全部
  const JOURNEY = [
    { key: "analysis", zh: "第一次皮肤分析", en: "First skin analysis" },
    { key: "facial", zh: "第一次面部护理", en: "First facial" },
    { key: "eye", zh: "第一次眼部护理", en: "First eye ritual" },
    { key: "hand", zh: "第一次手部护理", en: "First hand ritual" },
    { key: "body", zh: "第一次身体护理", en: "First body treatment" },
    { key: "ipl", zh: "第一次光子嫩肤护理", en: "First Super IPL" },
    { key: "dpl", zh: "第一次脱毛护理", en: "First DPL hair removal" }
  ];

  // 皮肤分析仪的 16 型肤质：油 / 干 · 敏感 / 耐受 · 色素 / 非色素 · 易皱 / 紧致
  const SKIN16_AXES = [
    { O: { zh: "油性", en: "Oily" }, D: { zh: "干性", en: "Dry" } },
    { S: { zh: "敏感", en: "Sensitive" }, R: { zh: "耐受", en: "Resistant" } },
    { P: { zh: "色素型", en: "Pigmented" }, N: { zh: "非色素型", en: "Non-pigmented" } },
    { W: { zh: "易长皱纹", en: "Wrinkled" }, T: { zh: "紧致型", en: "Tight" } }
  ];
  const SKIN16 = ["O", "D"].flatMap(a => ["S", "R"].flatMap(b => ["P", "N"].flatMap(c => ["W", "T"].map(d => a + b + c + d))));
  function skin16(code) {   // "DSNT" → { zh: "干性 · 敏感 · 非色素型 · 紧致型", en: "Dry · Sensitive · Non-pigmented · Tight" }
    const k = String(code || "").toUpperCase(); if (!SKIN16.includes(k)) return null;
    const parts = [...k].map((ch, i) => SKIN16_AXES[i][ch]);
    return { code: k, zh: parts.map(x => x.zh).join(" · "), en: parts.map(x => x.en).join(" · ") };
  }

  // 16 型 → 8 类护理路线（前三个字母定类别，第四个字母 W 加抗老层）
  // adds：每个阶段的推荐加购（项目本身已含 LED 的阶段不推 LED，为 null；W 型补眼周护理）
  // 阶段：稳定 → 改善 → 维持。默认按检测日起到店的天数自动推算，后台可手动改。
  const PW = (zh, en) => ({ zh, en });
  const SKIN_PATHWAY = {
    A: { zh: "静·净·匀", en: "Calm, Clear & Even", steps: [PW("The Blue Room", "The Blue Room"), PW("The Clearing → The Even Light", "The Clearing → The Even Light"), PW("The Blue Room / The Even Light 轮换", "The Blue Room / The Even Light, rotating")], adds: [PW("LED 蓝光 + 红光", "LED blue + red light"), null, PW("LED 蓝光 + 红光（搭配 The Blue Room 时）", "LED blue + red light (with The Blue Room)")], next: PW("先让皮肤安静下来，再处理痘印和暗沉。", "Calm first, then we'll fade the marks.") },
    B: { zh: "静·净", en: "Calm & Clear", steps: [PW("The Blue Room", "The Blue Room"), PW("The Clearing", "The Clearing"), PW("The Blue Room", "The Blue Room")], adds: [PW("LED 蓝光", "LED blue light"), null, PW("LED 蓝光", "LED blue light")], next: PW("镇静和控油一起做，减少反复长痘。", "Calm and clear together, so breakouts come back less.") },
    C: { zh: "净·亮", en: "Clear & Bright", steps: [PW("The Clean Slate", "The Clean Slate"), PW("The Even Light + Super IPL", "The Even Light + Super IPL"), PW("The Clean Slate / The Even Light 轮换", "The Clean Slate / The Even Light, rotating")], adds: [PW("LED 蓝光", "LED blue light"), null, PW("LED 蓝光（搭配 The Clean Slate 时）", "LED blue light (with The Clean Slate)")], next: PW("清洁打底，再一步步淡斑提亮。", "Clear the base, then brighten step by step.") },
    D: { zh: "净·细", en: "Refine", steps: [PW("The Clean Slate", "The Clean Slate"), PW("The Soft Focus / 微针", "The Soft Focus / Microneedling"), PW("The Clean Slate / The Soft Focus 轮换", "The Clean Slate / The Soft Focus, rotating")], adds: [PW("LED 蓝光", "LED blue light"), null, PW("LED 蓝光（搭配 The Clean Slate 时）", "LED blue light (with The Clean Slate)")], next: PW("控油和细致毛孔，让皮肤更干净平滑。", "Balance the oil, refine the pores.") },
    E: { zh: "润·静·匀", en: "Restore & Even", steps: [PW("The Blue Room / The Water Study", "The Blue Room / The Water Study"), PW("温和版 The Even Light", "The Even Light, gentle version"), PW("The Water Study / The Even Light 轮换", "The Water Study / The Even Light, rotating")], adds: [PW("LED 红光", "LED red light"), null, PW("LED 红光（搭配 The Water Study 时）", "LED red light (with The Water Study)")], next: PW("先把屏障修好，淡斑才会稳。", "Rebuild the barrier first; brightening lasts longer that way.") },
    F: { zh: "修·护", en: "Barrier Restore", steps: [PW("The Blue Room", "The Blue Room"), PW("The Water Study / The Blue Room", "The Water Study / The Blue Room"), PW("The Water Study", "The Water Study")], adds: [PW("LED 红光", "LED red light"), PW("LED 红光", "LED red light"), PW("LED 红光", "LED red light")], next: PW("这段时间我们只做一件事：让皮肤稳下来。", "For now, one goal: help your skin settle.") },
    G: { zh: "润·亮", en: "Hydrate & Bright", steps: [PW("The Water Study", "The Water Study"), PW("The Even Light + Super IPL", "The Even Light + Super IPL"), PW("The Water Study / The Even Light 轮换", "The Water Study / The Even Light, rotating")], adds: [PW("LED 红光", "LED red light"), null, PW("LED 红光（搭配 The Water Study 时）", "LED red light (with The Water Study)")], next: PW("先补足水分，再让肤色亮起来。", "Hydrate first, then bring back the glow.") },
    H: { zh: "润·养", en: "Deep Nourish", steps: [PW("The Water Study", "The Water Study"), PW("The Sculpture / POLA Black B.A.", "The Sculpture / POLA Black B.A."), PW("The Water Study / The Sculpture 轮换", "The Water Study / The Sculpture, rotating")], adds: [PW("LED 红光", "LED red light"), PW("POLA Eye Ritual", "POLA Eye Ritual"), PW("LED 红光（搭配 The Water Study 时）", "LED red light (with The Water Study)")], next: PW("补水补脂打好底，再慢慢养出弹润光泽。", "Nourish deeply, and let the bounce come back.") }
  };
  const PATH_KEY = { OSP: "A", OSN: "B", ORP: "C", ORN: "D", DSP: "E", DSN: "F", DRP: "G", DRN: "H" };
  // check = 一次检测 { type, date, stage }；history = 护理记录（每项一条）。stage 0/1/2
  function skinPath(check, history) {
    const x = skin16(check && check.type); if (!x) return null;
    const key = PATH_KEY[x.code.slice(0, 3)], p = SKIN_PATHWAY[key];
    const sens = x.code[1] === "S", wrinkle = x.code[3] === "W";
    // 自动阶段：检测当天及之后有护理记录的天数（同一天多项算 1 次）。敏感型稳定期 2 次，耐受型 1 次；改善期 3 次
    const from = (check && check.date) || "";
    const visits = new Set((history || []).filter(h => h && h.date && h.date >= from).map(h => h.date)).size;
    const settle = sens ? 2 : 1;
    const auto = visits < settle ? 0 : visits < settle + 3 ? 1 : 2;
    const manual = ["1", "2", "3"].includes(String(check && check.stage)) ? Number(check.stage) - 1 : null;
    const w = !wrinkle ? null : sens
      ? PW("皮肤稳定后，可加 POLA Black B.A. 或轻柔版 The Sculpture", "Once your skin is calm: POLA Black B.A. or a gentle Sculpture")
      : PW("可加 The Sculpture、POLA Black B.A. 或微针", "Add The Sculpture, POLA Black B.A. or microneedling");
    const stage = manual ?? auto;
    const add = p.adds[stage] || (wrinkle ? PW("POLA Eye Ritual", "POLA Eye Ritual") : null);
    return { key, code: x.code, zh: p.zh, en: p.en, steps: p.steps, adds: p.adds, add, next: p.next, w, stage, auto, visits, sens };
  }

  // 旧版 7 个节点（皮肤分析 / 护理方案 / 到店护理 / 居家 / 30 天 / 90 天 / 6 个月）→ 新版
  // 皮肤分析 + 护理方案 合并到「第一次皮肤分析」；到店护理 → 「第一次面部护理」；其余旧节点不再使用
  function migrateJourney(d) {
    if (!d || d.journeyV === 2) return d;
    const old = Array.isArray(d.journey) ? d.journey : [];
    const blank = () => ({ date: "", done: false, body: bi() });
    const join = (a, b) => [a, b].filter(Boolean).join("\n");
    const next = JOURNEY.map(blank);
    if (old.length) {
      const a = old[0] || {}, p = old[1] || {}, sess = old[2] || {};
      next[0] = { date: a.date || "", done: !!a.done, body: bi(join(a.body?.zh, p.body?.zh), join(a.body?.en, p.body?.en)) };
      if (sess.done || sess.date || sess.body?.zh || sess.body?.en) next[1] = { date: sess.date || "", done: !!sess.done, body: bi(sess.body?.zh || "", sess.body?.en || "") };
    }
    d.journey = next; d.journeyV = 2;
    return d;
  }


  const bi = (zh = "", en = "") => ({ zh, en });

  function blankData() {
    return {
      since: new Date().toISOString().slice(0, 10),
      skinType: "", sensitivity: "",
      goal: bi(),
      concerns: [], avoid: [],
      metrics: Object.fromEntries(METRICS.map(m => [m.key, { first: null, now: null }])),
      journey: JOURNEY.map(() => ({ date: "", done: false, body: bi() })), journeyV: 2,
      checks: [],   // 皮肤检测记录：[{ date, notes: {zh,en} }]
      ritual: { am: [], pm: [] },
      weekly: bi(),
      note: { text: bi(), date: "" },
      history: [],
      member: { priorVisits: 0, prepaid: false, prepaidSince: "" }
    };
  }

  /* ---------- 会员计算 / membership ----------
     到店次数 = 「护理记录」里不重复的日期（今天及以前）+ 建档前的到店次数
     会员 = 储值客人，或到店满 memberVisits 次
     到店会员：最近一次到店后 memberActiveDays 天内有效，过期为「暂停」，下次到店自动恢复
     储值会员：一直有效 */
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  // 护理记录 kind：""=正价（计次） eye / hand = 会员年度赠送 free = 其他免费（都不计次）
  const NOCOUNT = { eye: 1, hand: 1, free: 1 };
  function membership(data, todayISO) {
    const need = Number(CFG.memberVisits) || 3;
    const activeDays = Number(CFG.memberActiveDays) || 365;
    const today = todayISO || ymd(new Date());
    const m = (data && data.member) || {};
    const hist = ((data && data.history) || []).filter(h => h && h.date && h.date <= today);
    const dates = [...new Set(hist.map(h => h.date))].sort();
    // 计次：只按到店次数，同一天做几项（含加选）都算 1 次；当天只有会员赠送 / 免费项目的不计
    const counted = [...new Set(hist.filter(h => !NOCOUNT[h.kind]).map(h => h.date))].sort();
    const prior = Math.max(0, Math.floor(Number(m.priorVisits) || 0));
    const visits = counted.length + prior;
    // 没有带日期的记录时，用建档日期代替最近到店日
    // 试营业赠送会员：从赠送日起算，和到店会员一样「最近一次到店 / 赠送日」后 activeDays 天内有效
    const gifted = !!m.gifted;
    const giftDay = gifted ? (m.giftedSince || data.since || "") : "";
    const lastVisit = [dates.at(-1) || (prior > 0 ? (data.since || "") : ""), giftDay].filter(Boolean).sort().at(-1) || "";
    let until = "";
    if (lastVisit) { const d = new Date(lastVisit + "T12:00:00"); d.setDate(d.getDate() + activeDays); until = ymd(d); }
    const prepaid = !!m.prepaid;
    const earned = visits >= need;
    const earnedSince = !earned ? "" : prior >= need ? (data.since || "") : (counted[need - prior - 1] || "");
    let status = "guest";
    if (prepaid) status = "member";
    else if (earned || gifted) status = (!until || until >= today) ? "member" : "paused";
    const since = prepaid ? (m.prepaidSince || "") : [giftDay, earnedSince].filter(Boolean).sort()[0] || "";

    // 会员等级：按累计次数，只升不降；储值 / 赠送会员不满 3 次也是珍珠卡
    const tiers = CFG.memberTiers || [];
    let tierIdx = -1;
    if (status !== "guest") { tierIdx = 0; tiers.forEach((x, i) => { if (visits >= x.visits) tierIdx = Math.max(tierIdx, i); }); }
    const tier = tierIdx >= 0 ? tiers[tierIdx] : null;
    const nextTier = tierIdx >= 0 ? tiers[tierIdx + 1] || null : null;
    // 年度赠送：按入会周年日算一个会员年度（没有入会日期时按自然年）
    let ps = today.slice(0, 4) + "-01-01";
    if (since) { const md = since.slice(5), y = +today.slice(0, 4); ps = `${y}-${md}` <= today ? `${y}-${md}` : `${y - 1}-${md}`; }
    const pe = `${+ps.slice(0, 4) + 1}${ps.slice(4)}`;   // 下一个周年日（这天重新发放）
    const usedOf = k => hist.filter(h => h.kind === k && h.date >= ps && h.date < pe).length;
    const gift = k => { const total = (tier && Number(tier[k])) || 0, used = usedOf(k); return { total, used, left: Math.max(0, total - used), renews: pe }; };
    const fu = CFG.foundingUntil || "";
    return {
      tier: tier ? tier.key : "", tierIdx, tierInfo: tier, nextTier, toNext: nextTier ? Math.max(0, nextTier.visits - visits) : 0,
      founding: !!(since && fu && since <= fu) || !!m.founding,
      gifts: { eye: gift("eye"), hand: gift("hand") },
      status, prepaid, gifted, visits, need,
      toGo: gifted ? 0 : Math.max(0, need - visits),
      via: prepaid ? "prepaid" : gifted ? "gift" : earned ? "visits" : "",
      // 成为会员的日期：储值日，或赠送日，或刚好来满第 need 次的那天（取最早的）
      since,
      lastVisit, until: prepaid ? "" : until
    };
  }

  function normPhone(p) {
    let d = String(p || "").replace(/\D/g, "");
    if (d.length === 11 && d[0] === "1") d = d.slice(1);
    return d;
  }

  /* ---------- demo seed ---------- */
  function seed() {
    const d = blankData();
    Object.assign(d, {
      since: "2026-10-08", skinType: "combo_dry", sensitivity: "mild",
      goal: bi("稳定屏障 · 减少泛红", "Calm the barrier · reduce redness"),
      concerns: ["barrier", "redness", "dehydration", "oil"],
      avoid: ["aha", "retinoid", "alcohol", "scrub"],
      metrics: {
        hydration: { first: 38, now: 56 }, barrier: { first: 41, now: 60 },
        redness: { first: 68, now: 45 }, sebum: { first: 64, now: 58 },
        elasticity: { first: 57, now: 61 }
      },
      journey: [
        { date: "2026-10-08", done: true, body: bi("仪器检测 + 面诊。主要问题是屏障偏弱、缺水导致的泛红与外油内干，而不是“油皮”。", "Device analysis and consultation. The main issue is a weakened, dehydrated barrier causing redness — not truly oily skin.") },
        { date: "2026-10-08", done: true, body: bi("先修护、后功效。前 6 周只做屏障与补水，暂停一切酸类与强功效产品。", "Repair first, results second. Six weeks of barrier and hydration work only; all acids and strong actives on pause.") },
        { date: "2026-10-15", done: true, body: bi("屏障修护护理 90 分钟：温和清洁、舒缓导入、淋巴引流手法、修护面膜。", "90-min barrier ritual: gentle cleanse, soothing infusion, lymphatic massage, repair mask.") },
        { date: "2026-10-15", done: true, body: bi("居家步骤精简为早 4 步、晚 3 步。已同步到「今日仪式」。", "Home routine simplified to 4 steps AM and 3 steps PM — now in your Daily Ritual.") },
        { date: "2026-11-14", done: true, body: bi("水分 +18，泛红明显下降。继续当前方案，下次可以尝试加入温和的 PHA。", "Hydration +18 and visibly less redness. Stay the course; a gentle PHA may come next.") },
        { date: "2027-01-13", done: false, body: bi("同角度拍照对比 + 再次检测，评估是否进入功效阶段（提亮 / 毛孔）。", "Same-angle photos and re-analysis to decide whether to move into a results phase (brightening / pores).") },
        { date: "2027-04-14", done: false, body: bi("整理半年的变化，制定下一阶段的长期护肤节奏。", "A look back at six months, and a long-term rhythm for what comes next.") }
      ],
      ritual: {
        am: [
          { t: bi("温水 / 温和洁面", "Lukewarm water / gentle cleanser"), s: bi("油不多的早上，只用清水也可以", "Water alone is fine on less oily mornings") },
          { t: bi("修护精华", "Repair serum"), s: bi("2–3 滴，按压吸收，不要搓", "2–3 drops, press in — don't rub") },
          { t: bi("保湿乳", "Moisturizing lotion"), s: bi("脸颊多一层，T区薄涂", "Extra on cheeks, thin on T-zone") },
          { t: bi("防晒 SPF 30+", "Sunscreen SPF 30+"), s: bi("冬天也要，阴天也要", "Winter and cloudy days too") }
        ],
        pm: [
          { t: bi("温和洁面", "Gentle cleanser"), s: bi("有防晒时先用卸妆乳", "Use cleansing milk first if wearing sunscreen") },
          { t: bi("修护精华", "Repair serum"), s: bi("和早上同一支", "Same as the morning") },
          { t: bi("修护面霜", "Repair cream"), s: bi("取一颗黄豆大小", "A pea-sized amount") }
        ]
      },
      weekly: bi("每周三、周日晚：洁面后加一次舒缓面膜，10 分钟即可，不需要每天敷。", "Wednesday & Sunday evenings: a soothing mask after cleansing, 10 minutes. No need for daily masks."),
      note: {
        text: bi("这一个月皮肤稳定很多，泛红退得比预期快。果酸棉片继续先停，别急着加东西——等 1 月对比完我们再一起决定下一步。",
          "Your skin has settled a lot this month and the redness faded faster than expected. Keep the acid pads on pause — no need to add anything yet. We'll decide the next step together after January's comparison."),
        date: "2026-11-14"
      },
      history: [
        { date: "2026-11-14", name: bi("30 天回访 + 补水焕活护理", "30-day check-in + hydration facial"), detail: bi("60 分钟 · 检测复查", "60 min · re-analysis") },
        { date: "2026-10-15", name: bi("屏障修护护理", "Barrier ritual"), detail: bi("90 分钟", "90 min") },
        { date: "2026-10-08", name: bi("首次皮肤分析", "First skin analysis"), detail: bi("面诊 + 仪器检测", "Consultation + device analysis") }
      ]
    });
    return [{ id: "demo-mia", name: "Mia", phone: "5195550123", code: "123456", data: d, updated_at: new Date().toISOString() }];
  }

  /* ---------- demo backend (this browser only) ---------- */
  let memDB = null;
  const DEMO_KEY = "onea:demo-db";
  function demoLoad() {
    if (memDB) return memDB;
    try { const v = localStorage.getItem(DEMO_KEY); memDB = v ? JSON.parse(v) : seed(); }
    catch (e) { memDB = seed(); }
    return memDB;
  }
  function demoSave() { try { localStorage.setItem(DEMO_KEY, JSON.stringify(memDB)); } catch (e) {} }

  /* ---------- supabase ---------- */
  let sbPromise = null;
  function sb() {
    if (sbPromise) return sbPromise;
    sbPromise = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      s.onload = () => res(window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
        auth: { persistSession: true, storageKey: "onea-admin" }
      }));
      s.onerror = () => { sbPromise = null; rej(new Error("network")); };
      document.head.appendChild(s);
    });
    return sbPromise;
  }

  const lightDemo = () => { try { return JSON.parse(localStorage.getItem("onea:demo-light") || "[]"); } catch (e) { return []; } };
  const DB = {
    live: LIVE,

    async clientLogin(phone, code) {
      phone = normPhone(phone); code = String(code || "").trim();
      if (!LIVE) {
        const c = demoLoad().find(x => x.phone === phone && x.code === code);
        return c ? { ok: true, client: { id: c.id, name: c.name, data: c.data } } : { ok: false, error: "nomatch" };
      }
      try {
        const db = await sb();
        const { data, error } = await db.rpc("client_login", { p_phone: phone, p_code: code });
        if (error) return { ok: false, error: "network" };
        return data;
      } catch (e) { return { ok: false, error: "network" }; }
    },

    async adminSignIn(email, password) {
      if (!LIVE) return { ok: true };
      try {
        const db = await sb();
        const { error } = await db.auth.signInWithPassword({ email, password });
        return error ? { ok: false, error: error.message } : { ok: true };
      } catch (e) { return { ok: false, error: "network" }; }
    },
    async adminSession() {
      if (!LIVE) return false;
      try { const db = await sb(); const { data } = await db.auth.getSession(); return !!data.session; }
      catch (e) { return false; }
    },
    /* ---------- 一键备份：读出后台能看到的所有表 ---------- */
    async backupAll() {
      const TABLES = ["clients","bookings","balance_transactions","consent_forms","consent_links","intake_submissions","client_comfort",
                      "vouchers","shelf_edits","shelf_items","shelf_photos","routine_cards","note_draws","services","gift_orders","skin_quiz","shelf_checkins","shelf_asks","box_prizes","box_codes","client_light_records","care_worries","shelf_slots"];
      const out = { app: "THE ONEA", made_at: new Date().toISOString(), tables: {}, errors: {} };
      if (!LIVE) {
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("onea:")) out.tables[k] = localStorage.getItem(k); }
        return out;
      }
      const db = await sb();
      for (const t of TABLES) {
        try {
          let rows = [], from = 0;
          while (true) {
            const { data, error } = await db.from(t).select("*").range(from, from + 999);
            if (error) throw error;
            rows = rows.concat(data || []);
            if (!data || data.length < 1000) break;
            from += 1000;
          }
          out.tables[t] = rows;
        } catch (e) { out.errors[t] = String(e.message || e); }
      }
      return out;
    },
    async adminSignOut() { if (LIVE) { try { (await sb()).auth.signOut(); } catch (e) {} } },

    async listClients() {
      if (!LIVE) return JSON.parse(JSON.stringify(demoLoad()));
      const db = await sb();
      let { data, error } = await db.from("clients").select("id,name,phone,code,email,data,updated_at").order("updated_at", { ascending: false });
      if (error && /email/.test(String(error.message || ""))) {   // 还没运行 client-email.sql
        ({ data, error } = await db.from("clients").select("id,name,phone,code,data,updated_at").order("updated_at", { ascending: false }));
      }
      if (error) throw error;
      return data;
    },
    async patchClientData(id, fn) {   // 后台：先读最新档案再改 data，避免用旧的缓存盖掉别处刚保存的内容。fn 返回 false = 不用改
      if (!LIVE) { const c = demoLoad().find(x => x.id === id); if (!c) throw new Error("not_found"); if (fn(c.data) === false) return null; c.updated_at = new Date().toISOString(); demoSave(); return JSON.parse(JSON.stringify(c)); }
      const db = await sb();
      const { data: row, error } = await db.from("clients").select("id,data,updated_at").eq("id", id).single();
      if (error) throw error;
      if (fn(row.data) === false) return null;
      const r = await db.from("clients").update({ data: row.data, updated_at: new Date().toISOString() }).eq("id", id).eq("updated_at", row.updated_at).select("id,data,updated_at").single();
      if (r.error) throw r.error;
      return r.data;
    },
    async saveClient(c) {
      const row = { name: c.name, phone: normPhone(c.phone), code: String(c.code).trim(), data: JSON.parse(JSON.stringify(c.data)), updated_at: new Date().toISOString() };
      if (c.email !== undefined) row.email = String(c.email || "").trim().toLowerCase() || null;
      if (!LIVE) {
        const all = demoLoad();
        if (c.id) { const i = all.findIndex(x => x.id === c.id); all[i] = { ...all[i], ...row }; return all[i]; }
        const n = { id: "c" + Date.now().toString(36), ...row }; all.unshift(n); demoSave(); return n;
      }
      const db = await sb();
      const run = r => c.id ? db.from("clients").update(r).eq("id", c.id).select().single()
                            : db.from("clients").insert(r).select().single();
      let { data, error } = await run(row);
      if (error && "email" in row && /email/.test(String(error.message || ""))) {
        if (row.email) throw new Error("请先在 Supabase 运行 client-email.sql，才能保存邮箱");
        delete row.email; ({ data, error } = await run(row));
      }
      if (error) throw error;
      return data;
    },
    async deleteClient(id) {
      if (!LIVE) { memDB = demoLoad().filter(x => x.id !== id); demoSave(); return; }
      const db = await sb();
      const { error } = await db.rpc("client_delete", { p_client: id });
      if (error) throw error;
    },
    resetDemo() { memDB = seed(); demoSave(); },

    /* ---------- 预约（仅后台可读写） ---------- */
    async listBookings(fromISO) {
      if (!LIVE) { try { return JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]").filter(b => Date.parse(b.end_at) >= Date.parse(fromISO)).sort((a,b)=>Date.parse(a.start_at)-Date.parse(b.start_at)); } catch (e) { return []; } }
      const db = await sb();
      try { await db.rpc("expire_bookings"); } catch (e) {}
      const { data, error } = await db.from("bookings").select("*").gte("end_at", fromISO).order("start_at", { ascending: true }).limit(500);
      if (error) throw error;
      return data;
    },
    async listBookingsBetween(fromISO, toISO) {   // 记账：按开始时间读一个月
      if (!LIVE) { try { return JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]").filter(b => Date.parse(b.start_at) >= Date.parse(fromISO) && Date.parse(b.start_at) < Date.parse(toISO)).sort((a,b)=>Date.parse(a.start_at)-Date.parse(b.start_at)); } catch (e) { return []; } }
      const db = await sb();
      const { data, error } = await db.from("bookings").select("*").gte("start_at", fromISO).lt("start_at", toISO).neq("status", "blocked").order("start_at", { ascending: true }).limit(1000);
      if (error) throw error;
      return data;
    },
    async listTopups(fromISO, toISO) {   // 记账：这个月的储值充值
      if (!LIVE) return [];
      const db = await sb();
      const { data, error } = await db.from("balance_transactions").select("*").eq("type", "topup").gte("created_at", fromISO).lt("created_at", toISO).order("created_at", { ascending: true }).limit(1000);
      if (error) throw error;
      return data;
    },
    async listRedeems(refs) {   // 某些预约用余额付了多少
      if (!LIVE || !refs || !refs.length) return [];
      const db = await sb();
      const { data, error } = await db.from("balance_transactions").select("*").eq("type", "redeem").in("booking_ref", refs);
      if (error) throw error;
      return data;
    },
    async updateBooking(id, patch) {
      if (!LIVE) {
        const all = JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]"); const b = all.find(x => x.id === id); Object.assign(b, patch);
        localStorage.setItem("onea:demo-bookings", JSON.stringify(all)); return b;
      }
      const db = await sb();
      const { data, error } = await db.from("bookings").update(patch).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    async calToken(reset) {   // 后台：日历订阅链接的私密密钥
      if (!LIVE) return "demo0000000000000000000000000000demo0000000000000000000000000000";
      const db = await sb();
      const { data, error } = await db.rpc("cal_token", { p_reset: !!reset });
      if (error) throw new Error(/function|schema cache/.test(String(error.message || "")) ? "请先在 Supabase 运行 calendar.sql" : /not_allowed/.test(error.message || "") ? "请先登录后台" : error.message);
      return data;
    },
    async bookingResendMail(id, email) {   // 后台：系统重新发送预约邮件（和自动邮件同一套模板）
      if (!LIVE) return { ok: true, to: email || "demo@example.com", kind: "demo" };
      const db = await sb();
      const { data, error } = await db.rpc("booking_resend_mail", { p_id: id, p_email: email || null });
      if (error) throw new Error(/function|schema cache/.test(String(error.message || "")) ? "请先在 Supabase 运行 booking-resend.sql" : /not_allowed/.test(error.message || "") ? "请先登录后台" : error.message);
      return data;
    },
    async listServices() {   // 后台代客预约：读可预约项目
      if (!LIVE) return [
        {id:"demo-first",cat:"first",name_zh:"初见护理",name_en:"First Visit",price:98,minutes:90},
        {id:"demo-facial",cat:"facial",name_zh:"舒缓修护",name_en:"Calm & Restore",price:128,minutes:75},
        {id:"demo-addon",cat:"addon",name_zh:"眼部加选",name_en:"Eye add-on",price:30,minutes:15}];
      const db = await sb();
      const { data, error } = await db.from("services").select("*").eq("active", true).order("sort");
      if (error) throw error;
      return data || [];
    },
    async addClientBooking(row) {   // 后台代客预约：先建「待付定金」，再改成「已确认」，和客人自己预约后你确认定金的流程一样（确认邮件照常发）
      const email = row.email || null;
      const base = Object.assign({}, row, { status: "pending", email: null, deposit_due: new Date(Date.now() + 3600e3).toISOString() });
      if (!LIVE) {
        const all = JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]");
        const b = Object.assign(base, { id: "b" + Date.now(), status: "confirmed", confirmed_at: new Date().toISOString(), email }); all.push(b);
        localStorage.setItem("onea:demo-bookings", JSON.stringify(all)); return b;
      }
      const db = await sb();
      let r = await db.from("bookings").insert(base).select().single();
      if (r.error && /lang/.test(r.error.message || "")) { delete base.lang; r = await db.from("bookings").insert(base).select().single(); }
      if (r.error) throw r.error;
      const u = await db.from("bookings").update({ status: "confirmed", confirmed_at: new Date().toISOString(), email }).eq("id", r.data.id).select().single();   // 代客预约默认已收定金
      if (u.error) { await db.from("bookings").delete().eq("id", r.data.id); throw u.error; }
      return u.data;
    },
    async addPastBooking(row) {   // 后台补录已做完的护理：直接「已确认」，没有邮箱，不发任何邮件
      const base = Object.assign({}, row, { status: "confirmed", confirmed_at: new Date().toISOString(), email: null });
      if (!LIVE) {
        const all = JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]"); const b = Object.assign(base, { id: "b" + Date.now() }); all.push(b);
        localStorage.setItem("onea:demo-bookings", JSON.stringify(all)); return b;
      }
      const db = await sb();
      let r = await db.from("bookings").insert(base).select().single();
      if (r.error && /lang/.test(r.error.message || "")) { delete base.lang; r = await db.from("bookings").insert(base).select().single(); }
      if (r.error) throw r.error;
      return r.data;
    },
    async addBlock(startISO, endISO, note) {
      const row = { ref: "BLOCK-" + Math.random().toString(36).slice(2,7).toUpperCase(), status: "blocked", name: note || "占用", phone: "-",
                    items: [], total_min: 0, total_price: 0, start_at: startISO, end_at: endISO, block_end: endISO };
      if (!LIVE) {
        const all = JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]"); row.id = "b" + Date.now(); all.push(row);
        localStorage.setItem("onea:demo-bookings", JSON.stringify(all)); return row;
      }
      const db = await sb();
      const { data, error } = await db.from("bookings").insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async deleteBooking(id) {
      if (!LIVE) { const all = JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]").filter(x => x.id !== id); localStorage.setItem("onea:demo-bookings", JSON.stringify(all)); return; }
      const db = await sb();
      const { error } = await db.from("bookings").delete().eq("id", id);
      if (error) throw error;
    },

    /* ---------- 到店前问卷（仅后台可读） ---------- */
    async listIntakes() {
      if (!LIVE) { try { return JSON.parse(localStorage.getItem("onea:demo-intake") || "[]"); } catch (e) { return []; } }
      const db = await sb();
      const { data, error } = await db.from("intake_submissions").select("*").order("created_at", { ascending: false }).limit(300);
      if (error) throw error;
      return data;
    },
    async setIntakeHandled(id, handled) {
      if (!LIVE) {
        const all = await DB.listIntakes(); const x = all.find(i => i.id === id); if (x) x.handled = handled;
        try { localStorage.setItem("onea:demo-intake", JSON.stringify(all)); } catch (e) {} return;
      }
      const db = await sb();
      const { error } = await db.from("intake_submissions").update({ handled }).eq("id", id);
      if (error) throw error;
    },
    async deleteIntake(id) {
      if (!LIVE) {
        const all = (await DB.listIntakes()).filter(i => i.id !== id);
        try { localStorage.setItem("onea:demo-intake", JSON.stringify(all)); } catch (e) {} return;
      }
      const db = await sb();
      const { error } = await db.from("intake_submissions").delete().eq("id", id);
      if (error) throw error;
    },

    /* ---------- 顾客偏好档案（仅后台）：单独一张表，客人端读不到 ---------- */
    async getComfort(clientId) {
      if (!clientId) return null;
      if (!LIVE) {
        try { return (JSON.parse(localStorage.getItem("onea:demo-comfort") || "{}"))[clientId] || null; }
        catch (e) { return null; }
      }
      const db = await sb();
      const { data, error } = await db.from("client_comfort").select("*").eq("client_id", clientId).maybeSingle();
      if (error) throw error;
      return data;
    },
    /* ---------- 光子 / 脱毛参数记录（只有后台能读写） ---------- */
    async lightList(cid) {
      if (!LIVE) return lightDemo().filter(r => r.client_id === cid);
      const db = await sb();
      const { data, error } = await db.from("client_light_records").select("*").eq("client_id", cid).order("treated_on", { ascending: false });
      if (error) throw new Error(/client_light_records|schema cache/.test(String(error.message || "")) ? "请先在 Supabase 运行 light-records.sql" : error.message);
      return data;
    },
    async lightSave(cid, r) {
      const row = { client_id: cid, treated_on: r.treated_on, kind: r.kind, service: r.service, area: String(r.area || "").trim().slice(0, 120) || null,
        phototype: r.phototype || null, fluence: r.fluence ?? null, reactions: r.reactions || [], followups: r.followups || [], data: r.data || {}, updated_at: new Date().toISOString() };
      if (!LIVE) {
        const all = lightDemo(), n = Object.assign({ id: r.id || "l" + Date.now(), created_at: r.created_at || row.updated_at }, row);
        localStorage.setItem("onea:demo-light", JSON.stringify([...all.filter(x => x.id !== n.id), n])); return n;
      }
      const db = await sb(), t = db.from("client_light_records");
      const { data, error } = await (r.id ? t.update(row).eq("id", r.id) : t.insert(row)).select().single();
      if (error) throw error;
      return data;
    },
    async lightDelete(id) {
      if (!LIVE) { localStorage.setItem("onea:demo-light", JSON.stringify(lightDemo().filter(x => x.id !== id))); return; }
      const db = await sb(); const { error } = await db.from("client_light_records").delete().eq("id", id); if (error) throw error;
    },
    async lightDue(from, to) {   // 这段时间做过、还没有任何反馈的
      if (!LIVE) return lightDemo().filter(r => r.treated_on >= from && r.treated_on <= to && !(r.followups || []).length);
      const db = await sb();
      const { data, error } = await db.from("client_light_records").select("id,client_id,treated_on,kind,service,area,followups").gte("treated_on", from).lte("treated_on", to).order("treated_on", { ascending: true });
      if (error) throw error;
      return (data || []).filter(r => !(r.followups || []).length);
    },
    async savePhototype(clientId, n) {   // 护理师确认的肤色分型（1–6，null = 清除）；只有后台能读
      const row = { client_id: clientId, phototype: n || null, phototype_at: n ? new Date().toISOString() : null };
      if (!LIVE) {
        let all = {};
        try { all = JSON.parse(localStorage.getItem("onea:demo-comfort") || "{}"); } catch (e) {}
        all[clientId] = Object.assign({}, all[clientId], row);
        try { localStorage.setItem("onea:demo-comfort", JSON.stringify(all)); } catch (e) {}
        return row;
      }
      const db = await sb();
      const { data, error } = await db.from("client_comfort").upsert(row, { onConflict: "client_id" }).select("phototype,phototype_at").single();
      if (error) throw new Error(/phototype/.test(String(error.message || "")) ? "请先在 Supabase 运行 phototype.sql" : error.message);
      return data;
    },
    async saveComfort(clientId, c) {
      const row = {
        client_id: clientId,
        room_temp: c.room_temp || null, pressure: c.pressure || null, atmosphere: c.atmosphere || null,
        sensitivities: (c.sensitivities || "").trim() || null,
        touches: (c.touches || "").trim() || null,
        private_notes: (c.private_notes || "").trim() || null,
        consent: !!c.consent,
        updated_at: new Date().toISOString()
      };
      if (!LIVE) {
        let all = {};
        try { all = JSON.parse(localStorage.getItem("onea:demo-comfort") || "{}"); } catch (e) {}
        all[clientId] = Object.assign({}, all[clientId], row);
        try { localStorage.setItem("onea:demo-comfort", JSON.stringify(all)); } catch (e) {}
        return row;
      }
      const db = await sb();
      const { data, error } = await db.from("client_comfort").upsert(row, { onConflict: "client_id" }).select().single();
      if (error) throw error;
      return data;
    },

    /* ---------- 储值余额：只记流水，金额以「分」存；写入只走数据库函数 ---------- */
    async listBalance(clientId) {
      if (!clientId) return [];
      if (!LIVE) return balDemo.rows(clientId);
      const db = await sb();
      const { data, error } = await db.from("balance_transactions").select("*").eq("client_id", clientId).order("created_at", { ascending: false }).limit(300);
      if (error) throw error;
      return data;
    },
    async balanceTopup(clientId, paidCents, bonusCents, method, note) {
      if (!LIVE) return balDemo.topup(clientId, paidCents, bonusCents, method, note);
      return balRpc("balance_topup", { p_client: clientId, p_paid_cents: paidCents, p_bonus_cents: bonusCents || 0, p_method: method || null, p_note: note || null });
    },
    async balanceRedeem(clientId, amountCents, ref, labelZh, labelEn, note) {
      if (!LIVE) return balDemo.redeem(clientId, amountCents, ref, labelZh, labelEn, note);
      return balRpc("balance_redeem", { p_client: clientId, p_amount_cents: amountCents, p_booking_ref: ref || null, p_label_zh: labelZh || null, p_label_en: labelEn || null, p_note: note || null });
    },
    async balanceAdjust(clientId, type, paidCents, bonusCents, note) {
      if (!LIVE) return balDemo.adjust(clientId, type, paidCents, bonusCents, note);
      return balRpc("balance_adjust", { p_client: clientId, p_type: type, p_paid_cents: paidCents || 0, p_bonus_cents: bonusCents || 0, p_note: note || "" });
    },
    /* ---------- 护肤柜：客人自己写（验证手机号+访问码），你在后台打标签 ---------- */
    async shelfList(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); return c ? { ok: true, limit: SHELF.limit, slots: shelfDemo.slots(c.id), items: shelfDemo.clientRows(c.id) } : { ok: false, error: "nomatch" }; }
      return shelfRpc("shelf_list", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async shelfPhotos(phone, code, id) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false }; const p = shelfDemo.photos()[id] || {}; return { ok: true, front: p.front || null, ingredients: p.ingredients || null }; }
      return shelfRpc("shelf_photos_get", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id });
    },
    // item: name, brand, category, usage, opened, note；照片键（thumb/front/ingredients）只在有改动时才带
    async shelfSave(phone, code, id, item) {
      if (!LIVE) {
        const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        if (!String(item.name || "").trim()) return { ok: false, error: "name_required" };
        return shelfDemo.save(c.id, id, item);
      }
      return shelfRpc("shelf_save", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id || null, p_item: item });
    },
    // 客人：自己的下一次预约（upcoming.sql）。演示模式读本机的演示预约。
    async clientUpcoming(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        let all = []; try { all = JSON.parse(localStorage.getItem("onea:demo-bookings") || "[]"); } catch (e) {}
        const now = Date.now();
        return { ok: true, bookings: all.filter(b => String(b.phone || "").replace(/\D/g, "").slice(-10) === c.phone && ["pending","confirmed"].includes(b.status) && !b.completed_at && Date.parse(b.end_at) > now)
          .sort((x, y) => Date.parse(x.start_at) - Date.parse(y.start_at)).slice(0, 3) }; }
      return shelfRpc("client_upcoming", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    // 前后对比照片：存在客人账户里（skin-photos.sql）。演示模式存在本机。
    async skinPhotosGet(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        try { return { ok: true, photos: JSON.parse(localStorage.getItem("onea:demo-skinphotos:" + c.id) || "{}") }; } catch (e) { return { ok: true, photos: {} }; } }
      return shelfRpc("skin_photos_get", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async skinPhotoSave(phone, code, slot, data) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        const k = "onea:demo-skinphotos:" + c.id; let all = {}; try { all = JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) {}
        const d = new Date(), on = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
        if (data) all[slot] = { data, taken_on: on }; else delete all[slot];
        try { localStorage.setItem(k, JSON.stringify(all)); } catch (e) { return { ok: false, error: "photo_too_big" }; }
        return { ok: true, taken_on: on }; }
      return shelfRpc("skin_photo_save", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_slot: slot, p_data: data || "" });
    },
    async shelfDelete(phone, code, id) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; shelfDemo.del(c.id, id); return { ok: true }; }
      return shelfRpc("shelf_delete", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id });
    },
    async shelfForClient(clientId) {   // 后台：不含大图
      if (!clientId) return [];
      if (!LIVE) return shelfDemo.rows(clientId);
      const db = await sb();
      const { data, error } = await db.from("shelf_items").select("id,client_id,name,brand,category,usage,opened,note,thumb,verdict,advice_zh,advice_en,created_at,updated_at,reviewed_at,needs_review,pub_verdict,pub_advice_zh,pub_advice_en,published_at,submitted_at,submitted_season,in_draft").eq("client_id", clientId).order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    // 肌肤检测报告 PDF（skin-reports.sql）。演示模式存在本机。
    /* ---------- 护理后「有点担心」：客人发给护理师 ---------- */
    async careWorry(phone, code, day, care, note) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        const a = worryDemo.all().filter(x => !(x.client_id === c.id && x.visit_day === day)); a.push({ id: "w" + Date.now(), client_id: c.id, visit_day: day, care, note, created_at: new Date().toISOString(), handled_at: null }); worryDemo.put(a); return { ok: true }; }
      return shelfRpc("care_worry", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_day: day, p_care: care || null, p_note: note || null });
    },
    async careWorries() {   // 后台：还没处理的
      if (!LIVE) return worryDemo.all().filter(x => !x.handled_at);
      const db = await sb(); const { data, error } = await db.from("care_worries").select("*").is("handled_at", null).order("created_at", { ascending: true });
      if (error) throw error; return data;
    },
    async careWorryDone(id) {
      const at = new Date().toISOString();
      if (!LIVE) return worryDemo.put(worryDemo.all().map(x => x.id === id ? { ...x, handled_at: at } : x));
      const db = await sb(); const { error } = await db.from("care_worries").update({ handled_at: at }).eq("id", id); if (error) throw error;
    },
    /* ---------- 会员手册 PDF：只有会员能取 ---------- */
    async memberKitPdf(phone, code, k) {
      if (!LIVE) return { ok: false, error: "not_ready" };
      return shelfRpc("member_kit_pdf", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_lang: k });
    },
    async kitFiles() {   // 后台：已上传哪几份
      if (!LIVE) return [];
      const db = await sb(); const { data, error } = await db.from("kit_files").select("lang,file_name,updated_at"); if (error) throw error; return data;
    },
    async kitUpload(k, pdf, name) {
      if (!LIVE) throw new Error("演示模式不能上传");
      const db = await sb(); const { error } = await db.from("kit_files").upsert({ lang: k, pdf, file_name: name, updated_at: new Date().toISOString() }); if (error) throw error;
    },
    async skinReportUpload(clientId, pdf, fileName) {   // 后台
      if (!LIVE) { const id = "r" + Date.now(), k = "onea:demo-report:" + id;
        try { localStorage.setItem(k, JSON.stringify({ client_id: clientId, pdf, file_name: fileName })); } catch (e) { throw new Error("演示模式下本机存不下这么大的文件"); }
        return id; }
      const db = await sb();
      const { data, error } = await db.from("skin_reports").insert({ client_id: clientId, pdf, file_name: fileName || null }).select("id").single();
      if (error) throw error;
      return data.id;
    },
    async skinReportAdmin(id) {   // 后台：取回 PDF
      if (!LIVE) { try { return JSON.parse(localStorage.getItem("onea:demo-report:" + id) || "null")?.pdf || null; } catch (e) { return null; } }
      const db = await sb();
      const { data, error } = await db.from("skin_reports").select("pdf").eq("id", id).maybeSingle();
      if (error) throw error;
      return data ? data.pdf : null;
    },
    async skinReportDelete(id) {   // 后台
      if (!LIVE) { localStorage.removeItem("onea:demo-report:" + id); return; }
      const db = await sb();
      const { error } = await db.from("skin_reports").delete().eq("id", id);
      if (error) throw error;
    },
    async skinReportPdf(phone, code, id) {   // 客人：只能打开自己的
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        try { const r = JSON.parse(localStorage.getItem("onea:demo-report:" + id) || "null"); return r && r.client_id === c.id ? { ok: true, pdf: r.pdf, name: r.file_name } : { ok: false, error: "not_found" }; } catch (e) { return { ok: false, error: "not_found" }; } }
      return shelfRpc("skin_report_pdf", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id });
    },
    async shelfPhotosAdmin(id) {
      if (!LIVE) { const p = shelfDemo.photos()[id] || {}; return { front: p.front || null, ingredients: p.ingredients || null }; }
      const db = await sb();
      const { data, error } = await db.from("shelf_photos").select("front,ingredients").eq("item_id", id).maybeSingle();
      if (error) throw error;
      return data || {};
    },
    async shelfPending() {   // { client_id: 待查看件数 }，客人还没提交的不算
      const rows = !LIVE ? shelfDemo.all().filter(r => needsReview(r) && r.submitted_at && !r.in_draft && !r.stopped_at) : await (async () => {
        const db = await sb();
        const { data, error } = await db.from("shelf_items").select("client_id").eq("needs_review", true).eq("in_draft", false).not("submitted_at", "is", null).is("stopped_at", null).limit(5000);
        if (error) throw error; return data;
      })();
      return rows.reduce((m, r) => (m[r.client_id] = (m[r.client_id] || 0) + 1, m), {});
    },
    async shelfPublish(clientId) {
      if (!LIVE) return shelfDemo.publish(clientId);
      const db = await sb();
      const { data, error } = await db.rpc("shelf_publish", { p_client: clientId });
      if (error) throw new Error(String(error.message || "").includes("function") ? "请先在 Supabase 运行 routine.sql" : error.message);
      return data;
    },

    /* ---------- Routine Card：草稿只有你能看；客人只读已发布的版本 ---------- */
    async routineGet(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; const r = routineDemo.get(c.id); return { ok: true, card: r.published || null, published_at: r.published_at || null }; }
      return shelfRpc("routine_get", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async routineAdmin(clientId) {
      if (!LIVE) return routineDemo.get(clientId);
      const db = await sb();
      const { data, error } = await db.from("routine_cards").select("*").eq("client_id", clientId).maybeSingle();
      if (error) throw error;
      return data || {};
    },
    async routineSave(clientId, draft, publish) {
      const row = { client_id: clientId, draft, updated_at: new Date().toISOString() };
      if (publish) { row.published = draft; row.published_at = new Date().toISOString(); }
      if (!LIVE) return routineDemo.put(clientId, row);
      const db = await sb();
      const { data, error } = await db.from("routine_cards").upsert(row, { onConflict: "client_id" }).select().single();
      if (error) throw new Error(/routine_cards|schema cache/.test(String(error.message || "")) ? "请先在 Supabase 运行 routine.sql" : error.message);
      return data;
    },

    /* ---------- 代金券 + Shelf Edit 记录（只有后台能写） ---------- */
    async perksGet(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        return { ok: true, vouchers: perkDemo.list("v", c.id), shelf_edits: perkDemo.list("e", c.id).filter(x => x.status !== "cancelled") }; }
      return shelfRpc("member_perks", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    /* ---------- 一签一念：每天一张 ---------- */
    async noteList(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        return { ok: true, today: torontoDay(), draws: noteDemo.list(c.id) }; }
      return shelfRpc("note_list", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async noteDraw(phone, code, total) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return noteDemo.draw(c.id, total); }
      return shelfRpc("note_draw", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_total: total });
    },
    /* ---------- 时光信：写给未来的自己 ---------- */
    async letterList(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return letterDemo.list(c.id); }
      return shelfRpc("letter_list", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async letterWrite(phone, code, body, months, on, theme) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return letterDemo.write(c.id, body, months, on, theme); }
      return shelfRpc("letter_write", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_body: body, p_months: months, p_on: on || null, p_share: false, p_theme: theme || null });
    },
    async letterOpen(phone, code, id) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return letterDemo.open(c.id, id); }
      return shelfRpc("letter_open", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id });
    },
    async letterAdmin() {
      if (!LIVE) return letterDemo.admin();
      const db = await sb(); const { data, error } = await db.rpc("letter_admin");
      if (error) throw new Error(/function|schema cache/.test(String(error.message || "")) ? "setup" : error.message);
      return data;
    },
    /* ---------- 客人联系方式：邮箱 ---------- */
    async clientContact(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return { ok: true, phone: c.phone, email: c.email || null }; }
      return shelfRpc("client_contact", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async clientSetEmail(phone, code, email) {
      if (!LIVE) { const all = demoLoad(), c = all.find(x => x.phone === normPhone(phone) && x.code === String(code || "").trim()); if (!c) return { ok: false, error: "nomatch" };
        const e = String(email || "").trim().toLowerCase();
        if (e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return { ok: false, error: "bad_email" };
        c.email = e || null; demoSave(); return { ok: true, email: c.email }; }
      return shelfRpc("client_set_email", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_email: email });
    },
    /* ---------- 礼品卡：客人在 app 申请，后台处理 ---------- */
    async giftMine(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        return { ok: true, orders: giftDemo.all().filter(g => g.buyer_id === c.id).map(giftDemo.pub) }; }
      return shelfRpc("gift_orders_mine", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async giftCreate(phone, code, o) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return giftDemo.create(c.id, o); }
      return shelfRpc("gift_order_create", { p_phone: normPhone(phone), p_code: String(code || "").trim(),
        p_amount: o.amount, p_to_name: o.to_name, p_to_phone: o.to_phone, p_message: o.message || null });
    },
    async giftCancel(phone, code, id) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return giftDemo.cancel(c.id, id); }
      return shelfRpc("gift_order_cancel", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id });
    },
    async giftOrdersAll() {   // 后台：所有礼品卡订单
      if (!LIVE) return giftDemo.all().sort((a, b) => b.created_at.localeCompare(a.created_at));
      const db = await sb();
      const { data, error } = await db.from("gift_orders").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error; return data;
    },
    async giftOrderSave(id, patch) {   // 后台：改状态 / 编号 / 备注
      if (!LIVE) return giftDemo.save(id, patch);
      const db = await sb();
      const { data, error } = await db.from("gift_orders").update(patch).eq("id", id).select().single();
      if (error) throw error; return data;
    },
    /* ---------- 盲盒：一人一码（后台；表和函数在 box/box.sql） ---------- */
    async boxLoad(ev) {
      if (!LIVE) throw new Error("demo");
      const db = await sb();
      const sync = await db.rpc("box_sync", { p_event: ev.id, p_prizes: ev.prizes });
      if (sync.error) throw sync.error;
      const [p, c] = await Promise.all([
        db.from("box_prizes").select("*").eq("event_id", ev.id).order("sort"),
        db.from("box_codes").select("*").eq("event_id", ev.id).order("created_at", { ascending: false }).limit(1000)]);
      if (p.error) throw p.error; if (c.error) throw c.error;
      return { prizes: p.data, codes: c.data };
    },
    async boxRpc(fn, args) {
      const db = await sb(); const { data, error } = await db.rpc(fn, args);
      if (error) throw error; return data;
    },
    /* ---------- 中文 → 英文翻译（后台，DeepL） ---------- */
    async translate(texts) {
      if (!LIVE) return texts.map(t => "[EN] " + t);
      const db = await sb();
      const { data, error } = await db.functions.invoke("translate", { body: { texts } });
      if (error || !data || !Array.isArray(data.texts)) {
        const code = (data && data.error) || "";
        throw new Error(code === "no_key" ? "还没有设置 DeepL 密钥（DEEPL_KEY）" : /deepl_456/.test(code) ? "DeepL 本月免费额度用完了" : /deepl_403/.test(code) ? "DeepL 密钥不对" : "翻译服务暂时不可用，请检查 Supabase 的 translate 函数");
      }
      return data.texts;
    },
    /* ---------- 知情同意书（只有后台能读） ---------- */
    async consentLinkCreate(cid) {
      if (!LIVE) return { ok: true, token: "demo" + Math.random().toString(36).slice(2, 10) };
      const db = await sb();
      const { data, error } = await db.rpc("consent_link_create", { p_client: cid });
      if (error) throw new Error(/function|schema cache/.test(String(error.message || "")) ? "请先在 Supabase 运行 consent.sql" : error.message);
      return data;
    },
    async consentForms(cid) {
      if (!LIVE) return [];
      const db = await sb();
      const { data, error } = await db.from("consent_forms").select("*").eq("client_id", cid).order("signed_at", { ascending: false });
      if (error) throw new Error(/consent_forms|schema cache/.test(String(error.message || "")) ? "请先在 Supabase 运行 consent.sql" : error.message);
      return data;
    },
    async shelfEditStatus(phone, code) {   // 客人：本季 Shelf Edit 状态 closed / open / submitted / done
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        const k = seasonOf().key, n = nextSeason().key, mine = perkDemo.all("e").filter(x => x.client_id === c.id && x.status !== "cancelled"), e = liveEdit(mine);
        return { ok: true, season: k, state: !e ? "closed" : e.status === "done" ? "done" : e.submitted_at ? "submitted" : "open", edit: e,
          next: mine.some(x => x.season_key === n), past: mine.some(x => x.season_key !== k && x.season_key !== n),
          renew: renewDemo.all().some(x => x.client_id === c.id && x.season_key === openSeason(mine).key) }; }
      return shelfRpc("shelf_edit_status", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async shelfEditSubmit(phone, code) {   // 客人：提交现在的草稿，每件用掉该类别的 1 个名额；季内可以分几次
      if (!LIVE) { const c = demoFind(phone, code); return c ? shelfDemo.submit(c.id) : { ok: false, error: "nomatch" }; }
      return shelfRpc("shelf_edit_submit", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async shelfUnlock(clientId) {   // 后台：把还没看的退回给客人修改，名额也退回
      if (!LIVE) return shelfDemo.unlock(clientId);
      const db = await sb(); const { data, error } = await db.rpc("shelf_unlock", { p_client: clientId }); if (error) throw error; return data;
    },
    /* ---------- 请柬 ---------- */
    async inviteStatus(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); return c ? inviteDemo.status(c) : { ok: false, error: "nomatch" }; }
      return shelfRpc("invite_status", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async inviteCreate(phone, code, guest, from, cover) {
      if (!LIVE) { const c = demoFind(phone, code); return c ? inviteDemo.create(c, guest, from, cover) : { ok: false, error: "nomatch" }; }
      return shelfRpc("invite_create", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_guest: guest, p_from: from, p_cover: cover });
    },
    async inviteOpen(phone, code, from, cover) {   // 朋友圈版：一个码，先到先得
      if (!LIVE) { const c = demoFind(phone, code); return c ? inviteDemo.open(c, from, cover) : { ok: false, error: "nomatch" }; }
      return shelfRpc("invite_open", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_from: from, p_cover: cover });
    },
    async inviteVoid(phone, code, invite) {
      if (!LIVE) { const a = inviteDemo.all(); a.forEach(x => { if (x.code === invite) x.voided_at = new Date().toISOString(); }); inviteDemo.put(a); return { ok: true }; }
      return shelfRpc("invite_void", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_invite: invite });
    },
    async invitesAll() {   // 后台：最近的请柬 + 用请柬预约的记录
      if (!LIVE) return { invites: inviteDemo.all().filter(x => !x.voided_at), bookings: [] };
      const db = await sb();
      const [a, b] = await Promise.all([
        db.from("invites").select("*").is("voided_at", null).order("created_at", { ascending: false }).limit(1000),
        db.from("bookings").select("id,name,phone,note,status,start_at,completed_at").like("note", "%请柬 Invitation:%").limit(1000)]);
      if (a.error) throw a.error; if (b.error) throw b.error; return { invites: a.data, bookings: b.data };
    },
    async inviteThankedIds(id, ids) {   // 朋友圈版：按预约逐个记谢礼
      if (!LIVE) { const a = inviteDemo.all(); a.forEach(x => { if (x.id === id) x.thanked_ids = ids; }); return inviteDemo.put(a); }
      const db = await sb(); const { error } = await db.from("invites").update({ thanked_ids: ids }).eq("id", id); if (error) throw error;
    },
    async inviteThanked(id, on) {
      const v = on ? new Date().toISOString() : null;
      if (!LIVE) { const a = inviteDemo.all(); a.forEach(x => { if (x.id === id) x.thanked_at = v; }); return inviteDemo.put(a); }
      const db = await sb(); const { error } = await db.from("invites").update({ thanked_at: v }).eq("id", id); if (error) throw error;
    },
    async shelfRenew(phone, code) {   // 客人：申请开启下一季
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        const mine = perkDemo.all("e").filter(x => x.client_id === c.id && x.status !== "cancelled"), k = openSeason(mine).key;
        if (mine.some(x => x.season_key === k)) return { ok: false, error: "already_open" };
        const a = renewDemo.all(); if (!a.some(x => x.client_id === c.id && x.season_key === k)) { a.push({ id: "r" + Date.now(), client_id: c.id, season_key: k, created_at: new Date().toISOString() }); renewDemo.put(a); }
        return { ok: true, season_key: k }; }
      return shelfRpc("shelf_renew_request", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async shelfRenewals() {   // 后台：续季申请（本季和下一季）
      const ks = [seasonOf().key, nextSeason().key];
      if (!LIVE) return renewDemo.all().filter(x => ks.includes(x.season_key));
      const db = await sb();
      const { data, error } = await db.from("shelf_renewals").select("*").in("season_key", ks).order("created_at", { ascending: true });
      if (error) throw error; return data;
    },
    async shelfRenewalDelete(id) {
      if (!LIVE) return renewDemo.put(renewDemo.all().filter(x => x.id !== id));
      const db = await sb(); const { error } = await db.from("shelf_renewals").delete().eq("id", id); if (error) throw error;
    },
    async shelfEditsNow() {   // 后台：本季和下一季所有没取消的 Shelf Edit
      const ks = [seasonOf().key, nextSeason().key];
      if (!LIVE) return perkDemo.all("e").filter(x => x.status !== "cancelled" && ks.includes(x.season_key));
      const db = await sb();
      const { data, error } = await db.from("shelf_edits").select("*").neq("status", "cancelled").in("season_key", ks).order("visit_date", { ascending: true }).limit(5000);
      if (error) throw error; return data;
    },
    async vouchersAll() {   // 后台：所有券（只要 client_id / season_key / used_at）
      if (!LIVE) return perkDemo.all("v");
      const db = await sb();
      const { data, error } = await db.from("vouchers").select("id,client_id,season_key,used_at,expires_on").limit(5000);
      if (error) throw error; return data;
    },
    async voucherIssue(rows) {   // 同一季度已经有券的会自动跳过
      if (!LIVE) return perkDemo.issue(rows);
      const db = await sb();
      const { data, error } = await db.from("vouchers").upsert(rows, { onConflict: "client_id,season_key", ignoreDuplicates: true }).select();
      if (error) throw new Error(/vouchers|schema cache/.test(String(error.message||"")) && !/duplicate/.test(error.message) ? "请先在 Supabase 运行 perks.sql" : error.message);
      return data || [];
    },
    async vouchersForClient(cid) {
      if (!LIVE) return perkDemo.list("v", cid);
      const db = await sb();
      const { data, error } = await db.from("vouchers").select("*").eq("client_id", cid).order("issued_on", { ascending: false });
      if (error) throw error; return data;
    },
    async voucherUpdate(id, patch) {
      if (!LIVE) return perkDemo.update("v", id, patch);
      const db = await sb();
      const { data, error } = await db.from("vouchers").update(patch).eq("id", id).select().single();
      if (error) throw error; return data;
    },
    async voucherDelete(id) {
      if (!LIVE) return perkDemo.del("v", id);
      const db = await sb(); const { error } = await db.from("vouchers").delete().eq("id", id); if (error) throw error;
    },
    async shelfEditsForClient(cid) {
      if (!LIVE) return perkDemo.list("e", cid);
      const db = await sb();
      const { data, error } = await db.from("shelf_edits").select("*").eq("client_id", cid).order("visit_date", { ascending: false });
      if (error) throw error; return data;
    },
    async shelfEditSave(row) {
      if (!LIVE) return perkDemo.saveEdit(row);
      const db = await sb();
      const q = row.id ? db.from("shelf_edits").update(row).eq("id", row.id).select().single() : db.from("shelf_edits").insert(row).select().single();
      const { data, error } = await q;
      if (error) throw new Error(/one_per_season|duplicate/.test(String(error.message||"")) ? "这位客人这个季度已经有一条 Shelf Edit 记录了" : error.message);
      return data;
    },
    async shelfEditDelete(id) {
      if (!LIVE) return perkDemo.del("e", id);
      const db = await sb(); const { error } = await db.from("shelf_edits").delete().eq("id", id); if (error) throw error;
    },

    async shelfAdminDelete(id) {
      if (!LIVE) { shelfDemo.put(shelfDemo.all().filter(r => r.id !== id)); const ph = shelfDemo.photos(); delete ph[id]; shelfDemo.putPhotos(ph); return; }
      const db = await sb();
      const { error } = await db.from("shelf_items").delete().eq("id", id);
      if (error) throw error;
    },
    async shelfReview(id, verdict, zh, en) {
      if (!LIVE) return shelfDemo.review(id, verdict, zh, en);
      const db = await sb();
      const { data, error } = await db.rpc("shelf_review", { p_id: id, p_verdict: verdict || null, p_advice_zh: zh || "", p_advice_en: en || "" });
      if (error) throw new Error(String(error.message || "").includes("function") ? "请先在 Supabase 运行 shelf.sql" : error.message);
      return data;
    },
    /* ---------- 护肤搭配提醒：成分表 / 处方 / 不适 / 后台成分标签（shelf-compat.sql） ---------- */
    async shelfExtraList(phone, code) {   // 客人
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; const rows = shelfDemo.all().filter(r => r.client_id === c.id);
        return { ok: true, items: rows.map(shelfDemo.extra) }; }
      return shelfRpc("shelf_extra_list", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async shelfExtraSave(phone, code, id, extra) {   // 客人
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        const all = shelfDemo.all(), r = all.find(x => x.id === id && x.client_id === c.id); if (!r) return { ok: false, error: "not_found" };
        const nx = { ingr_text: (extra.ingr_text || "").trim() || null, rx: extra.rx || null, discomfort: !!extra.discomfort, discomfort_note: extra.discomfort ? ((extra.discomfort_note || "").trim() || null) : null };
        if (nx.ingr_text !== (r.ingr_text || null) || nx.rx !== (r.rx || null) || nx.discomfort !== !!r.discomfort || nx.discomfort_note !== (r.discomfort_note || null)) r.updated_at = new Date().toISOString();
        Object.assign(r, nx); shelfDemo.put(all); return { ok: true }; }
      return shelfRpc("shelf_extra_save", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id, p_extra: extra });
    },
    async shelfSetStopped(phone, code, id, stopped) {   // 客人：不用了 / 改回在用（shelf-v2.sql）
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" };
        const all = shelfDemo.all(), r = all.find(x => x.id === id && x.client_id === c.id); if (!r) return { ok: false, error: "not_found" };
        if (!stopped && !shelfDemo.sent(r) && shelfDemo.full(c.id, r.category, id)) return { ok: false, error: "cat_limit" };
        r.stopped_at = stopped ? (r.stopped_at || new Date().toISOString()) : null; shelfDemo.put(all); return { ok: true }; }
      return shelfRpc("shelf_set_stopped", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p_id: id, p_stopped: !!stopped });
    },
    async shelfExtrasAdmin(clientId) {   // 后台：{ id: {...} }；还没运行 SQL 时返回 null
      const rows = !LIVE ? shelfDemo.all().filter(r => r.client_id === clientId).map(shelfDemo.extra) : await (async () => {
        const db = await sb();
        let { data, error } = await db.from("shelf_items").select("id,ingr_text,rx,discomfort,discomfort_note,actives_admin,stopped_at").eq("client_id", clientId);
        if (error) ({ data, error } = await db.from("shelf_items").select("id,ingr_text,rx,discomfort,actives_admin").eq("client_id", clientId));   // 还没运行 shelf-v2.sql
        if (error) return null; return data || [];
      })();
      if (!rows) return null;
      return Object.fromEntries(rows.map(r => [r.id, r]));
    },
    async shelfSetActives(id, actives) {   // 后台：null = 恢复自动识别
      if (!LIVE) { const all = shelfDemo.all(), r = all.find(x => x.id === id); if (r) { r.actives_admin = actives; shelfDemo.put(all); } return { ok: true }; }
      const db = await sb();
      const { data, error } = await db.rpc("shelf_set_actives", { p_id: id, p_actives: actives });
      if (error) throw new Error(/function|schema cache/.test(String(error.message || "")) ? "请先在 Supabase 运行 shelf-compat.sql" : error.message);
      return data;
    },

    /* ---------- Shelf Edit 升级：季中回访 + 买前问一问 ---------- */
    async shelfPlusStatus(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return plusDemo.status(c.id); }
      return shelfRpc("shelf_plus_status", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async shelfCheckinSave(phone, code, p) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return plusDemo.checkin(c.id, p); }
      return shelfRpc("shelf_checkin_save", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p });
    },
    async shelfAskSave(phone, code, p) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return plusDemo.ask(c.id, p); }
      return shelfRpc("shelf_ask_save", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p });
    },
    async plusForClient(clientId) {   // 后台：某位客人的回访 + 买前问一问（不含大图）
      if (!LIVE) { const a = plusDemo.all(); return { checkins: a.c.filter(x => x.client_id === clientId), asks: a.q.filter(x => x.client_id === clientId).map(x => ({ ...x, front: undefined, ingredients: undefined })) }; }
      const db = await sb();
      const [c, q] = await Promise.all([
        db.from("shelf_checkins").select("*").eq("client_id", clientId).order("created_at", { ascending: false }).limit(20),
        db.from("shelf_asks").select("id,client_id,season_key,name,brand,category,usage,ingr_text,note,thumb,sys,verdict,reply_zh,reply_en,created_at,replied_at").eq("client_id", clientId).order("created_at", { ascending: false }).limit(40)
      ]);
      if (c.error) throw c.error; if (q.error) throw q.error;
      return { checkins: c.data, asks: q.data };
    },
    async plusPending() {   // 后台首页：{ client_id: 待处理数 }（没回复的买前问一问 + 没看过的回访）
      const rows = !LIVE ? (() => { const a = plusDemo.all(); return a.q.filter(x => !x.replied_at).concat(a.c.filter(x => !x.seen_at)); })() : await (async () => {
        const db = await sb();
        const [q, c] = await Promise.all([db.from("shelf_asks").select("client_id").is("replied_at", null).limit(2000), db.from("shelf_checkins").select("client_id").is("seen_at", null).limit(2000)]);
        if (q.error) throw q.error; if (c.error) throw c.error; return q.data.concat(c.data);
      })();
      return rows.reduce((m, r) => (m[r.client_id] = (m[r.client_id] || 0) + 1, m), {});
    },
    async askPhotos(id) {   // 后台：买前问一问的两张大图
      if (!LIVE) { const x = plusDemo.all().q.find(r => r.id === id) || {}; return { front: x.front || null, ingredients: x.ingredients || null }; }
      const db = await sb();
      const { data, error } = await db.from("shelf_asks").select("front,ingredients").eq("id", id).single();
      if (error) throw error; return data;
    },
    async askReply(id, verdict, zh, en) {   // 后台：回复买前问一问（保存即发给客人）
      const patch = { verdict: verdict || null, reply_zh: zh || null, reply_en: en || null, replied_at: new Date().toISOString() };
      if (!LIVE) return plusDemo.patch("q", id, patch);
      const db = await sb();
      const { data, error } = await db.from("shelf_asks").update(patch).eq("id", id).select("id,verdict,reply_zh,reply_en,replied_at").single();
      if (error) throw error; return data;
    },
    async checkinSeen(id) {   // 后台：回访标记为已看
      const patch = { seen_at: new Date().toISOString() };
      if (!LIVE) return plusDemo.patch("c", id, patch);
      const db = await sb();
      const { error } = await db.from("shelf_checkins").update(patch).eq("id", id);
      if (error) throw error; return patch;
    },

    /* ---------- 拍照识别护肤品（Edge Function shelf-scan + Claude） ---------- */
    async shelfScanLeft(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return { ok: true, open: !!plusDemo.edit(c.id), used: Number(localStorage.getItem("onea:demo-scan") || 0), limit: 25 }; }
      return shelfRpc("shelf_scan_left", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async shelfScan(phone, code, mode, images) {   // mode: "shelf"（一张照片里多件）/ "item"（正面 + 成分表）
      if (!LIVE) {
        const used = Number(localStorage.getItem("onea:demo-scan") || 0) + images.length; localStorage.setItem("onea:demo-scan", String(used));
        await new Promise(r => setTimeout(r, 600));
        return mode === "shelf" ? { ok: true, left: 25 - used, products: [
            { brand: "La Roche-Posay", name: "Toleriane Hydrating Gentle Cleanser", category: "cleanser", unsure: false },
            { brand: "The Ordinary", name: "Niacinamide 10% + Zinc 1%", category: "serum", unsure: false },
            { brand: "", name: "Sunscreen SPF 50", category: "sunscreen", unsure: true } ] }
          : { ok: true, left: 25 - used, item: { brand: "The Ordinary", name: "Glycolic Acid 7% Toning Solution", category: "exfoliant",
              ingredients: "Aqua (Water), Glycolic Acid, Rosa Damascena Flower Water, Hamamelis Virginiana Leaf Water, Glycerin, Panax Ginseng Root Extract", partial: false, unsure: false } };
      }
      try {
        const db = await sb();
        const { data, error } = await db.functions.invoke("shelf-scan", { body: { phone: normPhone(phone), code: String(code || "").trim(), mode, images } });
        if (error) { let b = null; try { b = await error.context.json(); } catch (e) {} return b && b.error ? { ok: false, ...b } : { ok: false, error: "network" }; }
        return data;
      } catch (e) { return { ok: false, error: "network" }; }
    },

    /* ---------- 自动查找成分表（共享成分表库 → 上网查；Edge Function shelf-scan, mode lookup） ---------- */
    async shelfLookup(phone, code, p) {   // p: { brand, name, category, item_id? }
      if (!LIVE) {
        await new Promise(r => setTimeout(r, 700));
        const hit = /essence|cleanser|serum|sk-ii|torriden/i.test((p.brand || "") + " " + (p.name || ""));
        if (!hit) { if (p.item_id) shelfDemo.src(p.item_id, { kind: "notfound" }); return { ok: true, found: false, left: 19 }; }
        const ingr = "Water, Glycerin, Butylene Glycol, Niacinamide, Panthenol, Sodium Hyaluronate, Phenoxyethanol";
        if (p.item_id) { const all = shelfDemo.all(), it = all.find(x => x.id === p.item_id); if (it && !(it.ingr_text || "").trim()) { it.ingr_text = ingr; shelfDemo.put(all); }
          shelfDemo.src(p.item_id, { kind: "web", url: "https://www.sephora.com/", title: "Sephora" }); }
        return { ok: true, found: true, kind: "web", ingredients: ingr, url: "https://www.sephora.com/", title: "Sephora", note: "", left: 19 };
      }
      try {
        const db = await sb();
        const { data, error } = await db.functions.invoke("shelf-scan", { body: { phone: normPhone(phone), code: String(code || "").trim(), mode: "lookup", ...p } });
        if (error) { let b = null; try { b = await error.context.json(); } catch (e) {} return b && b.error ? { ok: false, ...b } : { ok: false, error: "network" }; }
        return data;
      } catch (e) { return { ok: false, error: "network" }; }
    },
    async shelfIngrSources(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return { ok: true, left: 19, items: shelfDemo.srcAll() }; }
      return shelfRpc("shelf_ingr_sources", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async ingrSrcAdmin(itemIds) {   // 后台：这些产品的成分表来源
      if (!itemIds || !itemIds.length) return {};
      if (!LIVE) { const m = {}; shelfDemo.srcAll().forEach(x => { if (itemIds.includes(x.item_id)) m[x.item_id] = x; }); return m; }
      const db = await sb();
      const { data, error } = await db.from("shelf_ingr_src").select("*").in("item_id", itemIds);
      if (error) throw error;
      return (data || []).reduce((m, r) => (m[r.item_id] = r, m), {});
    },

    /* ---------- 护肤人格测试（app 版） ---------- */
    async skinQuizGet(phone, code) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; return { ok: true, result: quizDemo.get(c.id) }; }
      return shelfRpc("skinquiz_get", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
    },
    async skinQuizSave(phone, code, payload) {
      if (!LIVE) { const c = demoFind(phone, code); if (!c) return { ok: false, error: "nomatch" }; quizDemo.put(c.id, payload); return { ok: true }; }
      return shelfRpc("skinquiz_save", { p_phone: normPhone(phone), p_code: String(code || "").trim(), p: payload });
    },
    async adminSkinQuiz(clientId) {   // 后台：某位客人的测试结果（没有时返回 null）
      if (!LIVE) return quizDemo.get(clientId);
      const db = await sb();
      const { data, error } = await db.from("skin_quiz").select("*").eq("client_id", clientId).maybeSingle();
      if (error) throw error;
      return data ? { ...data, at: data.updated_at } : null;
    },

    async clientBalance(phone, code) {
      if (!LIVE) {
        const c = demoLoad().find(x => x.phone === normPhone(phone) && x.code === String(code || "").trim());
        if (!c) return { ok: false };
        const rows = balDemo.rows(c.id), s = balSum(rows);
        return { ok: true, paid: s.paid, bonus: s.bonus, tx: rows.map(r => ({ type: r.type, paid: r.paid_cents, bonus: r.bonus_cents, label_zh: r.label_zh, label_en: r.label_en, at: r.created_at })) };
      }
      try {
        const db = await sb();
        const { data, error } = await db.rpc("client_balance", { p_phone: normPhone(phone), p_code: String(code || "").trim() });
        if (error) return { ok: false, error: "network" };
        return data;
      } catch (e) { return { ok: false, error: "network" }; }
    }
  };

  /* ---------- 储值：共用工具 + 演示模式 ---------- */
  const balSum = rows => rows.reduce((s, r) => ({ paid: s.paid + (r.paid_cents || 0), bonus: s.bonus + (r.bonus_cents || 0) }), { paid: 0, bonus: 0 });
  const BAL_ERR = { insufficient: "余额不足", note_required: "调整需要填写备注", bad_amount: "金额不正确", not_allowed: "请先登录后台" };
  async function balRpc(fn, args) {
    const db = await sb();
    const { data, error } = await db.rpc(fn, args);
    if (error) {
      const k = Object.keys(BAL_ERR).find(k => String(error.message || "").includes(k));
      throw new Error(k ? BAL_ERR[k] : (String(error.message || "").includes("function") ? "请先在 Supabase 运行 balance.sql" : error.message));
    }
    return data;
  }
  const balDemo = {
    KEY: "onea:demo-balance",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); } catch (e) { return []; } },
    put(rows) { try { localStorage.setItem(this.KEY, JSON.stringify(rows)); } catch (e) {} },
    rows(cid) { return this.all().filter(r => r.client_id === cid).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    add(cid, list) {
      const all = this.all(), now = Date.now();
      list.forEach((r, i) => all.push({ id: "t" + now.toString(36) + i, client_id: cid, paid_cents: 0, bonus_cents: 0, created_at: new Date(now + i).toISOString(), ...r }));
      this.put(all); const s = balSum(this.rows(cid)); return { paid: s.paid, bonus: s.bonus };
    },
    topup(cid, p, b, method, note) {
      if (!(p > 0) || b < 0) throw new Error(BAL_ERR.bad_amount);
      const list = [{ type: "topup", paid_cents: p, label_zh: "储值充值", label_en: "Top-up", method, note }];
      if (b > 0) list.push({ type: "bonus", bonus_cents: b, label_zh: "充值赠送", label_en: "Bonus" });
      return this.add(cid, list);
    },
    redeem(cid, amt, ref, zh, en, note) {
      if (!(amt > 0)) throw new Error(BAL_ERR.bad_amount);
      const s = balSum(this.rows(cid)); if (s.paid + s.bonus < amt) throw new Error(BAL_ERR.insufficient);
      const ub = Math.min(s.bonus, amt), up = amt - ub;
      const r = this.add(cid, [{ type: "redeem", paid_cents: -up, bonus_cents: -ub, booking_ref: ref, label_zh: zh, label_en: en, note }]);
      return { ...r, used_paid: up, used_bonus: ub };
    },
    adjust(cid, type, p, b, note) {
      if (!String(note || "").trim()) throw new Error(BAL_ERR.note_required);
      if (!p && !b) throw new Error(BAL_ERR.bad_amount);
      const s = balSum(this.rows(cid)); if (s.paid + p < 0 || s.bonus + b < 0) throw new Error(BAL_ERR.insufficient);
      return this.add(cid, [{ type, paid_cents: p, bonus_cents: b, label_zh: type === "refund" ? "余额退款" : "余额调整", label_en: type === "refund" ? "Refund" : "Adjustment", note }]);
    }
  };
  /* ---------- 时光信：演示模式（只存在这个浏览器） ---------- */
  const worryDemo = {
    all() { try { return JSON.parse(localStorage.getItem("onea:demo-worry") || "[]"); } catch (e) { return []; } },
    put(a) { try { localStorage.setItem("onea:demo-worry", JSON.stringify(a)); } catch (e) {} }
  };
  const letterDemo = {
    KEY: "onea:demo-letters",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); } catch (e) { return []; } },
    put(a) { try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) {} },
    addM(day, m) { const d = new Date(day + "T12:00:00"); d.setMonth(d.getMonth() + m); return d.toISOString().slice(0, 10); },
    nyStatus(cid) {
      const all = this.all(), n = all.filter(x => x.ny_no).length, mine = all.find(x => x.client_id === cid && x.ny_no);
      return { count: n, max: 100, end: "2027-02-28", mine: mine ? mine.ny_no : null, open: torontoDay() <= "2027-02-28" && n < 100 };
    },
    list(cid) {
      const d = torontoDay();
      return { ok: true, today: d, ny: this.nyStatus(cid), letters: this.all().filter(x => x.client_id === cid).sort((a, b) => a.deliver.localeCompare(b.deliver))
        .map(x => ({ id: x.id, written: x.written, deliver: x.deliver, theme: x.theme || null, ny_no: x.ny_no || null, ready: x.deliver <= d, opened: !!x.opened, body: x.deliver <= d ? x.body : null })) };
    },
    write(cid, body, months, on, theme) {
      const d = torontoDay(), b = String(body || "").trim(), all = this.all();
      if (!b) return { ok: false, error: "empty" }; if (b.length > 2000) return { ok: false, error: "too_long" };
      if (theme === "ny2027") { const st = this.nyStatus(cid);
        if (d > st.end) return { ok: false, error: "ny_over" }; if (st.mine) return { ok: false, error: "ny_done" }; if (st.count >= st.max) return { ok: false, error: "ny_full" }; }
      let dl = theme === "ny2027" ? "2028-01-01" : [3, 6, 12].includes(+months) ? this.addM(d, +months) : null;
      if (!dl && on && on >= this.addM(d, 1) && on <= this.addM(d, 36)) dl = on;
      if (!dl) return { ok: false, error: "bad_date" };
      if (all.some(x => x.client_id === cid && x.written === d)) return { ok: false, error: "one_per_day" };
      if (all.filter(x => x.client_id === cid && x.deliver > d).length >= 5) return { ok: false, error: "too_many" };
      const n = { id: "l" + Date.now().toString(36), client_id: cid, body: b, written: d, deliver: dl, opened: null, theme: theme === "ny2027" ? "ny2027" : null,
                  ny_no: theme === "ny2027" ? Math.max(0, ...all.map(x => x.ny_no || 0)) + 1 : null };
      all.push(n); this.put(all); return { ok: true, id: n.id, written: d, deliver: dl, theme: n.theme, ny_no: n.ny_no };
    },
    open(cid, id) {
      const all = this.all(), x = all.find(y => y.id === id && y.client_id === cid);
      if (!x) return { ok: false, error: "not_found" }; if (x.deliver > torontoDay()) return { ok: false, error: "sealed" };
      x.opened = x.opened || new Date().toISOString(); this.put(all); return { ok: true, id: x.id, body: x.body, written: x.written, deliver: x.deliver, theme: x.theme || null, ny_no: x.ny_no || null };
    },
    admin() {
      const all = this.all(), d = torontoDay(), fut = all.filter(x => x.deliver > d).map(x => x.deliver).sort();
      return { ok: true, total: all.length, writers: new Set(all.map(x => x.client_id)).size, sealed: fut.length, opened: all.filter(x => x.opened).length, next: fut[0] || null, ny: this.nyStatus(null) };
    }
  };
  /* ---------- 护肤柜：共用工具 + 演示模式 ---------- */
  function demoFind(phone, code) { return demoLoad().find(x => x.phone === normPhone(phone) && x.code === String(code || "").trim()); }
  const needsReview = r => !r.reviewed_at || r.updated_at > r.reviewed_at;
  async function shelfRpc(fn, args) {
    try {
      const db = await sb();
      const { data, error } = await db.rpc(fn, args);
      if (error) return { ok: false, error: /shelf_locked/.test(String(error.message || "")) ? "locked" : /cat_limit/.test(String(error.message || "")) ? "cat_limit" : /function|schema cache/.test(String(error.message || "")) ? "not_ready" : "network" };
      return data;
    } catch (e) { return { ok: false, error: "network" }; }
  }
  const shelfDemo = {
    KEY: "onea:demo-shelf", PKEY: "onea:demo-shelf-photos",
    srcAll() { try { return JSON.parse(localStorage.getItem("onea:demo-ingrsrc") || "[]"); } catch (e) { return []; } },
    src(id, v) { const a = this.srcAll().filter(x => x.item_id !== id); a.push({ item_id: id, ...v }); try { localStorage.setItem("onea:demo-ingrsrc", JSON.stringify(a)); } catch (e) {} },
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); } catch (e) { return []; } },
    put(rows) { try { localStorage.setItem(this.KEY, JSON.stringify(rows)); return true; } catch (e) { return false; } },
    // 名额：每类每季 3 件，提交才算
    cat: c => c === "retinoid" ? "serum" : SHELF.steps.includes(c) ? c : "",
    edit(cid) { return liveEdit(perkDemo.all("e").filter(x => x.client_id === cid)); },
    sent(r) { const e = this.edit(r.client_id); return !!(e && r.submitted_season === e.season_key); },
    slotRows() { try { return JSON.parse(localStorage.getItem("onea:demo-slots") || "[]"); } catch (e) { return []; } },
    slots(cid) { const e = this.edit(cid); return this.slotRows().filter(x => e && x.client_id === cid && x.season_key === e.season_key).reduce((m, x) => (m[x.category] = (m[x.category] || 0) + 1, m), {}); },
    drafts(cid) { return this.all().filter(r => r.client_id === cid && !r.stopped_at && !this.sent(r)); },
    full(cid, category, exceptId) { const k = this.cat(category); return !!k && (this.slots(cid)[k] || 0) + this.drafts(cid).filter(r => r.id !== exceptId && this.cat(r.category) === k).length >= SHELF.catLimit; },
    submit(cid) {
      const e = this.edit(cid); if (!e) return { ok: false, error: "not_open" };
      const ds = this.drafts(cid), used = this.slots(cid); if (!ds.length) return { ok: false, error: "empty_shelf" };
      if (ds.some(r => !this.cat(r.category))) return { ok: false, error: "need_cat" };
      const bad = SHELF.steps.find(k => (used[k] || 0) + ds.filter(r => this.cat(r.category) === k).length > SHELF.catLimit); if (bad) return { ok: false, error: "cat_limit", cat: bad };
      const now = new Date().toISOString(), all = this.all(), ids = ds.map(r => r.id);
      all.forEach(r => { if (ids.includes(r.id)) Object.assign(r, { submitted_at: now, submitted_season: e.season_key, in_draft: false, updated_at: now }); }); this.put(all);
      localStorage.setItem("onea:demo-slots", JSON.stringify(this.slotRows().concat(ds.map(r => ({ client_id: cid, season_key: e.season_key, category: this.cat(r.category), item_id: r.id })))));
      return { ok: true, state: "submitted", n: ds.length, edit: perkDemo.update("e", e.id, { submitted_at: e.submitted_at || now, batch_at: e.status === "done" || !e.batch_at ? now : e.batch_at, status: "booked" }) };
    },
    unlock(cid) {
      const e = this.edit(cid); if (!e) return { ok: false }; const all = this.all(), back = [];
      all.forEach(r => { if (r.client_id === cid && r.submitted_season === e.season_key && needsReview(r)) { back.push(r.id); Object.assign(r, { submitted_at: null, submitted_season: null, in_draft: true }); } }); this.put(all);
      localStorage.setItem("onea:demo-slots", JSON.stringify(this.slotRows().filter(x => !back.includes(x.item_id))));
      const left = all.some(r => r.client_id === cid && r.submitted_season === e.season_key);
      return { ok: true, n: back.length, edit: perkDemo.update("e", e.id, left ? { status: "done", batch_at: null } : { submitted_at: null, batch_at: null }) };
    },
    photos() { try { return JSON.parse(localStorage.getItem(this.PKEY) || "{}"); } catch (e) { return {}; } },
    putPhotos(p) { try { localStorage.setItem(this.PKEY, JSON.stringify(p)); return true; } catch (e) { return false; } },
    extra: r => ({ id: r.id, ingr_text: r.ingr_text || null, rx: r.rx || null, discomfort: !!r.discomfort, discomfort_note: r.discomfort_note || null,
      actives_admin: Array.isArray(r.actives_admin) ? r.actives_admin : null, stopped_at: r.stopped_at || null }),
    rows(cid) {   // 后台
      return this.all().filter(r => r.client_id === cid).map(r => ({ ...r, needs_review: needsReview(r) }))
        .sort((a, b) => a.created_at.localeCompare(b.created_at));
    },
    clientRows(cid) {   // 客人端：只看已发布的
      const ph = this.photos();
      return this.rows(cid).map(r => ({ id: r.id, name: r.name, brand: r.brand, category: r.category, usage: r.usage, opened: r.opened, note: r.note, thumb: r.thumb,
        has_front: !!ph[r.id]?.front, has_ingredients: !!ph[r.id]?.ingredients,
        verdict: r.pub_verdict || null, advice_zh: r.pub_advice_zh || "", advice_en: r.pub_advice_en || "", published_at: r.published_at || null,
        submitted_at: r.submitted_at || null, sent: this.sent(r), needs_review: !r.pub_verdict || r.updated_at > r.published_at }));
    },
    publish(cid) {
      const all = this.all(), now = new Date(Date.now() + 2).toISOString(); let n = 0;
      all.forEach(r => { if (r.client_id === cid && r.verdict && r.reviewed_at) { Object.assign(r, { pub_verdict: r.verdict, pub_advice_zh: r.advice_zh, pub_advice_en: r.advice_en, published_at: now }); n++; } });
      this.put(all); return { ok: true, published: n };
    },
    save(cid, id, it) {
      const all = this.all(), now = new Date().toISOString();
      const fields = { name: String(it.name).trim(), brand: it.brand || "", category: it.category || "", usage: it.usage || "", opened: it.opened || "", note: it.note || "" };
      if (id) { const r = all.find(x => x.id === id && x.client_id === cid); if (!r) return { ok: false, error: "not_found" }; if (this.sent(r)) return { ok: false, error: "locked" }; if (this.full(cid, fields.category, id)) return { ok: false, error: "cat_limit" }; Object.assign(r, fields, { updated_at: now, in_draft: true }); }
      else {
        if (all.filter(x => x.client_id === cid).length >= SHELF.limit) return { ok: false, error: "too_many" };
        if (this.full(cid, fields.category)) return { ok: false, error: "cat_limit" };
        id = "s" + Date.now().toString(36); all.push({ id, client_id: cid, ...fields, thumb: "", verdict: null, advice_zh: "", advice_en: "", created_at: now, updated_at: now, reviewed_at: null, submitted_at: null, submitted_season: null, in_draft: true });
      }
      const r = all.find(x => x.id === id); if ("thumb" in it) r.thumb = it.thumb || "";
      const ph = this.photos(), p = ph[id] || {};
      if ("front" in it) p.front = it.front || null;
      if ("ingredients" in it) p.ingredients = it.ingredients || null;
      ph[id] = p;
      return this.put(all) && this.putPhotos(ph) ? { ok: true, id } : { ok: false, error: "photo_too_big" };
    },
    del(cid, id) { this.put(this.all().filter(r => !(r.id === id && r.client_id === cid))); const ph = this.photos(); delete ph[id]; this.putPhotos(ph); },
    review(id, verdict, zh, en) {
      const all = this.all(), r = all.find(x => x.id === id); if (!r) throw new Error("not_found");
      Object.assign(r, { verdict: verdict || null, advice_zh: zh || "", advice_en: en || "", reviewed_at: new Date(Date.now() + 1).toISOString() });
      this.put(all); return { ...r, needs_review: false };
    }
  };

  /* ---------- 季中回访 + 买前问一问：演示模式 ---------- */
  const plusDemo = {
    KEY: "onea:demo-plus",
    all() { try { const a = JSON.parse(localStorage.getItem(this.KEY) || "{}"); return { c: a.c || [], q: a.q || [] }; } catch (e) { return { c: [], q: [] }; } },
    save(a) { try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) {} },
    edit(cid) { return liveEdit(perkDemo.all("e").filter(x => x.client_id === cid)); },
    status(cid) {
      const a = this.all(), k = seasonOf().key, e = this.edit(cid), ck = a.c.find(x => x.client_id === cid && x.season_key === k) || null;
      let due = null; if (e && e.submitted_at) { const d = new Date(e.submitted_at); d.setDate(d.getDate() + 28); due = d.toISOString().slice(0, 10); }
      const asks = a.q.filter(x => x.client_id === cid).map(x => ({ ...x, front: undefined, ingredients: undefined })).sort((x, y) => String(y.created_at).localeCompare(String(x.created_at)));
      return { ok: true, season: k, checkin_due: due, checkin: ck ? { ...ck, at: ck.created_at } : null, asks_open: !!e, asks_used: asks.filter(x => x.season_key === k).length, asks_limit: 5, asks };
    },
    checkin(cid, p) {
      const a = this.all(), k = seasonOf().key, st = this.status(cid);
      if (!st.checkin_due || new Date().toISOString().slice(0, 10) < st.checkin_due) return { ok: false, error: "not_due" };
      if (st.checkin) return { ok: false, error: "already" };
      a.c.push({ id: "c" + Date.now(), client_id: cid, season_key: k, feel: p.feel, sore_ids: p.sore_ids || [], followed: p.followed, note: p.note || "", created_at: new Date().toISOString(), seen_at: null });
      this.save(a); return { ok: true };
    },
    ask(cid, p) {
      const a = this.all(), k = seasonOf().key;
      if (!this.edit(cid)) return { ok: false, error: "not_open" };
      if (a.q.filter(x => x.client_id === cid && x.season_key === k).length >= 5) return { ok: false, error: "ask_limit" };
      const id = "q" + Date.now(); a.q.push({ ...p, id, client_id: cid, season_key: k, created_at: new Date().toISOString(), verdict: null, reply_zh: null, reply_en: null, replied_at: null });
      this.save(a); return { ok: true, id };
    },
    patch(kind, id, patch) { const a = this.all(), r = a[kind].find(x => x.id === id); if (r) Object.assign(r, patch); this.save(a); return r; }
  };

  /* ---------- 护肤人格测试：演示模式 ---------- */
  const quizDemo = {
    KEY: "onea:demo-skinquiz",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "{}"); } catch (e) { return {}; } },
    get(cid) { return this.all()[cid] || null; },
    put(cid, p) { const a = this.all(); a[cid] = { ...p, at: new Date().toISOString() }; try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) {} }
  };

  /* ---------- 礼品卡：演示模式 ---------- */
  const giftDemo = {
    KEY: "onea:demo-gifts",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); } catch (e) { return []; } },
    put(rows) { try { localStorage.setItem(this.KEY, JSON.stringify(rows)); } catch (e) {} },
    pub: g => ({ id: g.id, amount: g.amount_cents, to_name: g.to_name, to_phone: g.to_phone, message: g.message, status: g.status, created_at: g.created_at, paid_at: g.paid_at, sent_at: g.sent_at }),
    create(cid, o) {
      const ph = String(o.to_phone || "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
      if (![10000, 15000, 20000].includes(o.amount)) return { ok: false, error: "bad_amount" };
      if (!String(o.to_name || "").trim()) return { ok: false, error: "bad_name" };
      if (ph.length !== 10) return { ok: false, error: "bad_phone" };
      const all = this.all();
      if (all.filter(g => g.buyer_id === cid && g.status === "requested").length >= 3) return { ok: false, error: "too_many" };
      const g = { id: "g" + Date.now().toString(36), buyer_id: cid, amount_cents: o.amount, to_name: String(o.to_name).trim(), to_phone: ph,
        message: String(o.message || "").trim() || null, status: "requested", created_at: new Date().toISOString(), paid_at: null, sent_at: null };
      all.push(g); this.put(all); return { ok: true, order: this.pub(g) };
    },
    cancel(cid, id) {
      const all = this.all(), g = all.find(x => x.id === id && x.buyer_id === cid && x.status === "requested");
      if (!g) return { ok: false, error: "not_cancellable" };
      Object.assign(g, { status: "cancelled", cancelled_at: new Date().toISOString() }); this.put(all); return { ok: true };
    },
    save(id, patch) { const all = this.all(), g = all.find(x => x.id === id); if (!g) throw new Error("not_found"); Object.assign(g, patch); this.put(all); return g; }
  };
  const inviteDemo = {
    KEY: "onea:demo-invites",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); } catch (e) { return []; } },
    put(rows) { try { localStorage.setItem(this.KEY, JSON.stringify(rows)); } catch (e) {} },
    end() { const d = new Date(); d.setDate(d.getDate() + 30); const a = isoOf(d), b = seasonOf().end; return a > b ? a : b; },
    status(c) { const q = membership(c.data).status === "member" ? 2 : (c.data.history || []).length ? 1 : 0, a = this.all().filter(x => x.client_id === c.id && !x.voided_at && x.kind !== "open");
      return { ok: true, quota: q, left: Math.max(0, q - a.filter(x => x.season_key === seasonOf().key).length), expires_on: this.end(), items: a.map(x => ({ ...x, used: false })).reverse() }; },
    open(c, from, cover) { const st = this.status(c); if (!st.left) return { ok: false, error: "no_quota" };
      const a = this.all(); let r = a.find(x => x.client_id === c.id && x.kind === "open" && x.season_key === seasonOf().key);
      if (!r) { r = { id: "o" + Date.now(), client_id: c.id, kind: "open", season_key: seasonOf().key, guest_name: "", code: "abcdef012345", created_at: new Date().toISOString(), voided_at: null, thanked_ids: [] }; a.push(r); }
      Object.assign(r, { from_name: from, cover, expires_on: this.end() }); this.put(a); return { ok: true, code: r.code, left: st.left, expires_on: r.expires_on }; },
    create(c, guest, from, cover) { if (!this.status(c).left) return { ok: false, error: "no_quota" };
      const n = { id: "i" + Date.now(), client_id: c.id, season_key: seasonOf().key, cover, from_name: from, guest_name: guest, code: Array.from({ length: 12 }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join(""), expires_on: this.end(), created_at: new Date().toISOString(), voided_at: null, thanked_at: null, used: false };
      const a = this.all(); a.push(n); this.put(a); return { ok: true, invite: n }; }
  };
  const renewDemo = {
    KEY: "onea:demo-renewals",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); } catch (e) { return []; } },
    put(rows) { try { localStorage.setItem(this.KEY, JSON.stringify(rows)); } catch (e) {} }
  };
  const perkDemo = {
    K: { v: "onea:demo-vouchers", e: "onea:demo-shelfedits" },
    all(t) { try { return JSON.parse(localStorage.getItem(this.K[t]) || "[]"); } catch (e) { return []; } },
    put(t, rows) { try { localStorage.setItem(this.K[t], JSON.stringify(rows)); } catch (e) {} },
    list(t, cid) { return this.all(t).filter(r => r.client_id === cid).sort((a, b) => String(b.issued_on || b.visit_date).localeCompare(String(a.issued_on || a.visit_date))); },
    issue(rows) {
      const all = this.all("v"), out = [];
      rows.forEach(r => { if (!all.some(x => x.client_id === r.client_id && x.season_key === r.season_key)) { const n = { id: "v" + Math.random().toString(36).slice(2, 9), used_at: null, used_note: "", ...r }; all.push(n); out.push(n); } });
      this.put("v", all); return out;
    },
    update(t, id, patch) { const all = this.all(t), r = all.find(x => x.id === id); Object.assign(r, patch); this.put(t, all); return r; },
    del(t, id) { this.put(t, this.all(t).filter(x => x.id !== id)); },
    saveEdit(row) {
      const all = this.all("e");
      if (row.status !== "cancelled" && all.some(x => x.id !== row.id && x.client_id === row.client_id && x.season_key === row.season_key && x.status !== "cancelled")) throw new Error("这位客人这个季度已经有一条 Shelf Edit 记录了");
      if (row.id) { const r = all.find(x => x.id === row.id); Object.assign(r, row); this.put("e", all); return r; }
      const n = { id: "e" + Math.random().toString(36).slice(2, 9), ...row }; all.push(n); this.put("e", all); return n;
    }
  };
  const routineDemo = {
    KEY: "onea:demo-routine",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "{}"); } catch (e) { return {}; } },
    get(cid) { return this.all()[cid] || {}; },
    put(cid, row) { const a = this.all(); a[cid] = { ...(a[cid] || {}), ...row }; try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) {} return a[cid]; }
  };

  const torontoDay = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const noteDemo = {
    KEY: "onea:demo-notes",
    all() { try { return JSON.parse(localStorage.getItem(this.KEY) || "{}"); } catch (e) { return {}; } },
    list(cid) { return (this.all()[cid] || []).slice().sort((a, b) => a.day < b.day ? 1 : -1); },
    draw(cid, total) {
      const a = this.all(), rows = a[cid] || [], d = torontoDay(), cur = rows.find(r => r.day === d);
      if (cur) return { ok: true, already: true, n: cur.n, day: d };
      const recent = this.list(cid).slice(0, rows.length % total).map(r => r.n);
      const pool = Array.from({ length: total }, (_, i) => i + 1).filter(n => !recent.includes(n));
      const n = pool[Math.floor(Math.random() * pool.length)];
      a[cid] = rows.concat({ n, day: d }); try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) {}
      return { ok: true, already: false, n, day: d };
    }
  };

  // persist demo writes made via saveClient
  const _save = DB.saveClient;
  DB.saveClient = async c => { const r = await _save(c); if (!LIVE) demoSave(); return r; };

  window.ONEA = { CFG, LIVE, PRESETS, SHELF, METRICS, JOURNEY, SKIN16, skin16, SKIN_PATHWAY, skinPath, migrateJourney, DB, blankData, normPhone, bi, membership, balSum, seasonOf, nextSeason, seasonByKey, seasonLeft, liveEdit, openSeason };
})();
