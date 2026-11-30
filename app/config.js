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
