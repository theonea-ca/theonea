/* ============================================================
   The ONEA 盲盒活动设置 · Mystery Box event settings
   换新活动时只改这个文件。改了 id 之后就是新一期：库存和抽奖码都重新开始。
   权重 w 和库存 stock 只在新一期第一次打开后台「盲盒」时读取，之后请在后台改。
   To run a new event, edit only this file. Changing "id" starts
   a new event with fresh stock and codes. w and stock are read once, when the
   admin Mystery Box panel first opens; after that, change them in admin.
   ============================================================ */
window.ONEA_BOX = {
  id: "yearend-2026",
  last: "2026-12-31",   // 活动最后一天（含当天，多伦多时间）。第二天起活动页和后台入口自动收起；没领完的礼物仍可处理。
                        // Last day, inclusive. New event: change id, last and the texts below.

  /* 文字 · Text */
  title:   { zh: "岁末盲盒", en: "Year-End Mystery Box" },
  dates:   { zh: "12.17 – 12.31 · 累计实付满 $299 开一格", en: "Dec 17 – 31 · Spend $299, open one drawer" },
  pickMsg: { zh: "选一个号码，打开你的礼物", en: "Pick a number to open your gift" },

  /* 颜色主题 · Colour theme
     lid = 盒盖/外框, pattern = 盒盖花纹颜色, tray = 格子底色,
     drawer = 格子颜色, number = 号码颜色, accent = 稀有/按钮强调色 */
  theme: {
    lid: "#2F3D33",
    pattern: "#F1ECE1",
    tray: "#E9E3D6",
    drawer: "#FBF8F1",
    number: "#B8955A",
    inside: "#F3DFB4",
    accent: "#B8955A",
    spark: ["#D9BC84", "#B8955A", "#FBF8F1", "#F3DFB4", "#8A9A82"]
  },

  /* 奖品 · Gifts
     w = 概率权重, stock = 库存（unlimited: true 表示无限）,
     rare = 稀有（特别动画）, type: "service" 服务类 / "dpl" 需测试 / "item" 实物 */
  prizes: [
    { id: "sun",  zh: "修丽可防晒一支",          en: "SkinCeuticals sunscreen",                  short: "修丽可防晒", w: 5,  stock: 2, rare: true,  type: "item" },
    { id: "dpl",  zh: "免费DPL腋下脱毛一次",      en: "One complimentary DPL underarm session",   short: "DPL腋下",   w: 5,  stock: 2, rare: true,  type: "dpl" },
    { id: "pola", zh: "POLA洗护沐浴套装（中样）",  en: "POLA hair & body care set (travel size)",  short: "POLA洗护套装", w: 6, stock: 1, rare: true,  type: "item" },
    { id: "mask", zh: "Dermabell补水面膜一盒",    en: "Dermabell hydrating masks (1 box)",        short: "补水面膜",   w: 10, stock: 2, rare: false, type: "item" },
    { id: "silk", zh: "The ONEA 真丝眼罩",        en: "The ONEA silk eye mask",                   short: "真丝眼罩",   w: 34, stock: 10, rare: false, type: "item" },
    { id: "led",  zh: "LED光疗加时20分钟",        en: "20-min LED light therapy add-on",          short: "LED 20分钟", w: 40, unlimited: true, rare: false, type: "service" }
  ],

  /* 中奖卡片上的说明 · Notes on the gift card, by type */
  notes: {
    item:    { zh: "礼物今天带走，或下次到店领取。", en: "Take it home today, or pick it up at your next visit." },
    service: { zh: "下次预约时使用，有效期至2027年2月28日。", en: "Use it at your next booking. Valid until Feb 28, 2027." },
    dpl:     { zh: "先到店做光斑测试和皮肤评估，之后另约时间做。有效期至2027年2月28日。", en: "We'll start with a patch test and skin assessment at the studio, then book your session. Valid until Feb 28, 2027." }
  },

  /* 活动规则 · Rules */
  rules: {
    zh: [
      "消费可分次累计，按实付金额计算",
      "储值充值和购买礼品卡不计入；用储值支付治疗时计入",
      "活动期间每位客人限开一格，每一格都有礼物",
      "服务类礼物需下次预约使用，有效期至2027年2月28日",
      "DPL礼物需先做光斑测试和皮肤评估，再另约时间",
      "不与其他优惠叠加"
    ],
    en: [
      "Spending adds up across visits, counted by the amount actually paid",
      "Prepaid top-ups and gift card purchases don't count. Treatments paid with your balance do",
      "One drawer per client during the event. Every drawer holds a gift",
      "Treatment gifts are used at your next booking, valid until Feb 28, 2027",
      "The DPL gift starts with a patch test and skin assessment, then we book your session",
      "Can't be combined with other offers"
    ]
  }
};
