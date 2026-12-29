/* ============================================================
   THE ONEA — 护肤搭配提醒 Routine Review（护肤柜 My Shelf）
   · 从客人粘贴的成分表里识别活性成分（完整成分名 + 中英文同义词，不做模糊搜索）
   · 你在后台手动改过的标签优先
   · 按规则给出双语提醒：优先评估 / 谨慎搭配 / 护肤建议 / 信息不足 / 暂未发现
   规则或文案要改，只改这个文件。
   ============================================================ */
(function () {
  // ---------- 活性成分类别（后台也用这份列表做标签） ----------
  const CLASSES = {
    retinoid:  { zh: "维A类",        en: "Retinoid" },
    tretinoin: { zh: "维A酸（处方）", en: "Tretinoin (Rx)" },
    rxret:     { zh: "处方维A类",     en: "Rx retinoid" },
    aha:       { zh: "果酸 AHA",      en: "AHA" },
    bha:       { zh: "水杨酸 BHA",    en: "BHA" },
    pha:       { zh: "PHA",           en: "PHA" },
    vc:        { zh: "纯VC",          en: "Vitamin C (L-AA)" },
    bpo:       { zh: "过氧化苯甲酰",   en: "Benzoyl peroxide" },
    hq:        { zh: "氢醌",          en: "Hydroquinone" },
    scrub:     { zh: "磨砂颗粒",       en: "Physical scrub" },
    spf:       { zh: "防晒",          en: "Sunscreen" },
    // 以下只做提醒，不参与搭配冲突判断
    fragrance: { zh: "香精 / 致敏香料", en: "Fragrance / fragrance allergens" },
    eoil:      { zh: "精油",          en: "Essential oils" },
    preserv:   { zh: "常见致敏防腐剂", en: "Allergy-prone preservatives" },
    comedo:    { zh: "可能致痘成分",   en: "Potentially pore-clogging" }
  };

  // ---------- 成分词库：只认完整成分名 ----------
  // weak: 常被用来调 pH 的酸，只有排在成分表前 10 位，或产品类别是「酸类」时才算
  const DICT = [
    ["retinoid", ["retinol", "retinal", "retinaldehyde", "retinyl palmitate", "retinyl acetate", "retinyl propionate", "retinyl retinoate", "hydroxypinacolone retinoate", "granactive retinoid",
                  "视黄醇", "视黄醛", "视黄醇棕榈酸酯", "视黄醇乙酸酯", "视黄醇丙酸酯", "视黄醇视黄酸酯", "羟基频哪酮视黄酸酯"]],
    ["tretinoin", ["tretinoin", "retinoic acid", "all-trans retinoic acid", "维a酸", "维甲酸", "全反式维a酸"]],
    ["rxret",     ["adapalene", "tazarotene", "trifarotene", "阿达帕林", "他扎罗汀", "曲法罗汀"]],
    ["aha",       ["glycolic acid", "mandelic acid", "甘醇酸", "乙醇酸", "羟基乙酸", "杏仁酸", "扁桃酸"]],
    ["aha_weak",  ["lactic acid", "malic acid", "tartaric acid", "乳酸", "苹果酸", "酒石酸"]],
    ["bha",       ["salicylic acid", "capryloyl salicylic acid", "lha", "水杨酸", "辛酰水杨酸"]],
    ["pha",       ["gluconolactone", "lactobionic acid", "葡糖酸内酯", "葡萄糖酸内酯", "乳糖酸"]],
    ["vc",        ["ascorbic acid", "l-ascorbic acid", "抗坏血酸", "l-抗坏血酸"]],
    ["bpo",       ["benzoyl peroxide", "过氧化苯甲酰"]],
    ["hq",        ["hydroquinone", "氢醌", "对苯二酚"]],
    ["scrub",     ["juglans regia shell powder", "prunus armeniaca seed powder", "prunus amygdalus dulcis shell powder", "pumice", "核桃壳粉", "杏仁壳粉", "杏核粉", "浮石粉"]],
    // 香精和欧盟要求标注的常见致敏香料
    ["fragrance", ["fragrance", "parfum", "aroma", "香精", "香料", "limonene", "linalool", "citronellol", "geraniol", "eugenol", "isoeugenol", "citral", "coumarin", "cinnamal", "cinnamyl alcohol",
                   "hydroxycitronellal", "benzyl benzoate", "benzyl salicylate", "benzyl cinnamate", "farnesol", "amyl cinnamal", "hexyl cinnamal", "alpha-isomethyl ionone", "butylphenyl methylpropional", "anise alcohol", "evernia prunastri extract",
                   "柠檬烯", "芳樟醇", "香茅醇", "香叶醇", "丁香酚", "异丁香酚", "柠檬醛", "香豆素", "肉桂醛", "肉桂醇", "羟基香茅醛", "苯甲酸苄酯", "水杨酸苄酯", "肉桂酸苄酯", "金合欢醇", "己基肉桂醛", "α-异甲基紫罗兰酮", "戊基肉桂醛"]],
    ["eoil",      ["lavandula angustifolia oil", "lavandula angustifolia flower oil", "citrus aurantium dulcis peel oil", "citrus limon peel oil", "citrus aurantium bergamia fruit oil", "mentha piperita oil", "eucalyptus globulus leaf oil",
                   "rosmarinus officinalis leaf oil", "melaleuca alternifolia leaf oil", "cananga odorata flower oil", "pelargonium graveolens oil", "pelargonium graveolens flower oil", "citrus aurantium amara flower oil", "rosa damascena flower oil",
                   "薰衣草油", "狭叶薰衣草油", "狭叶薰衣草花油", "甜橙果皮油", "柠檬果皮油", "香柠檬果油", "椒样薄荷油", "蓝桉叶油", "迷迭香叶油", "互生叶白千层叶油", "依兰花油", "香叶天竺葵油", "苦橙花油", "大马士革玫瑰花油"]],
    ["preserv",   ["methylisothiazolinone", "methylchloroisothiazolinone", "dmdm hydantoin", "imidazolidinyl urea", "diazolidinyl urea", "quaternium-15", "sodium hydroxymethylglycinate", "bronopol", "2-bromo-2-nitropropane-1", "formaldehyde",
                   "甲基异噻唑啉酮", "甲基氯异噻唑啉酮", "dmdm乙内酰脲", "咪唑烷基脲", "双(羟甲基)咪唑烷基脲", "双咪唑烷基脲", "季铵盐-15", "羟甲基甘氨酸钠", "2-溴-2-硝基丙烷-1", "甲醛"]],
    // 致痘性评分来自早年的动物实验，和浓度、配方关系很大，只作参考
    ["comedo",    ["isopropyl myristate", "isopropyl palmitate", "isopropyl isostearate", "myristyl myristate", "acetylated lanolin", "acetylated lanolin alcohol", "laureth-4", "cocos nucifera oil", "theobroma cacao seed butter",
                   "triticum vulgare germ oil", "decyl oleate", "isocetyl stearate", "oleth-3", "sodium lauryl sulfate",
                   "肉豆蔻酸异丙酯", "棕榈酸异丙酯", "异硬脂酸异丙酯", "肉豆蔻醇肉豆蔻酸酯", "乙酰化羊毛脂", "乙酰化羊毛脂醇", "月桂醇聚醚-4", "椰子油", "可可籽脂", "小麦胚芽油", "油酸癸酯", "异鲸蜡醇硬脂酸酯", "油醇聚醚-3", "月桂醇硫酸酯钠"]]
    // 防晒不从成分判断：氧化锌、二氧化钛也常出现在粉底、带色乳霜里。只看类别、名称里的 SPF，或你在后台确认
  ];
  const norm = s => String(s || "").toLowerCase().replace(/[０-９ａ-ｚ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[\s\-‐–—_*.·'’"]/g, "").replace(/\d+(\.\d+)?%/g, "");
  const MIN_INGR = 5;   // 成分表少于 5 个成分，当作没贴完整，归为「待复核」
  const LOOKUP = new Map();
  DICT.forEach(([k, arr]) => arr.forEach(w => LOOKUP.set(norm(w), k)));

  // ---------- 致癌分类相关成分（只收有权威分类依据的；不收“对羟基苯甲酸酯致癌”这类没有依据的说法） ----------
  // IARC 分类说明的是“危害”（能不能致癌），不是“风险”（在护肤用量下会不会致癌），文案里必须写清楚
  const FA_NOTE = { zh: "会缓慢释放少量甲醛（甲醛：IARC 1 类，主要证据来自吸入）", en: "slowly releases small amounts of formaldehyde (formaldehyde: IARC Group 1, evidence mainly from inhalation)" };
  const CARC = [
    [["talc", "滑石粉"], { zh: "滑石粉：IARC 2A 类“很可能致癌”（2024）。证据主要来自吸入和会阴部使用爽身粉，另有滑石被石棉污染的问题", en: "Talc: IARC Group 2A, “probably carcinogenic” (2024). Evidence mainly from inhalation and perineal use of body powder, plus the risk of asbestos contamination" }],
    [["formaldehyde", "甲醛"], { zh: "甲醛：IARC 1 类，主要证据来自吸入；加拿大卫生部限制化妆品中的用量", en: "Formaldehyde: IARC Group 1, evidence mainly from inhalation; restricted in cosmetics by Health Canada" }],
    [["dmdm hydantoin", "dmdm乙内酰脲"], { zh: "DMDM 乙内酰脲：" + FA_NOTE.zh, en: "DMDM hydantoin: " + FA_NOTE.en }],
    [["imidazolidinyl urea", "咪唑烷基脲"], { zh: "咪唑烷基脲：" + FA_NOTE.zh, en: "Imidazolidinyl urea: " + FA_NOTE.en }],
    [["diazolidinyl urea", "双(羟甲基)咪唑烷基脲", "双咪唑烷基脲"], { zh: "双咪唑烷基脲：" + FA_NOTE.zh, en: "Diazolidinyl urea: " + FA_NOTE.en }],
    [["quaternium-15", "季铵盐-15"], { zh: "季铵盐-15：" + FA_NOTE.zh, en: "Quaternium-15: " + FA_NOTE.en }],
    [["sodium hydroxymethylglycinate", "羟甲基甘氨酸钠"], { zh: "羟甲基甘氨酸钠：" + FA_NOTE.zh, en: "Sodium hydroxymethylglycinate: " + FA_NOTE.en }],
    [["bronopol", "2-bromo-2-nitropropane-1", "2-溴-2-硝基丙烷-1"], { zh: "溴硝丙二醇：" + FA_NOTE.zh, en: "Bronopol: " + FA_NOTE.en }],
    [["cocamide dea", "cocamide diethanolamine", "椰油酰胺dea", "椰油酰胺二乙醇胺"], { zh: "椰油酰胺 DEA：IARC 2B 类“可能致癌”，依据是动物皮肤涂抹实验", en: "Cocamide DEA: IARC Group 2B, “possibly carcinogenic”, based on animal skin-application studies" }],
    [["diethanolamine", "二乙醇胺"], { zh: "二乙醇胺：IARC 2B 类“可能致癌”，依据是动物实验", en: "Diethanolamine: IARC Group 2B, “possibly carcinogenic”, based on animal studies" }],
    // 注意：成分表里单写的 “BHA” 常常是指水杨酸，所以只认全称
    [["butylated hydroxyanisole", "丁羟茴醚"], { zh: "丁羟茴醚（BHA 抗氧化剂）：IARC 2B 类，依据是大鼠长期高剂量饮食；IARC 后来认为这个致癌机制与人类无关，但分类没有撤销", en: "Butylated hydroxyanisole: IARC Group 2B, based on long-term high-dose feeding in rats; IARC later judged the mechanism not relevant to humans, but the classification stands" }]
  ];
  const CARC_LOOKUP = new Map();
  CARC.forEach(([arr, note]) => arr.forEach(w => CARC_LOOKUP.set(norm(w), note)));
  function carcHits(text) {
    const out = [];
    tokens(text).forEach(({ t }) => { const n = CARC_LOOKUP.get(t); if (n && !out.includes(n)) out.push(n); });
    return out;
  }

  // 把粘贴的成分表切成一个个成分；括号里的别名也单独算一个
  function tokens(text) {
    const out = [];
    String(text || "").split(/[,，、;；\n\r|•]+/).forEach((raw, i) => {
      const base = raw.replace(/[(（\[【][^)）\]】]*[)）\]】]/g, " ");
      out.push({ t: norm(base), i });
      (raw.match(/[(（\[【]([^)）\]】]*)[)）\]】]/g) || []).forEach(p => out.push({ t: norm(p.slice(1, -1)), i }));
    });
    return out.filter(x => x.t);
  }

  // 只看成分表：返回识别到的类别
  function detect(text, category) {
    const set = new Set();
    tokens(text).forEach(({ t, i }) => {
      const k = LOOKUP.get(t); if (!k) return;
      if (k === "aha_weak") { if (i < 10 || category === "exfoliant") set.add("aha"); return; }
      set.add(k);
    });
    return [...set];
  }

  // ---------- 每件产品最后用哪些类别 ----------
  // 顺序：你在后台改过的 > 成分表识别 > 产品类别 / 名称里的提示
  function profile(it) {
    const cat = it.category || "", name = `${it.brand || ""} ${it.name || ""}`;
    let cls, src;
    if (Array.isArray(it.actives_admin)) { cls = it.actives_admin.slice(); src = "admin"; }
    else if ((it.ingr_text || "").trim() && tokens(it.ingr_text).length >= MIN_INGR) { cls = detect(it.ingr_text, cat); src = "ingr"; }
    else { cls = (it.ingr_text || "").trim() ? detect(it.ingr_text, cat) : []; src = cls.length ? "hint" : "none"; }   // 成分表太短：识别到的也只算推测
    if (src !== "admin") {
      if (cat === "retinoid" && !cls.some(c => ["retinoid", "tretinoin", "rxret"].includes(c))) { cls.push("retinoid"); if (src === "none") src = "hint"; }
      if (cat === "exfoliant" && !cls.some(c => ["aha", "bha", "pha", "scrub"].includes(c))) { cls.push("aha"); if (src === "none") src = "hint"; }
      if (cat === "sunscreen" || /spf|防晒|sunscreen|sun\s?screen|sunblock/i.test(name)) { if (!cls.includes("spf")) cls.push("spf"); if (src === "none") src = "hint"; }
      if (/scrub|磨砂/i.test(name) && !cls.includes("scrub")) { cls.push("scrub"); if (src === "none") src = "hint"; }
    }
    if (cls.includes("tretinoin") || cls.includes("rxret")) cls.push("retinoid");
    const set = new Set(cls);
    const u = it.usage || "";
    const slots = u === "am" ? ["am"] : u === "pm" ? ["pm"] : u === "both" ? ["am", "pm"] : u === "weekly" || u === "sometimes" ? ["pm"] : ["am", "pm"];
    return {
      id: it.id, name: (it.name || "").trim() || "—", cls: set, src, slots,
      inUse: u !== "not_using" && !it.stopped_at,
      rinse: cat === "cleanser" || cat === "remover",   // 洁面、卸妆：停留时间短，不参与叠加刺激判断
      rx: it.rx === "yes", discomfort: !!it.discomfort,
      carc: carcHits(it.ingr_text)
    };
  }
  const labels = (arr, lang) => arr.filter(k => CLASSES[k] && !(k === "retinoid" && (arr.includes("tretinoin") || arr.includes("rxret"))))
    .map(k => lang === "en" ? CLASSES[k].en : CLASSES[k].zh);

  // ---------- 规则 ----------
  const has = (p, ...ks) => ks.some(k => p.cls.has(k));
  const share = (a, b) => a.slots.some(s => b.slots.includes(s));
  const T = (zh, en) => ({ zh, en });

  function review(items) {
    const all = (items || []).filter(it => it.category !== "tool").map(profile);   // 美容仪 / 工具不参与成分检测
    const using = all.filter(p => p.inUse);
    const checkable = using.filter(p => !p.rx);           // 处方产品不参与搭配检测
    const leaveOn = checkable.filter(p => !p.rinse);
    const out = [];
    const add = (level, code, title, body, ps) => out.push({ level, code, title, body, items: [...new Set(ps.map(p => p.name))] });

    // 两类成分出现在不同产品、可能同一时段使用
    const pair = (A, B) => {
      const hit = [];
      leaveOn.forEach(a => { if (!A(a)) return;
        leaveOn.forEach(b => { if (a !== b && B(b) && share(a, b)) hit.push(a, b); }); });
      return hit;
    };
    const isRet = p => has(p, "retinoid"), isAcid = p => has(p, "aha", "bha"), isVC = p => has(p, "vc"), isBPO = p => has(p, "bpo");

    // 12 · 用后不适 → 优先评估
    const soreRx = using.filter(p => p.discomfort && p.rx);
    if (soreRx.length) add("priority", "discomfort_rx", T("处方产品用后不适", "Discomfort with a prescription product"),
      T("这些是医生开的处方产品。用后不适请直接联系开药的医生或药师，App 不会建议更改处方的用法。",
        "These were prescribed by a doctor. Please contact the doctor or pharmacist who prescribed them about any discomfort — this app won't suggest changes to how a prescription is used."), soreRx);
    const sore = using.filter(p => p.discomfort && !p.rx);
    const soreAll = sore.filter(p => has(p, "fragrance", "eoil", "preserv"));
    if (sore.length) add("priority", "discomfort", T("用后有不适，建议先评估", "Discomfort after use"),
      T("你标记了这些产品用后有刺痛、发红或脱皮等不适。建议先暂停使用，并联系护理师评估。如果出现明显红肿、灼痛或起疹，请咨询医生。" + (soreAll.length ? `其中 ${soreAll.map(p => p.name).join("、")} 含香精、精油或常见致敏防腐剂，可能和不适有关。` : ""),
        "You noted stinging, redness or peeling after using these. We suggest pausing them and checking in with your esthetician. If you have marked swelling, burning or a rash, please see a doctor." + (soreAll.length ? ` ${soreAll.map(p => p.name).join(", ")} contain${soreAll.length > 1 ? "" : "s"} fragrance, essential oils or allergy-prone preservatives, which may be related.` : "")), sore);

    // 01 · 维A类 + 果酸/水杨酸
    let h = pair(isRet, isAcid);
    if (h.length) add("care", "ret_acid", T("维A类与去角质酸叠加", "Retinoid + exfoliating acids"),
      T("这些产品可能在同一时段使用。叠加可能增加干燥、刺痛或脱皮的风险。可以考虑错开不同的晚上使用，具体频率请和护理师确认。",
        "These may be used at the same time of day. Layering them can raise the chance of dryness, stinging or peeling. Alternating nights is one option — check the frequency with your esthetician."), h);

    // 02 · 维A酸（不含阿达帕林）+ 过氧化苯甲酰
    h = pair(p => has(p, "tretinoin"), isBPO);
    if (h.length) add("care", "tret_bpo", T("维A酸与过氧化苯甲酰", "Tretinoin + benzoyl peroxide"),
      T("两者能不能一起用取决于配方：部分维A酸配方会被过氧化苯甲酰影响稳定性，也有专门把两者做在一起的处方产品。如果是医生开的，请按医嘱；不确定时请咨询医生或药师。",
        "Whether these can be used together depends on the formula: benzoyl peroxide can make some tretinoin formulas less stable, while some prescription products combine the two on purpose. If prescribed, follow your doctor's directions; if unsure, ask your doctor or pharmacist."), h);

    // 08 · 过氧化苯甲酰 + 果酸/水杨酸
    h = pair(isBPO, isAcid);
    if (h.length) add("care", "bpo_acid", T("过氧化苯甲酰与酸类叠加", "Benzoyl peroxide + acids"),
      T("两者都可能带来干燥和刺激，在同一时段叠加时更明显。", "Both can be drying and irritating, more so when layered at the same time of day."), h);

    // 04 · 纯VC + 过氧化苯甲酰
    h = pair(isVC, isBPO);
    if (h.length) add("care", "vc_bpo", T("纯VC与过氧化苯甲酰", "Vitamin C + benzoyl peroxide"),
      T("过氧化苯甲酰有氧化性，可能影响纯VC的效果。建议分开早晚使用。", "Benzoyl peroxide is oxidising and may reduce how well vitamin C works. Using them at different times of day is a simple fix."), h);

    // 05 / 10 · 两件以上去角质产品（含磨砂）
    const exf = leaveOn.filter(p => has(p, "aha", "bha", "pha", "scrub"));
    if (exf.length >= 2) add("care", "exf_overlap", T("去角质功效重叠", "Exfoliation overlap"),
      T(`你的护肤柜里有 ${exf.length} 件有去角质作用的产品。是否都需要保留，要结合肤况和使用频率来判断。`,
        `Your shelf has ${exf.length} products that exfoliate. Whether you need all of them depends on your skin and how often you use each.`), exf);

    // 06 · 两件以上维A类
    const rets = leaveOn.filter(isRet);
    if (rets.length >= 2) add("care", "ret_multi", T("多件维A类产品", "More than one retinoid"),
      T("同时使用多件维A类产品，可能造成重复使用和累积刺激，通常选一件就够了。", "Using several retinoids can double up and build irritation — one is usually enough."), rets);

    // 03 · 纯VC + 果酸/水杨酸（较低等级）
    h = pair(isVC, isAcid);
    if (h.length) add("tip", "vc_acid", T("纯VC与酸类同时段使用", "Vitamin C + acids at the same time"),
      T("两者多为偏酸性配方，叠加时敏感的皮肤可能更容易刺痛。耐受良好可以继续；感到不适时可以错开。",
        "Both tend to be low-pH formulas, so layering can sting on sensitive skin. If your skin is comfortable, carry on; if not, use them at different times."), h);

    // 09 · 维A类 + 纯VC
    h = pair(isRet, isVC);
    if (h.length) add("tip", "ret_vc", T("维A类与纯VC", "Retinoid + vitamin C"),
      T("常见的做法是早上用VC、晚上用维A类，皮肤通常更容易耐受。", "A common approach is vitamin C in the morning and the retinoid at night — usually easier on the skin."), h);

    // 07 · 用维A或酸类，但护肤柜里没有防晒（不分早晚）
    const photo = using.filter(p => has(p, "retinoid", "aha", "bha"));
    if (photo.length && !all.some(p => p.inUse && has(p, "spf"))) add("tip", "spf", T("日间防晒", "Daily sun protection"),
      T("你在用维A类或酸类产品，它们可能让皮肤对阳光更敏感，停用后的几天里也是。护肤柜里还没有防晒产品，建议每天使用广谱 SPF 30 或以上的防晒。",
        "Retinoids and acids can make skin more sensitive to the sun, even for a few days after you stop. There's no sunscreen on your shelf yet — a broad-spectrum SPF 30 or higher every day is recommended."), photo);

    // 13 · 孕期提示（不问客人，识别到就固定显示）
    const preg = using.filter(p => has(p, "retinoid", "hq"));
    if (preg.length) add("tip", "pregnancy", T("孕期、备孕或哺乳", "Pregnancy, trying to conceive or breastfeeding"),
      T("这些产品含维A类或氢醌。如果你正在怀孕、备孕或哺乳，请先咨询医生再使用。", "These contain a retinoid or hydroquinone. If you're pregnant, trying to conceive or breastfeeding, please check with your doctor before using them."), preg);

    // 可能致敏：香精 / 致敏香料 / 精油 / 常见致敏防腐剂（已在「用后不适」里提到的不重复）
    const alg = using.filter(p => has(p, "fragrance", "eoil", "preserv") && !soreAll.includes(p));
    if (alg.length) add("tip", "allergen", T("可能致敏的成分", "Possible allergens"),
      T("这些产品含香精、致敏香料、精油或常见致敏防腐剂。大多数人可以正常使用；如果你是敏感肌、曾经过敏，或用后发痒、起红疹，请告诉护理师。",
        "These contain fragrance, fragrance allergens, essential oils or allergy-prone preservatives. Most people use them without problems — if your skin is sensitive, you've had reactions before, or you notice itching or a rash, let your esthetician know."), alg);

    // 可能致痘（只看免洗产品）
    const com = leaveOn.filter(p => has(p, "comedo"));
    if (com.length) add("tip", "comedo", T("可能致痘的成分", "Potentially pore-clogging ingredients"),
      T("这些免洗产品含有被认为可能致痘的成分。是否会长闭口、粉刺，和浓度、配方以及个人肤质关系很大，只作参考；容易长痘的话可以和护理师确认。",
        "These leave-on products contain ingredients considered potentially pore-clogging. Whether they cause clogged pores depends a lot on the amount, the formula and your skin, so treat this as a guide — if you break out easily, check with your esthetician."), com);

    // 致癌分类相关（IARC 分类；说明“危害”不等于“风险”）
    const car = using.filter(p => p.carc.length);
    if (car.length) out.push({ level: "tip", code: "carc", title: T("致癌分类相关成分", "Ingredients with a cancer classification"),
      body: T("这些产品含有被国际癌症研究机构（IARC）列入致癌分类的成分。IARC 分类说明的是物质本身有没有致癌的可能，不代表在护肤品的正常用量下会致癌。下面写明了每个成分的分类和证据来源；如果想换成不含这些成分的产品，可以和护理师讨论。",
        "These contain ingredients the International Agency for Research on Cancer (IARC) has classified for cancer. An IARC classification describes whether a substance can cause cancer at all, not whether it does at the amounts used in skincare. Each ingredient's classification and the basis for it are listed below; if you'd prefer products without them, talk to your esthetician."),
      items: car.map(p => p.name), details: car.map(p => ({ name: p.name, notes: p.carc })) });

    // 处方产品
    const rx = using.filter(p => p.rx);
    if (rx.length) add("tip", "rx", T("处方产品", "Prescription products"),
      T("标记为医生处方的产品不参与搭配检测，请按医嘱使用。护理师会在 Shelf Edit 时一起确认。", "Products marked as prescribed aren't included in these checks — please follow your doctor's directions. Your esthetician will go over them at your Shelf Edit."), rx);

    // 信息不足
    const unknown = using.filter(p => p.src === "none");   // 包括成分表太短的
    if (unknown.length) add("info", "unknown", T("信息不足", "Not enough information"),
      T("这些产品还没有完整的成分信息，暂时无法检测，等待护理师复核。可以打开产品粘贴完整成分表，或者等护理师看过照片后补上。", "These don't have a full ingredient list yet, so they can't be checked and are waiting for your esthetician to review. You can paste the complete list into the product, or your esthetician will add it after reviewing your photos."), unknown);

    const rank = { priority: 0, care: 1, tip: 2, info: 3 };
    out.sort((a, b) => rank[a.level] - rank[b.level]);
    const flags = out.filter(f => f.level !== "info").length;
    const status = !using.length ? "empty" : !flags && unknown.length === using.length ? "insufficient" : flags ? "flags" : "clear";
    const src = k => using.filter(p => p.src === k).length;
    return { findings: out, status, count: { priority: out.filter(f => f.level === "priority").length, care: out.filter(f => f.level === "care").length, tip: out.filter(f => f.level === "tip").length },
      checked: using.length - unknown.length, total: using.length,
      sources: { admin: src("admin"), ingr: src("ingr"), hint: src("hint"), pending: unknown.length } };
  }

  // ---------- 每条提醒的依据（后台显示，方便你复核和回答客人） ----------
  const REFS = {
    discomfort: "接触性皮炎 / 刺激反应的一般处理原则：停用可疑产品并评估。",
    discomfort_rx: "处方药的用法调整属于开药医生 / 药师的职责范围。",
    ret_acid: "Zaenglein AL, et al. Guidelines of care for the management of acne vulgaris. J Am Acad Dermatol 2016;74:945–73（维A类常见刺激、干燥、脱皮）。",
    tret_bpo: "Martin B, et al. Chemical stability of adapalene and tretinoin when combined with benzoyl peroxide. Br J Dermatol 1998;139(Suppl 52):8–11（维A酸会被 BPO 降解，阿达帕林稳定）。",
    bpo_acid: "Zaenglein 2016（BPO 常见刺激、干燥）；AHA/BHA 的去角质与刺激性。",
    vc_bpo: "Pinnell SR. Cutaneous photodamage, oxidative stress, and topical antioxidant protection. J Am Acad Dermatol 2003;48:1–19（L-抗坏血酸易氧化）；BPO 为氧化剂。",
    exf_overlap: "多种去角质产品叠加会增加屏障受损与刺激的可能；以 AHA/BHA 的刺激性资料为依据。",
    ret_multi: "Zaenglein 2016（维A类的刺激呈剂量相关，重复使用增加累积刺激）。",
    vc_acid: "Pinnell SR, et al. Topical L-ascorbic acid: percutaneous absorption studies. Dermatol Surg 2001;27:137–42（L-AA 需 pH < 3.5）。",
    ret_vc: "同上：L-AA 低 pH 配方与维A类叠加可能增加刺激；属于常见临床做法，不是禁忌。",
    spf: "U.S. FDA: Alpha Hydroxy Acids（AHA 增加日晒敏感，停用后约一周内仍需注意）；维A类处方药说明书的光敏提示。",
    pregnancy: "American Academy of Dermatology：孕期护肤建议避免维A类与氢醌；具体请咨询医生。",
    allergen: "EU Regulation 2023/1545（需单独标注的致敏香料清单）；甲基异噻唑啉酮为 ACDS 2013 年度过敏原；释放甲醛的防腐剂为常见接触致敏原。",
    comedo: "Fulton JE. Comedogenicity and irritancy of commonly used ingredients in skin care products. J Soc Cosmet Chem 1989;40:321–33；局限性见 Draelos ZD, DiNardo JC. J Am Acad Dermatol 2006;54:507–12。",
    carc: "IARC Monographs：Vol 136 滑石（2A，2024）；Vol 100F 甲醛（1 类）；Vol 101 椰油酰胺 DEA、二乙醇胺（2B）；Vol 40 丁羟茴醚（2B）。加拿大卫生部 Cosmetic Ingredient Hotlist（甲醛限用）。",
    rx: "处方药的用法属于医生 / 药师的职责范围。",
    unknown: "没有完整成分表就无法判断。"
  };
  // 每件产品的判断来源
  const SOURCES = {
    admin:   { zh: "护理师已确认", en: "Confirmed by your esthetician" },
    ingr:    { zh: "系统识别",     en: "Detected from ingredients" },
    hint:    { zh: "按类别推测",   en: "Estimated from product type" },
    pending: { zh: "待复核",       en: "Awaiting review" }
  };
  const LEVELS = {
    priority: { zh: "优先评估", en: "Priority Review" },
    care:     { zh: "谨慎搭配", en: "Use with Care" },
    tip:      { zh: "护肤建议", en: "Routine Tip" },
    info:     { zh: "信息不足", en: "Insufficient Information" }
  };
  const TEXT = {
    title:   { zh: "护肤搭配提醒", en: "Routine Review" },
    tagline: { zh: "护理在工作室，日常在家里，我们陪你一起照顾皮肤。", en: "Treatments at the studio, daily care at home — we're with you every step of the way." },
    clear:   { zh: "暂未发现风险提示。根据目前录入的信息，没有触发已有的检测规则，但这不代表绝对安全。", en: "No flags detected. Based on what's been entered, none of our checks were triggered — this doesn't guarantee there are no issues." },
    insufficient: { zh: "信息不足，暂时无法检测。请在产品里粘贴成分表，或等护理师看过照片后补上。", en: "Not enough information to check yet. Paste the ingredient lists into your products, or your esthetician will add them after reviewing your photos." },
    disclaimer: { zh: "大部分提醒不代表产品不适合你，也不需要立刻停用（标为「优先评估」的除外）。The ONEA 会结合你的实际肤况给出个人建议。", en: "Most flags don't mean a product is wrong for you or that you need to stop it right away (except those marked Priority Review). The ONEA will give you personal advice based on your actual skin." },
    consult: { zh: "具体怎么用，请咨询你的护理师", en: "Ask your esthetician how to use them" }
  };

  window.ONEA_COMPAT = { CLASSES, detect, profile, labels, review, LEVELS, SOURCES, TEXT, REFS };
})();
