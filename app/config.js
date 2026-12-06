/* ============================================================
   THE ONEA — 连接设置 / Connection settings
   ------------------------------------------------------------
   留空 = 演示模式（数据只存在当前浏览器，用来试用）
   填好 Supabase 的两项 = 正式模式（所有客人数据存在你的数据库）

   在 Supabase → Project Settings → API 里找到：
     Project URL        → supabaseUrl
     anon public key    → supabaseAnonKey
   （anon key 本来就是公开用的，可以放在网页里；
     千万不要放 service_role key。）
   ============================================================ */
window.ONEA_CONFIG = {
  supabaseUrl: "https://vfjmzfvlbvidnmqtvyhy.supabase.co",
  supabaseAnonKey: "sb_publishable_t3RNuxnxKeTHBKgzbGnluQ_eL7bu5em",

  // 客人端「预约」按钮、预填表等链接
  bookingUrl: "https://theonea.ca/book/",
  intakeUrl: "https://theonea.ca/intake.html",
  visitGuideUrl: "https://theonea.ca/guide/",
  consentUrl: "https://theonea.ca/consent/",

  // 后台「译」按钮：中文 → 英文（DeepL，通过 Supabase 函数 translate）
  // 固定译名：这些词不交给机器翻，直接换成右边的英文。可以自己加。
  translateGlossary: {
    "新客皮肤初见": "First Visit Skin Ritual",
    "蓝色静室": "The Blue Room",
    "水感习作": "The Water Study",
    "轮廓作品": "The Sculpture",
    "上镜时刻": "The Final Frame",
    "微针焕肤": "Microneedling",
    "色修静养": "The Phyto Reset",
    "慢释时光": "The Slow Release",
    "超光子": "Super IPL",
    "护肤柜": "My Shelf",
    "刷酸": "chemical peel",
    "LED光疗": "LED light therapy",
    "LED 光疗": "LED light therapy",
    "闭口": "closed comedones"
  },   // IPL / DPL 知情同意书（后台生成专属链接）
  websiteUrl: "https://theonea.ca",

  // 预约定金：客人用 Interac e-Transfer 发到这个邮箱
  emtEmail: "wyran0319@gmail.com",
  wechatId: "_yyy1r",
  contactEmail: "hello@theonea.ca",   // 没有微信的客人用邮件联系     // 客人联系开通 Shelf Edit 等
  depositAmount: 30,
  // Square 收款链接（留空 = 不显示刷卡按钮）。在 Square 后台 → 在线 → 付款链接里创建，复制链接粘贴到这里
  // 预约定金 $30：显示在预约成功页，和 e-Transfer 并列
  depositPayUrl: "",
  // （已停用）Shelf Edit 现在由你在后台开通，客人不在 app 里付款
  shelfEditPayUrl: { member: "", regular: "" },

  // 预约系统里 Shelf Edit 项目的 id（价目表页读取它的价格）
  shelfEditService: "shelf_edit",

  // 发给客人的登录链接
  appUrl: "https://theonea.ca/app/",

  // ---------- 会员 Membership ----------
  // 来满几次自动成为会员（按「护理记录」里不同的日期计算）
  memberVisits: 3,
  // 最近一次到店后多少天内保持会员身份；过期只是暂停，下次到店自动恢复
  memberActiveDays: 365,
  // 会员福利（客人端显示，中英双语）
  memberPerks: [
    { zh: "每季度一次免费专业皮肤分析（搭配护理时做）", en: "A free professional skin analysis each season, with any treatment" },
    { zh: "成为会员后第一次 Shelf Edit 免费，之后每季会员价 $29", en: "Your first Shelf Edit as a member is free; after that, $29 each season" },
    { zh: "生日月 $20 护理额度（当月有效）", en: "A $20 treatment credit in your birthday month" },
    { zh: "可提前 6 周预约（非会员 4 周）", en: "Book up to 6 weeks ahead (4 weeks for non-members)" }
  ],

  // ---------- 护理后注意事项 Aftercare + 下次护理提醒 ----------
  // 后台「护理记录」每条选一个模板，客人 App 首页自动显示。文字可以直接在这里改。
  //   days：护理后首页显示几天（之后在「档案 → 护理记录」里仍可查看）
  //   next：建议几天后再来 [最早, 最晚]；不需要提醒就删掉这一行
  //   nextText：（可选）替换默认的「建议 X–X 之间再来」那句话
  aftercare: {
    facial: { zh: "面部护理", en: "Facial", days: 3, next: [28, 42], tips: [
      { zh: "当天尽量不化妆，让皮肤休息。", en: "Skip makeup for the rest of the day if you can." },
      { zh: "48 小时内不去角质、不刷酸、不用 A 醇。", en: "No scrubs, acids or retinoids for 48 hours." },
      { zh: "当天避免桑拿、热瑜伽和剧烈运动。", en: "Avoid saunas, hot yoga and hard workouts today." },
      { zh: "做过清洁的话，1–3 天内冒一两颗小痘是正常的，请不要挤。", en: "After extractions, a small breakout in 1–3 days is normal — please don't pick." },
      { zh: "白天记得防晒 SPF 30+。", en: "Wear SPF 30+ during the day." }
    ] },
    microneedling: { zh: "微针焕肤", en: "Microneedling", days: 7, next: [28, 42], tips: [
      { zh: "24 小时内不化妆，脸上只用温和的修护产品。", en: "No makeup for 24 hours; use only gentle repair products." },
      { zh: "泛红、发热像轻微晒伤，一般 1–3 天消退；之后几天干、紧、轻微脱皮是正常的。", en: "Redness and warmth like a mild sunburn usually fade in 1–3 days; dryness, tightness and light flaking after that are normal." },
      { zh: "5–7 天内停用 A 醇、酸类、高浓度 VC 和磨砂。", en: "Pause retinoids, acids, strong vitamin C and scrubs for 5–7 days." },
      { zh: "72 小时内避免大量出汗、桑拿和游泳。", en: "No heavy sweating, saunas or swimming for 72 hours." },
      { zh: "不要抠、不要撕皮；每天防晒，2 周内尽量避免直晒。", en: "Don't pick or peel; wear sunscreen daily and avoid direct sun for 2 weeks." },
      { zh: "如果出现水疱、渗液、越来越红肿或发热疼痛，请马上联系我。", en: "If you notice blisters, oozing, increasing swelling, or heat and pain, contact me right away." }
    ] },
    peel: { zh: "刷酸", en: "Chemical peel", days: 7, next: [14, 28], tips: [
      { zh: "刺痛、紧绷、轻微泛红是正常的，一般一天内消退。", en: "Tingling, tightness and mild redness are normal and usually settle within a day." },
      { zh: "3–7 天内可能会脱皮，让它自然脱落，不要撕。", en: "Flaking may come in 3–7 days — let it shed on its own." },
      { zh: "5–7 天内停用 A 醇、酸类和磨砂。", en: "Pause retinoids, acids and scrubs for 5–7 days." },
      { zh: "48 小时内避免桑拿、很烫的热水澡和剧烈运动。", en: "Avoid saunas, very hot showers and hard workouts for 48 hours." },
      { zh: "每天防晒 SPF 30+，尽量避开直晒。", en: "SPF 30+ every day, and stay out of direct sun." }
    ] },
    ipl: { zh: "超光子", en: "Super IPL", days: 14, next: [21, 28], tips: [
      { zh: "当天到第二天皮肤发热、轻微泛红是正常的，可以冷敷。", en: "Warmth and mild redness for a day or so are normal — a cool compress helps." },
      { zh: "斑点会先变深，大约 7–14 天像咖啡渣一样自然脱落，请不要抠。", en: "Spots darken first, then flake off like coffee grounds in about 7–14 days — please don't pick." },
      { zh: "3–5 天内停用 A 醇、酸类和磨砂去角质。", en: "Pause retinoids, acids and scrubs for 3–5 days." },
      { zh: "48 小时内避免热水澡、桑拿、热瑜伽和剧烈运动。", en: "Avoid hot showers, saunas, hot yoga and hard workouts for 48 hours." },
      { zh: "至少 2 周严格防晒 SPF 30+，出门戴帽子。", en: "Strict sun protection for at least 2 weeks — SPF 30+ and a hat outdoors." },
      { zh: "如果出现水疱、结痂或明显肿痛，请马上联系我。", en: "If you get blisters, crusting, or significant swelling or pain, contact me right away." }
    ] },
    ipl_patch: { zh: "光子面诊 + 光斑测试", en: "IPL consultation & patch test", days: 3, next: [2, 7],
      nextText: { zh: "测试部位观察 1–2 天，没有不适就可以预约完整的光子护理。", en: "Watch the test spot for 1–2 days. If all is well, you're ready to book your full IPL." },
      tips: [
      { zh: "测试部位轻微泛红、发热，几小时内消退是正常的。", en: "Mild redness or warmth on the test spot that fades within hours is normal." },
      { zh: "如果出现水疱、颜色变深或发白、一直不退的红，请先告诉我，再决定是否做完整护理。", en: "If you see blisters, darker or lighter patches, or redness that won't fade, message me before booking." },
      { zh: "这两天避免暴晒，记得防晒。", en: "Avoid strong sun and wear sunscreen for these two days." }
    ] },
    dpl: { zh: "DPL 脱毛", en: "DPL hair removal", days: 7, next: [28, 42], tips: [
      { zh: "几小时内毛孔周围微红、小凸起是正常的，可以冷敷。", en: "Mild redness and little bumps around the follicles for a few hours are normal — a cool compress helps." },
      { zh: "24–48 小时内避免热水澡、桑拿、游泳和剧烈运动。", en: "Avoid hot showers, saunas, swimming and hard workouts for 24–48 hours." },
      { zh: "做腋下的话，当天先不用止汗剂。", en: "If we did your underarms, skip antiperspirant for the day." },
      { zh: "1–3 周内毛发会慢慢脱落，这是正常的。", en: "Hair will shed over 1–3 weeks — that's normal." },
      { zh: "两次之间可以剃，但不要拔、不要蜜蜡。", en: "Between sessions you can shave, but don't pluck or wax." },
      { zh: "2 周内避免晒黑，护理部位露出来要防晒。", en: "Avoid tanning for 2 weeks and wear sunscreen on treated areas." }
    ] },
    body: { zh: "身体护理", en: "Body treatment", days: 2, next: [14, 28], tips: [
      { zh: "多喝温水，今天好好休息。", en: "Drink warm water and take it easy today." },
      { zh: "第二天有点酸是正常的，一般 1–2 天就好。", en: "Feeling a little sore the next day is normal and usually passes in 1–2 days." },
      { zh: "用了精油的话，几小时后再洗澡。", en: "If oil was used, wait a few hours before showering." },
      { zh: "当天避免剧烈运动和饮酒。", en: "Avoid hard workouts and alcohol today." }
    ] }
  },

  // ---------- 代金券 Credits ----------
  birthdayCredit: 20,    // 会员生日月额度（加元），当月底到期
  referralCredit: 10,    // 介绍奖励：给介绍人的代金券（加元）
  referralMonths: 6,     // 介绍奖励有效期（从发券当天起算几个月）
  // 季度结束前几天开始在 app 里提醒（下季度 Shelf Edit、代金券到期）
  reminderDays: 21,
  shelfEditMemberPrice: 29,
  shelfEditPrice: 49,
  shelfEditDays: 5,
  publicDaysAhead: 28,   // 非会员最多提前几天预约
  memberDaysAhead: 42,   // 会员最多提前几天预约
  skinCheckPrice: 20,    // 18 项皮肤检测：新客首次（初见）和会员每季一次免费，其他 $20      // Shelf Edit：收到付款后几天内完成

  // ---------- 储值 Prepaid balance ----------
  // 充值档位（单位：加元）。改这里即可，不用改代码
  topupTiers: [
    { paid: 500, bonus: 20 }
  ],
  // 会员与优惠规则（客人端「档案」页会员卡下方显示，中英双语；官网只放简短版）
  memberRules: [
    { zh: "来满 3 次自动成为会员（同一天的护理计为一次）；或储值，储值当天即成为会员。不收入会费。", en: "You become a member automatically after 3 visits (each day counts as one visit), or on the day you prepay. There's no fee." },
    { zh: "最近 12 个月内有到店就保持会员；超过 12 个月只是暂停，下次到店自动恢复。储值会员持续有效。", en: "Membership stays active if you've visited in the past 12 months. If not, it simply pauses and resumes on your next visit. Prepaid members stay active." },
    { zh: "免费皮肤检测：每季一次，搭配任意护理时做，不累积到下季。非会员 $20。", en: "Free skin check: once each season, done with any treatment; it doesn't carry over. $20 for non-members." },
    { zh: "Shelf Edit：成为会员后第一次免费，之后 $29/季度（非会员 $49/季度）；付款后在 app 里开通，提交后 5 天内完成，季度结束时关闭。", en: "Shelf Edit: your first one as a member is free, then $29/season ($49/season for non-members). We open it in the app once paid, finish within 5 days of your submission, and close it at the end of the season." },
    { zh: "季度按自然季：冬 12–2 月、春 3–5 月、夏 6–8 月、秋 9–11 月。", en: "Seasons: winter Dec–Feb, spring Mar–May, summer Jun–Aug, autumn Sep–Nov." },
    { zh: "生日月 $20 额度：用于正价护理（不适用于 Shelf Edit），当月底前有效。", en: "Birthday credit: $20 toward a full-price treatment (not Shelf Edit), valid until the end of your birthday month." },
    { zh: "介绍朋友：新朋友首次到店减 $10；朋友到店后，你获得一张 $10 护理代金券，6 个月内有效。", en: "Refer a friend: they get $10 off their first visit; after their visit you receive a $10 treatment credit, valid for 6 months." },
    { zh: "每次到店可使用一项优惠，优惠之间不叠加。加选搭配减 $10 是搭配价，充值赠送也不算优惠。", en: "One offer per visit; offers can't be combined. The $10 add-on pairing price and top-up bonuses aren't offers." },
    { zh: "会员可提前 6 周预约，非会员 4 周。", en: "Members can book up to 6 weeks ahead; non-members up to 4 weeks." },
    { zh: "会员福利和代金券不可兑换现金或转让。如有调整，会提前告知会员。", en: "Benefits and credits can't be exchanged for cash or transferred. If anything changes, we'll let members know in advance." }
  ],
  // 储值条款（客人端显示，中英双语）
  balanceTerms: [
    { zh: "储值为自愿预付，可用于 The ONEA 所有护理及加选项目。", en: "Prepaying is optional. Your balance can be used for any treatment or add-on at The ONEA." },
    { zh: "余额长期有效，不设有效期，也不收取任何手续费或管理费。", en: "Your balance never expires, and there are no service or maintenance fees." },
    { zh: "余额分为“储值金额”（您支付的金额）和“赠送额度”（充值时赠送）。付款时优先使用赠送额度。", en: "Your balance has two parts: Prepaid (the amount you paid) and Bonus (credit added when you top up). Bonus is used first when you pay." },
    { zh: "赠送额度不可兑换现金。", en: "Bonus credit has no cash value." },
    { zh: "未使用的储值金额不退还。", en: "Unused Prepaid amounts are non-refundable." },
    { zh: "充值赠送不算优惠，使用余额付款时，当次仍可使用一项优惠。", en: "The top-up bonus isn't an offer, so you can still use one offer per visit when paying with your balance." },
    { zh: "余额可转给家人或朋友使用，请联系我们办理。", en: "Your balance can be transferred to a family member or friend. Please contact us to arrange this." },
    { zh: "预约定金按定金政策单独处理，与余额分开。", en: "Booking deposits follow our deposit policy and are separate from your balance." },
    { zh: "您可以随时在 App 中查看余额和每一笔记录。", en: "You can check your balance and every transaction in the app at any time." },
    { zh: "条款如有更新，不影响您已有的余额。", en: "Any future changes to these terms will not affect your existing balance." }
  ]
};
