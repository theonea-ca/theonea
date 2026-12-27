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
  // 来满几次自动成为会员（只按到店次数：同一天做几项、有没有加选，都算 1 次；
  // 当天只有「会员赠送眼部 / 手部」或「其他免费」记录的不计次）
  memberVisits: 3,
  // 会员等级：累计次数达到 visits 自动升级，只升不降；eye / hand = 每个会员年度（入会周年日重置）赠送次数
  memberTiers: [
    { key: "pearl", visits: 3,  zh: "珍珠卡", en: "PEARL" },
    { key: "jade",  visits: 16, zh: "翡翠卡", en: "JADE", eye: 1, hand: 1 },
    { key: "gold",  visits: 30, zh: "金卡",   en: "GOLD", eye: 2, hand: 2 }
  ],
  // 这一天（含）之前成为会员的客人，卡面永久显示 FOUNDING MEMBER
  foundingUntil: "2027-02-28",
  // 最近一次到店后多少天内保持会员身份；过期只是暂停，下次到店自动恢复
  memberActiveDays: 365,
  // 试营业赠送会员：最多送几位（后台客人档案里勾选「试营业赠送会员」）
  softOpenGiftLimit: 20,
  // 会员福利（客人端显示，中英双语）
  memberPerks: [
    { zh: "每季度一次免费专业皮肤分析（搭配护理时做）", en: "A free professional skin analysis each season, with any treatment" },
    { zh: "Shelf Edit：入会及每次升级各送一次，其余每季会员立减 $20", en: "Shelf Edit: one free when you join and each time you move up a tier; $20 off every other season" },
    { zh: "生日月 $20 护理额度（当月有效）", en: "A $20 treatment credit in your birthday month" },
    { zh: "可提前 6 周预约（非会员 4 周）", en: "Book up to 6 weeks ahead (4 weeks for non-members)" },
    { zh: "翡翠卡每年赠送眼部、手部护理各 1 次；金卡各 2 次", en: "Jade: 1 eye and 1 hand ritual each year. Gold: 2 of each" }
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
    clean: { zh: "深层清洁 / 清痘", en: "Deep cleansing & extractions", days: 3, next: [28, 42], tips: [
      { zh: "当天不化妆，不用手摸脸。", en: "No makeup today, and try not to touch your face." },
      { zh: "48 小时内不刷酸、不用 A 醇、不去角质。", en: "No acids, retinoids or exfoliants for 48 hours." },
      { zh: "1–3 天内冒一两颗小痘是常见的，请不要挤。", en: "One or two small breakouts in 1–3 days are common — please don't squeeze." },
      { zh: "枕套、毛巾勤换；白天防晒 SPF 30+。", en: "Change pillowcases and towels often; SPF 30+ during the day." }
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
      { zh: "1 周内停用 A 醇、酸类和磨砂去角质。", en: "Pause retinoids, acids and scrubs for 1 week." },
      { zh: "48 小时内避免热水澡、桑拿、热瑜伽和剧烈运动。", en: "Avoid hot showers, saunas, hot yoga and hard workouts for 48 hours." },
      { zh: "至少 2 周严格防晒 SPF 30+，出门戴帽子。", en: "Strict sun protection for at least 2 weeks — SPF 30+ and a hat outdoors." },
      { zh: "细小的黑痂是正常的；如果出现水疱、大片结痂、破皮、渗液或明显肿痛，请马上联系我并尽快看医生。眼睛疼痛或视力变化，立即去急诊。", en: "Tiny dark specks are normal. If you get blisters, large areas of crusting, broken or weeping skin, or significant swelling or pain, contact me right away and see a doctor promptly. For eye pain or vision changes, go to emergency." }
    ] },
    ipl_patch: { zh: "光子面诊 + 光斑测试", en: "IPL consultation & patch test", days: 3, next: [2, 7],
      nextText: { zh: "测试部位观察 1–2 天，没有不适就可以预约完整的光子护理。", en: "Watch the test spot for 1–2 days. If all is well, you're ready to book your full IPL." },
      tips: [
      { zh: "测试部位轻微泛红、发热，几小时内消退是正常的。", en: "Mild redness or warmth on the test spot that fades within hours is normal." },
      { zh: "如果出现水疱、颜色变深或发白、一直不退的红，请先告诉我，再决定是否做完整护理。", en: "If you see blisters, darker or lighter patches, or redness that won't fade, message me before booking." },
      { zh: "这两天避免暴晒，记得防晒。", en: "Avoid strong sun and wear sunscreen for these two days." }
    ] },
    dpl_patch: { zh: "DPL 脱毛光斑测试", en: "DPL patch test", days: 3, next: [2, 14],
      nextText: { zh: "测试部位至少观察 48 小时，没有不适就可以预约正式脱毛。容易留印的话，建议等 1–2 周。", en: "Watch the test spot for at least 48 hours. If all is well, you're ready to book your full session. If your skin marks easily, give it 1–2 weeks." },
      tips: [
      { zh: "测试部位轻微泛红、发热，毛孔周围有小红点，一两天内消退是正常的。", en: "Mild redness, warmth or little bumps around the follicles that fade within a day or two are normal." },
      { zh: "这两天穿宽松的衣服，避免摩擦、热水澡、泡澡、桑拿和去角质。", en: "For two days, wear loose clothing and avoid friction, hot showers, baths, saunas and exfoliation." },
      { zh: "如果颜色变深、发白，或一直不退红，请先告诉我，不要预约正式护理。", en: "If the spot turns darker or lighter, or redness won't fade, message me before booking your full session." },
      { zh: "如果出现水疱、破皮、渗液或越来越痛，请马上联系我并尽快看医生。", en: "If you get blisters, broken or weeping skin, or worsening pain, contact me right away and see a doctor promptly." }
    ] },
    dpl: { zh: "DPL 脱毛", en: "DPL hair removal", days: 7, next: [28, 42], tips: [
      { zh: "几小时内毛孔周围微红、小凸起是正常的，可以冷敷。", en: "Mild redness and little bumps around the follicles for a few hours are normal — a cool compress helps." },
      { zh: "24–48 小时内避免热水澡、桑拿、游泳和剧烈运动。", en: "Avoid hot showers, saunas, swimming and hard workouts for 24–48 hours." },
      { zh: "做腋下的话，当天先不用止汗剂。", en: "If we did your underarms, skip antiperspirant for the day." },
      { zh: "1–3 周内毛发会慢慢脱落，这是正常的。", en: "Hair will shed over 1–3 weeks — that's normal." },
      { zh: "两次之间可以剃，但不要拔、不要蜜蜡。", en: "Between sessions you can shave, but don't pluck or wax." },
      { zh: "2 周内避免晒黑，护理部位露出来要防晒。", en: "Avoid tanning for 2 weeks and wear sunscreen on treated areas." }
    ] },
    body: { zh: "背部 / 身体护理", en: "Back & body treatment", days: 2, next: [14, 28], tips: [
      { zh: "多喝温水，今天好好休息。", en: "Drink warm water and take it easy today." },
      { zh: "第二天有点酸是正常的，一般 1–2 天就好。", en: "Feeling a little sore the next day is normal and usually passes in 1–2 days." },
      { zh: "用了精油的话，几小时后再洗澡。", en: "If oil was used, wait a few hours before showering." },
      { zh: "当天避免剧烈运动和饮酒。", en: "Avoid hard workouts and alcohol today." }
    ] }
  },

  // ---------- 居家护理手册 Care Guides ----------
  // key 和上面 aftercare 的 key 一样（护理记录里选的“护理后注意事项”类型），客人做完护理后会自动高亮当前阶段。
  // 每个阶段：k = pre（护理前）/ day0（当天）/ d1_3 / d4_7 / later（之后）/ avoid（避免）/ contact（联系我）
  // range = [第几天, 到第几天]，用来判断“你现在在这里”；items 里 h = 小标题，b = 加粗
  careGuideOrder: ["facial", "clean", "peel", "microneedling", "ipl", "dpl", "body"],
  careGuides: {
    facial: {
      zh: "面部护理（通用）", en: "Facials (general)",
      covers: { zh: "适用于大部分面部护理：The Blue Room、The Soft Focus、The Water Study、The Even Light、The Sculpture、POLA 等", en: "For most facials: The Blue Room, The Soft Focus, The Water Study, The Even Light, The Sculpture, POLA and more" },
      intro: { zh: "做完面部护理，皮肤会比平时更“敞开”一点。接下来两天以温和、保湿为主，让效果维持得更久。", en: "After a facial your skin is a little more open than usual. Keep things gentle and hydrating for the next two days to make the results last." },
      stages: [
        { k: "pre", items: [
          { zh: "护理前 3 天：停用 A 醇 / 维 A 类、果酸、水杨酸等酸类和去角质 / 磨砂产品。", en: "3 days before: pause retinoids, AHA / BHA acids and scrubs or exfoliants." },
          { zh: "最近有晒伤、皮肤破损，或在用处方药膏，请提前告诉我。", en: "Let me know beforehand if you have sunburn, broken skin, or use a prescription cream." } ] },
        { k: "day0", range: [0, 0], items: [
          { h: { zh: "正常反应，不用担心", en: "Normal — nothing to worry about" } },
          { zh: "轻微泛红或发热，通常几小时内就会退。", en: "Mild redness or warmth, usually gone within a few hours." },
          { h: { zh: "当天要做的", en: "Today" } },
          { zh: "当天尽量不化妆，让皮肤休息。", en: "Skip makeup for the rest of the day if you can." },
          { zh: "晚上用温和洁面或清水，轻轻洗，不用洁面仪、不要大力揉搓。", en: "In the evening, wash gently with a mild cleanser or water — no cleansing devices or scrubbing." },
          { zh: "用温和的保湿、修护产品。", en: "Use gentle hydrating and repairing products." } ] },
        { k: "d1_3", range: [1, 2], title: { zh: "护理后 48 小时", en: "First 48 hours" }, items: [
          { zh: "48 小时内不去角质、不刷酸、不用 A 醇。", en: "No scrubs, acids or retinoids for 48 hours." },
          { zh: "以保湿和修护为主，步骤可以比平时更简单。", en: "Focus on hydration and repair — a simpler routine than usual is fine." },
          { zh: "白天记得防晒 SPF 30+。", en: "Wear SPF 30+ during the day." } ] },
        { k: "avoid", items: [
          { zh: "当天：桑拿、热瑜伽和剧烈运动。", en: "Today: saunas, hot yoga and hard workouts." },
          { zh: "48 小时内：去角质、刷酸、A 醇类产品。", en: "For 48 hours: exfoliants, acids and retinoids." } ] },
        { k: "contact", items: [
          { zh: "泛红超过 2 天还没退。", en: "Redness that hasn't settled after 2 days." },
          { zh: "起疹子、明显发痒或刺痛。", en: "A rash, or noticeable itching or stinging." },
          { zh: "任何让你担心的变化——拍张照片发给我就好。", en: "Anything that worries you — just send me a photo." } ] }
      ],
      close: { zh: "每个人的皮肤不同，以上是一般建议。有任何问题，随时找我。", en: "Everyone's skin is different — these are general guidelines. Message me any time." }
    },
    clean: {
      zh: "深层清洁 / 清痘护理", en: "Deep cleansing & extractions",
      covers: { zh: "适用于有清理粉刺、闭口、痘痘的护理：The Clean Slate、The Clearing 等", en: "For treatments with extractions: The Clean Slate, The Clearing and similar" },
      intro: { zh: "清理过的毛孔需要一点时间恢复。接下来几天，保持干净、温和，不要自己挤。", en: "Cleared pores need a little time to settle. For the next few days, keep things clean and gentle — and hands off." },
      stages: [
        { k: "pre", items: [
          { zh: "护理前 3 天：停用 A 醇 / 维 A 类、酸类和去角质 / 磨砂产品。", en: "3 days before: pause retinoids, acids and scrubs or exfoliants." },
          { zh: "正在用祛痘处方药（例如外用维 A 酸、口服异维 A 酸），请提前告诉我。", en: "Let me know beforehand if you use prescription acne treatments (such as topical tretinoin or oral isotretinoin)." } ] },
        { k: "day0", range: [0, 0], items: [
          { h: { zh: "正常反应，不用担心", en: "Normal — nothing to worry about" } },
          { zh: "清理过的地方轻微泛红、有小红点，通常一天内会退。", en: "Mild redness or small red marks where I worked, usually fading within a day." },
          { h: { zh: "当天要做的", en: "Today" } },
          { zh: "当天不化妆，不用手摸脸。", en: "No makeup today, and try not to touch your face." },
          { zh: "温和清洁 + 保湿，不用洁面仪。", en: "Gentle cleanser and moisturiser — no cleansing devices." } ] },
        { k: "d1_3", range: [1, 3], items: [
          { zh: "1–3 天内冒一两颗小痘是常见的，请不要挤，一般几天内会好。", en: "One or two small breakouts in 1–3 days are common — please don't squeeze; they usually settle within a few days." },
          { zh: "48 小时内不刷酸、不用 A 醇、不去角质。", en: "No acids, retinoids or exfoliants for 48 hours." },
          { zh: "枕套、毛巾勤换，手机屏幕也擦一擦。", en: "Change pillowcases and towels often, and wipe your phone screen." },
          { zh: "白天防晒 SPF 30+。", en: "SPF 30+ during the day." } ] },
        { k: "avoid", items: [
          { zh: "当天：化妆、桑拿和剧烈运动。", en: "Today: makeup, saunas and hard workouts." },
          { zh: "48 小时内：刷酸、A 醇、去角质。", en: "For 48 hours: acids, retinoids and exfoliants." },
          { zh: "自己挤痘、抠痘。", en: "Squeezing or picking spots." } ] },
        { k: "contact", items: [
          { zh: "小痘越来越多、越来越痛，或有脓头变大。", en: "Breakouts that keep spreading, getting more painful, or have growing pus heads." },
          { zh: "红肿超过 48 小时还没消退。", en: "Redness or swelling that hasn't settled after 48 hours." },
          { zh: "任何让你担心的变化——拍张照片发给我就好。", en: "Anything that worries you — just send me a photo." } ] }
      ],
      close: { zh: "每个人的皮肤不同，以上是一般建议。有任何问题，随时找我。", en: "Everyone's skin is different — these are general guidelines. Message me any time." }
    },
    peel: {
      zh: "刷酸 / 焕肤", en: "Chemical peel",
      covers: { zh: "适用于果酸、水杨酸等焕肤护理", en: "For AHA, BHA and other peel treatments" },
      intro: { zh: "焕肤后，皮肤会经历一个“紧—干—脱皮—新生”的过程。按阶段照顾，恢复会更顺。", en: "After a peel, skin usually goes through tight, dry, flaking and renewed. Caring for each stage helps it recover smoothly." },
      stages: [
        { k: "pre", items: [
          { zh: "护理前 5 天：停用 A 醇 / 维 A 类、酸类、磨砂，也不要做蜜蜡脱毛。", en: "5 days before: pause retinoids, acids and scrubs, and avoid waxing." },
          { zh: "最近晒伤、皮肤破损，或口唇疱疹正在发作，请提前告诉我，可能需要改期。", en: "If you have sunburn, broken skin or an active cold sore, let me know — we may need to reschedule." } ] },
        { k: "day0", range: [0, 0], items: [
          { h: { zh: "正常反应，不用担心", en: "Normal — nothing to worry about" } },
          { zh: "刺痛、紧绷、轻微泛红，一般一天内消退。", en: "Tingling, tightness and mild redness, usually settling within a day." },
          { h: { zh: "当天要做的", en: "Today" } },
          { zh: "当天不化妆，用温和清洁和保湿。", en: "No makeup today; use a gentle cleanser and moisturiser." } ] },
        { k: "d1_3", range: [1, 3], items: [
          { zh: "可能开始变干、发紧，保湿要做足。", en: "Skin may start to feel dry and tight — moisturise generously." },
          { zh: "每天防晒 SPF 30+，尽量避开直晒。", en: "SPF 30+ every day, and stay out of direct sun." } ] },
        { k: "d4_7", range: [4, 7], items: [
          { zh: "3–7 天内可能会脱皮，让它自然脱落，不要撕。", en: "Flaking may come in 3–7 days — let it shed on its own; don't peel it." },
          { zh: "继续保湿和防晒。", en: "Keep moisturising and wearing sunscreen." },
          { zh: "护理后 5–7 天、皮肤没有不适，再慢慢恢复酸类和 A 醇。", en: "After 5–7 days, once your skin feels comfortable, slowly bring back acids and retinoids." } ] },
        { k: "avoid", items: [
          { zh: "48 小时内：桑拿、很烫的热水澡和剧烈运动。", en: "For 48 hours: saunas, very hot showers and hard workouts." },
          { zh: "5–7 天内：A 醇、酸类、磨砂。", en: "For 5–7 days: retinoids, acids and scrubs." },
          { zh: "长时间户外暴晒。", en: "Long periods in strong sun." } ] },
        { k: "contact", items: [
          { zh: "起水泡、结痂或渗液。", en: "Blisters, crusting or weeping." },
          { zh: "越来越红肿、疼痛。", en: "Redness, swelling or pain that keeps getting worse." },
          { zh: "出现比原来更白或更深的色块。", en: "Patches that look lighter or darker than before." },
          { zh: "任何让你担心的变化——拍张照片发给我就好。", en: "Anything that worries you — just send me a photo." } ] }
      ],
      close: { zh: "每个人的皮肤不同，以上是一般建议。有任何问题，随时找我。", en: "Everyone's skin is different — these are general guidelines. Message me any time." }
    },
    microneedling: {
      zh: "微针焕肤", en: "Microneedling",
      covers: { zh: "适用于微针护理", en: "For microneedling treatments" },
      intro: { zh: "微针会在皮肤上留下很多细小的通道，前几天最需要的是干净、温和和保护。", en: "Microneedling leaves many tiny channels in the skin, so the first few days are all about keeping it clean, gentle and protected." },
      stages: [
        { k: "pre", items: [
          { zh: "护理前 5 天：停用 A 醇 / 维 A 类、酸类、磨砂。", en: "5 days before: pause retinoids, acids and scrubs." },
          { zh: "护理前 1 周：避免晒伤、晒黑。", en: "1 week before: avoid sunburn and tanning." },
          { zh: "有口唇疱疹史、怀孕，或 6 个月内服用过口服异维 A 酸，请提前告诉我。", en: "Let me know beforehand if you get cold sores, are pregnant, or have taken oral isotretinoin in the past 6 months." } ] },
        { k: "day0", range: [0, 0], items: [
          { h: { zh: "正常反应，不用担心", en: "Normal — nothing to worry about" } },
          { zh: "泛红、发热，像轻微晒伤，一般 1–3 天消退。", en: "Redness and warmth like a mild sunburn, usually fading in 1–3 days." },
          { h: { zh: "当天要做的", en: "Today" } },
          { zh: "24 小时内不化妆，脸上只用温和的修护产品。", en: "No makeup for 24 hours; use only gentle repair products." },
          { zh: "晚上可以用清水轻轻洗脸，用干净的毛巾按干。", en: "In the evening, rinse gently with water and pat dry with a clean towel." },
          { zh: "换一个干净的枕套。", en: "Sleep on a clean pillowcase." } ] },
        { k: "d1_3", range: [1, 3], items: [
          { zh: "干、紧、轻微脱皮是正常的，保湿修护要做足。", en: "Dryness, tightness and light flaking are normal — keep up hydration and repair." },
          { zh: "72 小时内避免大量出汗、桑拿和游泳。", en: "No heavy sweating, saunas or swimming for 72 hours." },
          { zh: "每天防晒。", en: "Wear sunscreen every day." } ] },
        { k: "d4_7", range: [4, 7], items: [
          { zh: "继续保湿和防晒，不要抠、不要撕皮。", en: "Keep moisturising and wearing sunscreen; don't pick or peel." },
          { zh: "5–7 天后、皮肤没有不适，再慢慢恢复 A 醇、酸类和高浓度 VC。", en: "After 5–7 days, once your skin feels comfortable, slowly bring back retinoids, acids and strong vitamin C." } ] },
        { k: "avoid", items: [
          { zh: "5–7 天内：A 醇、酸类、高浓度 VC、磨砂。", en: "For 5–7 days: retinoids, acids, strong vitamin C and scrubs." },
          { zh: "72 小时内：大量出汗、桑拿、游泳。", en: "For 72 hours: heavy sweating, saunas and swimming." },
          { zh: "2 周内尽量避免直晒。", en: "Avoid direct sun as much as you can for 2 weeks." } ] },
        { k: "contact", items: [
          { zh: "出现水疱、渗液。", en: "Blisters or oozing." },
          { zh: "越来越红肿，或发热、疼痛、有脓（可能是感染）。", en: "Swelling that keeps getting worse, or heat, pain or pus (possible signs of infection)." },
          { zh: "任何让你担心的变化——拍张照片发给我就好。", en: "Anything that worries you — just send me a photo." } ] }
      ],
      close: { zh: "每个人的皮肤不同，以上是一般建议。有任何问题，随时找我。", en: "Everyone's skin is different — these are general guidelines. Message me any time." }
    },
    ipl: {
      zh: "超光子 / 光子嫩肤", en: "Super IPL photofacial",
      covers: { zh: "适用于超光子全脸、局部、面颈等光子护理；光斑测试请看最后一段", en: "For full-face, targeted and face-and-neck IPL; see the last section for the patch test" },
      intro: { zh: "光子嫩肤的效果，一半在护理当天，一半在接下来一周的居家护理。按下面的阶段来做，效果会更稳定。", en: "Half of your IPL result comes from the treatment, and half from how you care for your skin over the next week. Follow the stages below for steadier results." },
      stages: [
        { k: "pre", items: [
          { h: { zh: "护理前 4 周", en: "4 weeks before" } },
          { zh: "每天认真防晒，避免晒伤、晒黑，不用美黑或助晒产品。", en: "Wear sunscreen every day. Avoid sunburn, tanning and self-tanner." },
          { h: { zh: "护理前 7 天", en: "7 days before" } },
          { zh: "停用刺激性成分的护肤品：A 醇 / 维 A 类、果酸、水杨酸等酸类、高浓度 VC、去角质 / 磨砂产品。", en: "Pause irritating products: retinoids, AHA / BHA acids, strong vitamin C, and exfoliants or scrubs." },
          { zh: "正在服用光敏药物或补充剂、6 个月内服用过口服异维 A 酸，或怀孕 / 哺乳，请提前告诉我。", en: "Let me know beforehand if you take light-sensitising medication or supplements, have taken oral isotretinoin in the past 6 months, or are pregnant or breastfeeding." },
          { zh: "处方药请先问医生，不要自行停药。", en: "Ask your doctor before stopping any prescription medication — please don't stop it on your own." },
          { zh: "不确定的产品，拍照发给我帮你看一下。", en: "Not sure about a product? Send me a photo and I'll check." } ] },
        { k: "day0", range: [0, 0], items: [
          { h: { zh: "正常反应，不用担心", en: "Normal — nothing to worry about" } },
          { zh: "脸上轻微泛红、发热。", en: "Mild redness and warmth." },
          { zh: "色斑处出现点状的小黑痂（像细小的咖啡渣）——这是色素浮到表面，之后会自己脱落。", en: "Tiny dark specks on pigmented spots (like fine coffee grounds) — the pigment rising to the surface; it will flake off on its own." },
          { h: { zh: "当天要做的", en: "Today" } },
          { zh: "回家路上做好防晒：帽子 + 口罩 / 遮阳伞。", en: "Protect your skin on the way home: a hat plus a mask or umbrella." },
          { zh: "到家后可以冷敷降温（冰袋用干净毛巾包好，不要直接贴脸，每次 10–15 分钟），并敷一片温和修护面膜约 20 分钟。", en: "At home, cool your skin with an ice pack wrapped in a clean towel (never directly on skin, 10–15 minutes at a time), then use a gentle repair sheet mask for about 20 minutes." },
          { zh: "一般到晚上，泛红就基本退得差不多了。", en: "Redness usually settles by the evening." } ] },
        { k: "d1_3", range: [1, 3], title: { zh: "护理后第 1–3 天（最关键）", en: "Days 1–3 (the most important)" }, items: [
          { zh: "清洁：早晚只用清水洗脸，暂时不用洗面奶，水温微凉或常温。", en: "Cleansing: rinse with water only, morning and night — no cleanser for now. Use cool or room-temperature water.", b: true },
          { zh: "修护：在泛红、结痂的地方涂修护产品。", en: "Repair: apply a repair product where you're red or have specks." },
          { zh: "面膜：每天敷一片温和修护面膜。", en: "Mask: one gentle repair sheet mask a day." },
          { zh: "保湿：厚涂乳液或面霜，保湿一定要做足。", en: "Moisture: apply lotion or cream generously." },
          { zh: "不要化妆。", en: "No makeup.", b: true },
          { zh: "防晒：帽子、口罩、遮阳伞；皮肤不刺痛后，涂温和的防晒霜（SPF 30+）。", en: "Sun: hat, mask, umbrella — and once your skin no longer stings, a gentle SPF 30+ sunscreen." },
          { zh: "千万不要抠、搓小黑痂，让它自己脱落，否则容易留印、反黑。", en: "Never pick or rub the specks — let them fall off on their own, or they may leave marks or darken.", b: true } ] },
        { k: "d4_7", range: [4, 14], title: { zh: "护理后第 4 天起", en: "From day 4" }, items: [
          { zh: "效果会慢慢呈现：小黑痂大约 7–14 天脱落（因人而异），色斑变淡，皮肤更干净透亮。", en: "Results show gradually: specks flake off in about 7–14 days (it varies), spots look lighter and skin looks clearer." },
          { zh: "可以正常化妆，也可以恢复使用温和的洗面奶。", en: "You can wear makeup again and go back to a gentle cleanser." },
          { zh: "面膜改为隔天敷一次。", en: "Sheet masks every other day." },
          { zh: "继续厚涂乳液 / 面霜，并在结痂处涂修护产品，一直到痂全部脱落为止。", en: "Keep moisturising generously and apply repair product on the specks until they've all fallen off." },
          { zh: "至少 2 周严格防晒，出门戴帽子。", en: "Strict sun protection for at least 2 weeks — sunscreen and a hat outdoors." },
          { zh: "护理后满 1 周、皮肤没有不适，再慢慢恢复酸类和 A 醇。", en: "After a full week, once your skin feels comfortable, slowly bring back acids and retinoids." } ] },
        { k: "avoid", title: { zh: "护理后 1 周内请避免", en: "Avoid for 1 week" }, items: [
          { zh: "桑拿、汗蒸、泡温泉、长时间热水澡。", en: "Saunas, steam rooms, hot springs and long hot showers." },
          { zh: "剧烈运动导致大量出汗（前 48 小时）。", en: "Hard workouts that make you sweat heavily (first 48 hours)." },
          { zh: "去角质、磨砂、刷酸、A 醇类产品。", en: "Exfoliants, scrubs, acids and retinoids." },
          { zh: "长时间户外暴晒。", en: "Long periods in strong sun." } ] },
        { k: "contact", items: [
          { zh: "起水泡、明显疼痛或渗液。", en: "Blisters, significant pain or weeping." },
          { zh: "红肿超过 48 小时仍没有消退。", en: "Redness or swelling that hasn't settled after 48 hours." },
          { zh: "出现比原来更白或更深的色块。", en: "Patches that look lighter or darker than before." },
          { zh: "越来越痛、发热、有脓（可能是感染）。", en: "Pain that keeps getting worse, heat or pus (possible signs of infection)." },
          { zh: "任何让你担心的变化——拍张照片发给我就好。", en: "Anything that worries you — just send me a photo." },
          { h: { zh: "请尽快看医生", en: "See a doctor promptly" } },
          { zh: "起水泡、破皮，或有感染迹象（越来越痛、发热、有脓）。不要挑破水泡。", en: "Blisters, broken skin or signs of infection (worsening pain, fever, pus). Don't pop blisters." },
          { h: { zh: "紧急情况", en: "Emergencies" } },
          { zh: "眼睛疼痛或视力变化：立即去急诊。", en: "Eye pain or any change in vision: go to emergency right away.", b: true },
          { zh: "呼吸困难，或面部、喉咙迅速肿胀：立即拨打 911。", en: "Trouble breathing, or rapid swelling of the face or throat: call 911.", b: true } ] },
        { k: "extra", title: { zh: "光斑测试后", en: "After a patch test" }, items: [
          { zh: "测试部位轻微泛红、发热，几小时内消退是正常的。", en: "Mild redness or warmth on the test spot that fades within hours is normal." },
          { zh: "观察 1–2 天，如果出现水疱、颜色变深或发白、一直不退的红，请先告诉我，再决定是否做完整护理。", en: "Watch it for 1–2 days. If you see blisters, darker or lighter patches, or redness that won't fade, tell me before we decide on the full treatment." },
          { zh: "这两天避免暴晒，记得防晒。", en: "Avoid strong sun and wear sunscreen for these two days." } ] }
      ],
      close: { zh: "做好这一周的居家护理，效果会更稳定。有任何问题，随时微信找我。", en: "A careful week at home makes your results steadier. Message me any time with questions." }
    },
    dpl: {
      zh: "DPL 脱毛", en: "DPL hair removal",
      covers: { zh: "适用于各部位 DPL 脱毛", en: "For DPL hair removal on any area" },
      intro: { zh: "脱毛是一个疗程的过程，每次护理前后的准备，会影响效果和舒适度。", en: "Hair removal works over a series of sessions, and how you prepare and care for the area affects both results and comfort." },
      stages: [
        { k: "pre", items: [
          { zh: "护理前 1 天：把护理部位剃干净。", en: "1 day before: shave the area." },
          { zh: "护理前 4 周内：不要拔毛、不要蜜蜡，可以剃。", en: "For 4 weeks before: don't pluck or wax — shaving is fine." },
          { zh: "护理前 4 周内：避免晒伤、晒黑，不用美黑或助晒产品。", en: "For 4 weeks before: avoid sunburn, tanning and self-tanner." },
          { zh: "处方药请先问医生，不要自行停药。", en: "Ask your doctor before stopping any prescription medication — please don't stop it on your own." },
          { zh: "护理当天：护理部位不要涂身体乳、除臭剂或香水。", en: "On the day: no body lotion, deodorant or perfume on the area." } ] },
        { k: "day0", range: [0, 0], items: [
          { zh: "几小时内毛孔周围微红、有小凸起是正常的，可以冷敷。", en: "Mild redness and little bumps around the follicles for a few hours are normal — a cool compress helps." } ] },
        { k: "d1_3", range: [1, 2], title: { zh: "护理后 48 小时", en: "First 48 hours" }, items: [
          { zh: "避免热水澡、桑拿、游泳和剧烈运动。", en: "Avoid hot showers, saunas, swimming and hard workouts." },
          { zh: "可以用温和的保湿产品，护理部位不要用磨砂。", en: "Gentle moisturiser is fine; no scrubs on the area." } ] },
        { k: "later", range: [3, 21], title: { zh: "接下来 1–3 周", en: "Over the next 1–3 weeks" }, items: [
          { zh: "毛发会慢慢脱落，这是正常的。", en: "Hair will shed gradually — that's normal." },
          { zh: "两次之间可以剃，但不要拔、不要蜜蜡。", en: "Between sessions you can shave, but don't pluck or wax." },
          { zh: "2 周内避免晒黑，护理部位露出来要防晒。", en: "Avoid tanning for 2 weeks and wear sunscreen on treated areas." } ] },
        { k: "contact", items: [
          { zh: "出现水疱、大片结痂、破皮、渗液，或明显肿痛。", en: "Blisters, large areas of crusting, broken or weeping skin, or significant swelling or pain." },
          { zh: "出现比原来更白或更深的色块。", en: "Patches that look lighter or darker than before." },
          { zh: "任何让你担心的变化——拍张照片发给我就好。", en: "Anything that worries you — just send me a photo." },
          { h: { zh: "请尽快看医生", en: "See a doctor promptly" } },
          { zh: "起水泡、破皮，或有感染迹象（越来越痛、发热、有脓）。不要挑破水泡。", en: "Blisters, broken skin or signs of infection (worsening pain, fever, pus). Don't pop blisters." },
          { h: { zh: "紧急情况", en: "Emergencies" } },
          { zh: "眼睛疼痛或视力变化：立即去急诊。", en: "Eye pain or any change in vision: go to emergency right away.", b: true },
          { zh: "呼吸困难，或面部、喉咙迅速肿胀：立即拨打 911。", en: "Trouble breathing, or rapid swelling of the face or throat: call 911.", b: true } ] }
      ],
      close: { zh: "每个人的皮肤和毛发不同，以上是一般建议。有任何问题，随时找我。", en: "Everyone's skin and hair are different — these are general guidelines. Message me any time." }
    },
    body: {
      zh: "背部 / 身体护理", en: "Back & body treatments",
      covers: { zh: "适用于背部清洁、背部焕亮、背部放松按摩等", en: "For back cleansing, back brightening and back massage" },
      intro: { zh: "背部皮肤一样需要照顾，做完护理的一两天里，让它保持干净、透气。", en: "Your back needs care too — keep it clean and let it breathe for a day or two after your treatment." },
      stages: [
        { k: "pre", items: [
          { zh: "背部清洁、焕亮前 3 天：背部停用酸类、A 醇和磨砂。", en: "3 days before back cleansing or brightening: pause acids, retinoids and scrubs on your back." },
          { zh: "背部有晒伤或破损，请提前告诉我。", en: "Let me know beforehand if your back is sunburned or has broken skin." } ] },
        { k: "day0", range: [0, 0], items: [
          { zh: "多喝温水，今天好好休息。", en: "Drink warm water and take it easy today." },
          { zh: "背部清洁后轻微泛红是正常的，通常一天内会退。", en: "Mild redness after back cleansing is normal and usually fades within a day." },
          { zh: "用了精油的话，几小时后再洗澡。", en: "If oil was used, wait a few hours before showering." },
          { zh: "当天避免剧烈运动和饮酒。", en: "Avoid hard workouts and alcohol today." } ] },
        { k: "d1_3", range: [1, 3], items: [
          { zh: "第二天有点酸是正常的，一般 1–2 天就好。", en: "Feeling a little sore the next day is normal and usually passes in 1–2 days." },
          { zh: "穿透气、宽松的衣服，毛巾和床单勤换。", en: "Wear loose, breathable clothing and change towels and sheets often." },
          { zh: "背部露在外面时记得防晒。", en: "Wear sunscreen if your back is exposed to the sun." } ] },
        { k: "contact", items: [
          { zh: "起疹子、明显发痒或疼痛。", en: "A rash, or noticeable itching or pain." },
          { zh: "红肿超过 48 小时还没消退。", en: "Redness or swelling that hasn't settled after 48 hours." },
          { zh: "任何让你担心的变化——拍张照片发给我就好。", en: "Anything that worries you — just send me a photo." } ] }
      ],
      close: { zh: "每个人的身体状况不同，以上是一般建议。有任何问题，随时找我。", en: "Everyone is different — these are general guidelines. Message me any time." }
    }
  },

  // ---------- 代金券 Credits ----------
  birthdayCredit: 20,    // 会员生日月额度（加元），当月底到期
  inviteUrl: "https://theonea.ca/invite/",   // 请柬（取代以前的 $10 介绍优惠）；每季张数在 invites.sql，封面在 invite-art.js
  // 季度结束前几天开始在 app 里提醒（下季度 Shelf Edit、代金券到期）
  reminderDays: 21,
  shelfEditEarlyDays: 21,   // 季末最后几天新开通的 Shelf Edit 直接算下一季、当天可用（改这里也要改 shelf-season.sql 里的 21）
  shelfEditEndDays: 14,     // 季末前几天开始提醒「本季即将结束」
  shelfEditMemberPrice: 29,
  shelfEditPrice: 49,
  shelfEditDays: 5,
  publicDaysAhead: 28,   // 非会员最多提前几天预约
  memberDaysAhead: 42,   // 会员最多提前几天预约
  openFrom: "2026-12-16",   // 新工作室开放预约的第一天；这天之前的日期不显示。开业后可以留着，不影响
  skinCheckPrice: 20,    // 18 项皮肤检测：新客首次（初见）和会员每季一次免费，其他 $20      // Shelf Edit：收到付款后几天内完成

  // ---------- 储值 Prepaid balance ----------
  // 充值档位（单位：加元）。改这里即可，不用改代码
  topupTiers: [
    { paid: 500, bonus: 20 }
  ],
  // 会员与优惠规则（客人端「档案」页会员卡下方显示，中英双语；官网只放简短版）
  memberRules: [
    { zh: "累计到店做 3 次正价护理自动成为会员（按到店次数计算）；或储值，储值当天即成为会员。不收入会费。", en: "You become a member automatically after 3 visits for full-price treatments (counted by visit), or on the day you prepay. There's no fee." },
    { zh: "会员等级：珍珠卡（入会）→ 累计 16 次升翡翠卡 → 累计 30 次升金卡。等级只升不降。", en: "Tiers: Pearl when you join, Jade at 16 visits, Gold at 30. Your tier never goes down." },
    { zh: "翡翠卡每年赠送眼部、手部护理各 1 次，金卡各 2 次。需搭配面部护理使用，每次到店限用一项，每年在你的入会周年日重新发放，不累积。", en: "Jade members receive 1 eye and 1 hand ritual each year; Gold members receive 2 of each. They're enjoyed with a facial, one per visit, and renew each year on your membership anniversary, with no carry-over." },
    { zh: "最近 12 个月内有到店就保持会员；超过 12 个月只是暂停，下次到店自动恢复。储值会员持续有效。", en: "Membership stays active if you've visited in the past 12 months. If not, it simply pauses and resumes on your next visit. Prepaid members stay active." },
    { zh: "免费皮肤检测：每季一次，搭配任意护理时做，不累积到下季。非会员 $20。", en: "Free skin check: once each season, done with any treatment; it doesn't carry over. $20 for non-members." },
    { zh: "Shelf Edit：入会及每次升级各送一次，其余每季会员价 $29（立减 $20，非会员 $49）；付款后在 app 里开通，提交后 5 天内完成，季度结束时关闭。季末最后 21 天新开通的直接算下一季，当天就能用。", en: "Shelf Edit: one free when you join and each time you move up a tier; otherwise $29/season for members ($20 off the $49 regular price). We open it in the app once paid, finish within 5 days of your submission, and close it at the end of the season. If newly opened in the last 21 days of a season, it counts as the next season and can be used right away." },
    { zh: "季度按自然季：冬 12–2 月、春 3–5 月、夏 6–8 月、秋 9–11 月。", en: "Seasons: winter Dec–Feb, spring Mar–May, summer Jun–Aug, autumn Sep–Nov." },
    { zh: "生日月 $20 额度：用于正价护理（不适用于 Shelf Edit），当月底前有效。", en: "Birthday credit: $20 toward a full-price treatment (not Shelf Edit), valid until the end of your birthday month." },
    { zh: "请柬：会员每季 2 张，来过的客人每季 1 张，可以送给没来过的朋友。朋友首次到店做 First Visit，加赠 20 分钟 LED 光疗。不累积到下季，不与其他优惠叠加。", en: "Invitations: 2 each season for members and 1 for guests who have visited, to give to friends who are new to us. Your friend receives a complimentary 20-min LED session with their First Visit. Invitations don't carry over and can't be combined with other offers." },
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
