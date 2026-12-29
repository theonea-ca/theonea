/* THE ONEA Skin Personality · 护肤人格测试 — 内容
   改文案只改这个文件。每个选项只对应一种人格（p），每种人格正好出现 6 次。
   core: true 的两道题（Q1、Q3）在同分时用来判定，两题正好覆盖 8 种人格各一次。
   V2（2026-12）：题目改为每题只问一件具体的事；新增 basics（肌肤基础 7 题）判断肤质倾向。
   网站 skintype/ 和客人 app 共用这一个文件和下面的计分函数。 */
window.SKIN_P = {
  order: ["MIN", "COL", "SCI", "HYD", "EXP", "FIX", "RIT", "FREE"],
  types: {
    MIN: { slug: "minimalist", color: "#D9D2C4", ink: "#4E473C",
      zh: "极简护肤派", en: "The Minimalist",
      quote: { zh: "我的护肤柜不需要扩建。", en: "My shelf has room to breathe." },
      tags: { zh: ["用到见底", "少即是多", "稳定派"], en: ["Down to the last drop", "Less is more", "Steady"] },
      about: { zh: "你的护肤台很清爽，几样产品用到见底再换。你相信皮肤有自己的节奏。", en: "A tidy shelf: a few products, used to the last drop. You trust your skin's own rhythm." },
      plus: { zh: "流程简单，皮肤出现不耐受时更容易找到是哪一件。", en: "A simple routine makes it easier to spot which product your skin didn't tolerate." },
      trap: { zh: "减法做过头，连防晒也省了。", en: "Cutting back so far that sunscreen goes too." },
      tip: { zh: "极简也要留住防晒这一步。", en: "Minimal still includes daily sunscreen." },
      next: "kit" },
    COL: { slug: "collector", color: "#E8CFC8", ink: "#6B4740",
      zh: "护肤收藏家", en: "The Collector",
      quote: { zh: "我的脸只有一张，精华却有十二瓶。", en: "One face. Twelve serums." },
      tags: { zh: ["新品心动", "精华富翁", "囤货体质"], en: ["New-launch heart eyes", "Serum rich", "Born to stock up"] },
      about: { zh: "你享受拥有和挑选的快乐。限定包装、口碑好物都很难拒绝，抽屉里有些还没拆封。", en: "You love owning and choosing. Limited editions and cult favourites are hard to resist — some are still unopened." },
      plus: { zh: "你懂产品，知道市面上有什么。", en: "You know products and what's out there." },
      trap: { zh: "同功效重复、开封后过期，或者叠加太多让皮肤不稳定。", en: "Duplicates, products expiring after opening, or layering so much your skin gets unsettled." },
      tip: { zh: "先给护肤柜做一次清点，用完一瓶再开下一瓶。", en: "Take stock of your shelf, and finish one before opening the next." },
      next: "shelf" },
    SCI: { slug: "scientist", color: "#C9D3DA", ink: "#3D4A55",
      zh: "成分研究员", en: "The Scientist",
      quote: { zh: "别跟我讲营销，给我看成分表。", en: "Less hype. More ingredients." },
      tags: { zh: ["成分表阅读者", "浓度敏感", "理性下单"], en: ["Label reader", "Concentration-aware", "Rational buyer"] },
      about: { zh: "你会查浓度、看配方、比较不同产品，营销话术很难打动你。", en: "You check concentrations and compare formulas — marketing rarely sways you." },
      plus: { zh: "不容易被夸大宣传影响，选品理性。", en: "Hard to sway with hype; you choose rationally." },
      trap: { zh: "每样成分都“对”，但同时用太多活性成分，皮肤反而受不了。", en: "Every ingredient is right on paper, but too many actives at once can be too much." },
      tip: { zh: "新的活性成分逐一加入，每加一个都充分观察皮肤的耐受情况。", en: "Introduce new actives one at a time, and watch how your skin tolerates each." },
      next: "check" },
    HYD: { slug: "hydrator", color: "#C5DCDA", ink: "#365250",
      zh: "水分守护者", en: "The Hydrator",
      quote: { zh: "今天也在认真给皮肤浇水。", en: "Hydration is my love language." },
      tags: { zh: ["面膜常备", "喷雾随身", "水润至上"], en: ["Masks on standby", "Mist in the bag", "Hydration first"] },
      about: { zh: "喷雾随身带，面膜一周好几片，皮肤干一点都会在意。", en: "A mist in your bag, several masks a week — you notice the slightest dryness." },
      plus: { zh: "保湿做得好，皮肤通常比较舒服。", en: "Good hydration usually means comfortable skin." },
      trap: { zh: "只增加补水步骤，却没有减少水分流失；面膜敷太久、太频繁。", en: "Adding hydrating steps without reducing water loss; masking too long or too often." },
      tip: { zh: "注重保湿成分和减少水分流失，比单纯增加补水步骤更有效。", en: "Focus on humectants and preventing water loss rather than just adding hydrating steps." },
      next: "kit" },
    EXP: { slug: "explorer", color: "#EED9B7", ink: "#6A5330",
      zh: "护肤探险家", en: "The Explorer",
      quote: { zh: "下一瓶，也许就是我的命定精华。", en: "Just one more product to try." },
      tags: { zh: ["首发必试", "种草雷达", "不重样"], en: ["First to try", "Trend radar", "Never the same twice"] },
      about: { zh: "你享受尝试和探索，护肤品不一定很多，但流程几乎每个月都不一样。", en: "You love trying and exploring — not necessarily owning a lot, but your routine changes most months." },
      plus: { zh: "敢尝试，常常能发现好东西。", en: "Open to new things, and often find gems." },
      trap: { zh: "换得太快，看不出哪件真的有效，不舒服时也找不到原因。", en: "Switching so fast you can't tell what works — or what caused a reaction." },
      tip: { zh: "一次只换一件；新产品先在小范围试用，观察几天再上全脸（小范围测试也不能保证完全避免过敏）。", en: "Change one thing at a time; try new products on a small area for a few days first (patch tests can't rule out every reaction)." },
      next: "shelf" },
    FIX: { slug: "fixer", color: "#EBC3B5", ink: "#6E3F31",
      zh: "皮肤救火队长", en: "The Fixer",
      quote: { zh: "长一颗痘，启动全套应急预案。", en: "One pimple. Full crisis mode." },
      tags: { zh: ["行动派", "急救包常备", "越救越想救"], en: ["Action taker", "First-aid kit ready", "Can't stop fixing"] },
      about: { zh: "一冒痘、泛红、干燥，你会立刻换产品、加步骤；皮肤稳定时反而不太管。", en: "At the first spot, flush or dry patch, you switch products and add steps — and ease off when skin is calm." },
      plus: { zh: "行动力强，愿意为皮肤花时间。", en: "You act fast and put in the time." },
      trap: { zh: "一着急同时用好几种强效产品，反而越救越乱。", en: "Reaching for several strong products at once and making things worse." },
      tip: { zh: "皮肤不舒服时先做减法：清洁、保湿、防晒，再找专业人士看看。", en: "When skin is upset, simplify — cleanse, moisturise, protect — then get a professional opinion." },
      next: "visit" },
    RIT: { slug: "ritualist", color: "#D9D0E3", ink: "#4D4361",
      zh: "仪式感生活家", en: "The Ritualist",
      quote: { zh: "护肤五分钟，仪式感半小时。", en: "It's not a routine. It's a ritual." },
      tags: { zh: ["香氛控", "慢护肤", "自我时间"], en: ["Scent lover", "Slow skincare", "Me time"] },
      about: { zh: "香氛、手法、灯光都很重要。护肤对你来说是放松，不只是任务。", en: "Scent, touch and lighting all matter — skincare is how you unwind, not just a task." },
      plus: { zh: "享受过程，更容易养成持续的护理习惯。", en: "Enjoying the process makes a lasting routine easier." },
      trap: { zh: "步骤越来越多；香精类产品也可能刺激敏感的皮肤。", en: "Steps keep multiplying, and fragranced products can irritate sensitive skin." },
      tip: { zh: "保留仪式感，把步骤控制在皮肤真正需要的几步。", en: "Keep the ritual, but only the steps your skin truly needs." },
      next: "menu" },
    FREE: { slug: "freespirit", color: "#F1E8D8", ink: "#5E5240",
      zh: "佛系护肤派", en: "The Free Spirit",
      quote: { zh: "护肤随缘，睡觉优先。", en: "Skincare can wait. Sleep can't." },
      tags: { zh: ["睡眠第一", "想起就涂", "零焦虑"], en: ["Sleep first", "When I remember", "Zero stress"] },
      about: { zh: "工作、学习、生活已经很忙，护肤能做到就好，不想有压力。", en: "Life is busy enough — you do skincare when you can, without the pressure." },
      plus: { zh: "心态轻松，不会被护肤焦虑困住。", en: "Relaxed, and never caught up in skincare anxiety." },
      trap: { zh: "防晒和卸妆最容易被跳过。", en: "Sunscreen and cleansing are the first to be skipped." },
      tip: { zh: "先建立三个基础习惯：清洁、保湿、防晒。", en: "Start with three basics: cleanse, moisturise, sunscreen." },
      next: "kit" }
  },
  questions: [
    { core: true, q: { zh: "刷到一款很多人推荐的新精华，你通常会？", en: "A new serum everyone's recommending shows up in your feed. What do you usually do?" }, a: [
      { p: "SCI", zh: "先查成分和浓度，再决定买不买", en: "Check the ingredients and concentration before deciding" },
      { p: "COL", zh: "先买下来，放着总会用到", en: "Buy it — I'll use it eventually" },
      { p: "MIN", zh: "手上那瓶用完之前，不考虑新的", en: "Nothing new until I finish what I have" },
      { p: "EXP", zh: "尽快买来试，看看效果", en: "Get it soon and see if it works" } ] },
    { q: { zh: "遇到护肤品大促，你通常会？", en: "When there's a big beauty sale, you usually…" }, a: [
      { p: "COL", zh: "按清单一次买够半年以上的用量", en: "Stock up on six months' worth or more from my list" },
      { p: "MIN", zh: "只补快用完的那几样", en: "Only replace what's running low" },
      { p: "EXP", zh: "买几样没用过的新品或试用装", en: "Pick up a few new products or minis I haven't tried" },
      { p: "FREE", zh: "基本不关注大促", en: "Don't really pay attention to sales" } ] },
    { core: true, q: { zh: "出门 3 天，你的护肤品怎么带？", en: "A three-day trip. How do you pack your skincare?" }, a: [
      { p: "HYD", zh: "多带保湿产品，飞机上也会补涂", en: "Extra moisturizing products — I reapply on the plane too" },
      { p: "RIT", zh: "平时整套都带上，晚上照常做完所有步骤", en: "My full routine, and I do every evening step as usual" },
      { p: "FREE", zh: "只带一个洁面和一瓶面霜", en: "Just a cleanser and one cream" },
      { p: "FIX", zh: "一定带上祛痘或修护产品，以防皮肤出状况", en: "Always pack spot or repair products in case my skin acts up" } ] },
    { q: { zh: "早上发现下巴冒了一颗新痘，你会？", en: "You wake up with a new spot on your chin. You…" }, a: [
      { p: "FIX", zh: "当天就点上祛痘产品，还会再加一两样针对性产品", en: "Treat it right away, and add one or two targeted products" },
      { p: "SCI", zh: "先回想最近换过的产品、作息和饮食，再决定怎么处理", en: "Think back over recent product, sleep and diet changes before deciding" },
      { p: "MIN", zh: "不加任何新产品，护肤照常", en: "Add nothing new and keep my routine as usual" },
      { p: "EXP", zh: "买一款没用过的祛痘产品试试", en: "Buy a spot treatment I haven't tried before" } ] },
    { q: { zh: "一瓶不便宜的精华，用了两周还没看到变化，你会？", en: "A pricey serum, two weeks in, no visible change. You…" }, a: [
      { p: "SCI", zh: "查浓度和用法，确认自己有没有用对", en: "Check the concentration and whether I'm using it right" },
      { p: "RIT", zh: "继续用，我更在意它用起来的感觉", en: "Keep using it — I care more about how it feels" },
      { p: "EXP", zh: "停掉，买一款新的试试", en: "Stop and buy a different one to try" },
      { p: "COL", zh: "先放回柜子，改用柜子里别的产品", en: "Put it back and switch to something already on my shelf" } ] },
    { q: { zh: "晚上护肤，你通常花多长时间？", en: "How long does your evening routine usually take?" }, a: [
      { p: "FREE", zh: "2 分钟以内", en: "Under 2 minutes" },
      { p: "MIN", zh: "5 分钟左右，固定的几步", en: "About 5 minutes, the same few steps" },
      { p: "HYD", zh: "10 分钟左右，大部分时间在一层层叠保湿", en: "About 10 minutes, mostly layering moisture" },
      { p: "RIT", zh: "15 分钟以上，会配合按摩或香氛慢慢做", en: "15 minutes or more, with massage or scent" } ] },
    { q: { zh: "你的护肤柜里，数量最多的是哪一类？", en: "What's the biggest category on your skincare shelf?" }, a: [
      { p: "HYD", zh: "保湿类：化妆水、精华、面霜、面膜", en: "Hydration: toners, serums, creams, masks" },
      { p: "SCI", zh: "功效类：A 醇、酸类、维 C 等活性成分", en: "Actives: retinoids, acids, vitamin C" },
      { p: "FIX", zh: "问题处理类：祛痘、修护、舒缓", en: "Problem-solvers: spot, repair and soothing products" },
      { p: "RIT", zh: "体验类：香氛、按摩油、美容工具", en: "Experience: scents, massage oils, beauty tools" } ] },
    { q: { zh: "买护肤品时，最能让你下单的是？", en: "When you buy skincare, what makes you hit “buy”?" }, a: [
      { p: "SCI", zh: "成分和浓度标得清清楚楚", en: "Clearly listed ingredients and concentrations" },
      { p: "EXP", zh: "刚上市的新品或新技术", en: "New launches and new technology" },
      { p: "COL", zh: "限定包装或套装", en: "Limited editions and sets" },
      { p: "RIT", zh: "质地、香味和使用感受", en: "Texture, scent and how it feels" } ] },
    { q: { zh: "朋友问你护肤建议，你通常会？", en: "A friend asks you for skincare advice. You usually…" }, a: [
      { p: "SCI", zh: "先问清她的肤质，再告诉她该找哪类成分", en: "Ask about her skin, then tell her which ingredients to look for" },
      { p: "EXP", zh: "推荐你最近在用、觉得不错的新品", en: "Recommend something new I've been liking" },
      { p: "HYD", zh: "先让她把保湿做足", en: "Tell her to get her moisture right first" },
      { p: "COL", zh: "直接送她一瓶你多囤的产品", en: "Give her a spare from my stash" } ] },
    { q: { zh: "换季时皮肤突然又干又痒、有点泛红，你会？", en: "The season changes and your skin turns dry, itchy and a little red. You…" }, a: [
      { p: "FIX", zh: "把手上的修护产品都用上，想尽快恢复", en: "Use every repair product I have to fix it fast" },
      { p: "HYD", zh: "加强保湿：多叠一层面霜，多敷几次面膜", en: "Up the moisture: an extra layer of cream, more masks" },
      { p: "MIN", zh: "停掉刺激性产品，只留最温和的几样", en: "Stop anything harsh and keep only the gentlest few" },
      { p: "FREE", zh: "不特别处理，等天气稳定下来", en: "Leave it and wait for the weather to settle" } ] },
    { q: { zh: "一个月里，你的护肤步骤大概会变几次？", en: "In a typical month, how often does your routine change?" }, a: [
      { p: "MIN", zh: "基本不变，用完同款再回购", en: "Rarely — I rebuy the same products" },
      { p: "COL", zh: "经常变，柜子里同时开着好几瓶轮着用", en: "Often — I rotate between several open products" },
      { p: "FIX", zh: "平时不变，皮肤出状况时会大改", en: "Steady, until my skin acts up — then I overhaul it" },
      { p: "FREE", zh: "没有固定步骤，想起来才涂", en: "No set routine — I apply things when I remember" } ] },
    { q: { zh: "你觉得好皮肤最主要靠什么？", en: "What does good skin mostly come down to?" }, a: [
      { p: "FIX", zh: "出现问题及时处理", en: "Treating problems early" },
      { p: "HYD", zh: "把保湿做足", en: "Getting moisture right" },
      { p: "RIT", zh: "享受护理的过程，很容易坚持下去", en: "Enjoying the process, so it's easy to keep up" },
      { p: "FREE", zh: "睡眠和饮食，护肤品其次", en: "Sleep and diet first; products second" } ] }
  ],
  /* 肌肤基础 7 题：接在人格题后面，不计入人格；按顺序显示，选项不打乱。
     v = 这个选项代表的值（后台标签）。只问看得到的情况，不做诊断。 */
  basics: [
    { key: "oil1", q: { zh: "洁面后 30 分钟内不涂任何产品，你的皮肤通常？", en: "After cleansing, with nothing applied for 30 minutes, your skin usually feels…" }, a: [
      { v: "dry", zh: "全脸紧绷或发干", en: "Tight or dry all over" },
      { v: "combo", zh: "两颊偏干，T 区出油", en: "Dry on the cheeks, oily in the T-zone" },
      { v: "oily", zh: "全脸明显出油", en: "Noticeably oily all over" },
      { v: "normal", zh: "不干也不油", en: "Neither dry nor oily" } ] },
    { key: "oil2", q: { zh: "白天不补涂任何产品，到下午时你的脸通常？", en: "By the afternoon, without touching up, your face usually…" }, a: [
      { v: "dry", zh: "仍然紧绷，或有起皮", en: "Still feels tight, or flaky in places" },
      { v: "combo", zh: "两颊正常，额头和鼻子发亮", en: "Cheeks are fine, forehead and nose look shiny" },
      { v: "oily", zh: "全脸发亮，吸油纸能吸出油", en: "Shiny all over — blotting paper picks up oil" },
      { v: "normal", zh: "舒适，略有光泽", en: "Comfortable, with a slight glow" } ] },
    { key: "react", q: { zh: "用新的护肤品时，出现刺痛、发红或发痒的情况？", en: "When you start a new skincare product, how often do you get stinging, redness or itching?" }, a: [
      { v: 0, zh: "几乎没有", en: "Almost never" },
      { v: 1, zh: "偶尔，少数产品会", en: "Sometimes, with a few products" },
      { v: 2, zh: "经常，大多数新产品都会", en: "Often, with most new products" } ] },
    { key: "flush", q: { zh: "脸颊是否容易泛红（如遇冷热、运动、喝热饮后），而且要很久才退？", en: "Do your cheeks flush easily (with heat, cold, exercise or hot drinks) and stay red for a long time?" }, a: [
      { v: 0, zh: "不会", en: "No" },
      { v: 1, zh: "偶尔", en: "Sometimes" },
      { v: 2, zh: "经常", en: "Often" } ] },
    { key: "acne", q: { zh: "过去 3 个月，你冒痘的频率？", en: "Over the past 3 months, how often have you had breakouts?" }, a: [
      { v: 0, zh: "几乎不长", en: "Rarely" },
      { v: 1, zh: "每月几颗，比如生理期前后", en: "A few a month, e.g. around my period" },
      { v: 2, zh: "每周都有新的", en: "New ones every week" } ] },
    { key: "spf", q: { zh: "你多久涂一次防晒？", en: "How often do you wear sunscreen?" }, a: [
      { v: 2, zh: "每天都涂", en: "Every day" },
      { v: 1, zh: "只在出门或晴天涂", en: "Only when I go out or it's sunny" },
      { v: 0, zh: "很少涂", en: "Rarely" } ] },
    { key: "actives", q: { zh: "你现在用 A 醇或酸类产品的频率？", en: "How often do you currently use retinoids or acids?" }, a: [
      { v: "none", zh: "不用", en: "I don't" },
      { v: "low", zh: "每周 1–2 次", en: "1–2 times a week" },
      { v: "high", zh: "每周 3 次以上", en: "3 or more times a week" },
      { v: "unsure", zh: "不确定自己的产品里有没有", en: "Not sure if my products contain them" } ] }
  ],
  skinLabels: {
    skin: { dry: { zh: "偏干", en: "dry" }, combo: { zh: "混合", en: "combination" }, oily: { zh: "偏油", en: "oily" }, normal: { zh: "中性", en: "balanced" } },
    sens: { none: { zh: "耐受正常", en: "not sensitive" }, mild: { zh: "轻度敏感", en: "mildly sensitive" }, moderate: { zh: "敏感", en: "sensitive" } }
  },
  next: {
    kit:   { zh: { t: "领取《28 天居家护肤整理手册》", d: "一份帮你看清护肤柜、规划步骤、记录皮肤变化的小工具。私信我们“手册”即可领取。" },
             en: { t: "Get the 28-Day Skincare Reset Kit", d: "A small toolkit to sort your shelf, plan your steps and track your skin. Message us “kit” to get it." }, kind: "dm" },
    shelf: { zh: { t: "Shelf Edit 护肤柜整理", d: "把你现有的护肤品交给护理师逐件查看：哪些保留、哪些重复、怎么搭配。" },
             en: { t: "Shelf Edit", d: "Have an esthetician go through every product you own — what to keep, what doubles up, and how to pair them." }, url: "https://theonea.ca/#membership" },
    check: { zh: { t: "Shelf Edit 护肤搭配提醒", d: "上传你的护肤品和成分表，系统先标出需要注意的搭配，护理师再给你具体建议。" },
             en: { t: "Shelf Edit compatibility check", d: "Upload your products and ingredient lists — the system flags pairings to watch, then an esthetician advises you." }, url: "https://theonea.ca/#membership" },
    visit: { zh: { t: "预约第一次面诊", d: "皮肤不稳定的时候，先让专业的人帮你看清楚，再决定加什么、减什么。" },
             en: { t: "Book a first visit", d: "When your skin is unsettled, let a professional take a look before you add or remove anything." }, url: "https://theonea.ca/book/" },
    menu:  { zh: { t: "THE ONEA 护理菜单", d: "慢下来的面部护理：专业评估、细致手法，和一段真正属于你的时间。" },
             en: { t: "THE ONEA treatment menu", d: "Slow facials: a professional assessment, careful technique and time that's truly yours." }, url: "https://theonea.ca/menu/" }
  }
};

/* ---------- 计分（网站和 app 共用） ---------- */
(function (D) {
  // answers：每道人格题选了哪个选项（选项在 a 里的下标）
  D.scorePersonality = function (answers) {
    const s = {}, core = {};
    D.order.forEach(k => { s[k] = 0; core[k] = 0; });
    D.questions.forEach((q, qi) => { const o = q.a[answers[qi]]; if (!o) return; s[o.p]++; if (q.core) core[o.p]++; });
    const ranked = D.order.slice().sort((a, b) => (s[b] - s[a]) || (core[b] - core[a]));
    const [a, b] = ranked;
    const dual = s[a] === s[b] && core[a] === core[b];
    const second = !dual && s[b] >= s[a] - 1 && s[b] >= 2 ? b : null;   // 副人格：只在分数接近时显示
    return { main: a, other: dual ? b : second, dual, scores: s };
  };
  // basicAnswers：每道肌肤基础题选了哪个选项（下标）
  D.skinResult = function (basicAnswers) {
    const v = {};
    D.basics.forEach((q, i) => { const o = q.a[basicAnswers[i]]; v[q.key] = o ? o.v : null; });
    const a = v.oil1, b = v.oil2;
    let skin = null;
    if (a && b) {
      if (a === b) skin = a;
      else if (a === "combo" || b === "combo") skin = "combo";
      else if ((a === "dry" && b === "oily") || (a === "oily" && b === "dry")) skin = "combo";
      else skin = a === "normal" ? b : a;   // 偏干 + 中性 = 偏干；偏油 + 中性 = 偏油
    } else skin = a || b || null;
    const r = Math.max(Number(v.react) || 0, Number(v.flush) || 0);
    const sens = v.react == null && v.flush == null ? null : r >= 2 ? "moderate" : r === 1 ? "mild" : "none";
    return { skin, sens, flush: v.flush, acne: v.acne, spf: v.spf, actives: v.actives };
  };
  D.skinLine = function (r, lang) {
    if (!r || !r.skin) return "";
    const S = D.skinLabels, en = lang === "en";
    const parts = [S.skin[r.skin], r.sens ? S.sens[r.sens] : null].filter(Boolean).map(x => en ? x.en : x.zh);
    return parts.join(" · ");
  };
})(window.SKIN_P);
