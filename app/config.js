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
    { zh: "每季度一次免费 18 项皮肤检测（搭配护理时做）", en: "A free 18-point skin check each season, with any treatment" },
    { zh: "成为会员后第一次 Shelf Edit 免费，之后每季会员价 $29", en: "Your first Shelf Edit as a member is free; after that, $29 each season" },
    { zh: "生日月 $20 护理额度（当月有效）", en: "A $20 treatment credit in your birthday month" },
    { zh: "可提前 6 周预约（非会员 4 周）", en: "Book up to 6 weeks ahead (4 weeks for non-members)" }
  ],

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
