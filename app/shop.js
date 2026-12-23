/* THE ONEA — 产品订购（客人端）：选产品 → 下单 → EMT → 到店自取
   用到 index.html 里的全局：$, client, lang, esc, toast, creds, store, DB, CFG, L, showView, skin16, PRESETS；数据在 shop.sql */
(function () {
  const W = {
    zh: {
      title: "护肤产品", sub: "修丽可 · POLA", pend: "{n} 个订单待付款", ready: "有产品到店了，可以来取", back: "← 返回工作室",
      lead: "在这里下单，EMT 付款，产品到店后通知你来取。", mine: "我的订单", all: "全部", recT: "为你推荐", recS: "根据你的皮肤档案挑选：{a}。拿不准的话，先问问我们再下单。", recMore: "了解更多产品 →", recWarn: "你的档案里写了要避开：{a}。成分请先和我们确认再下单。", why: "适合：{a}", cart: "购物车 · {n} 件 · {a}",
      add: "加入购物车", less: "减少", more: "增加", shade: "色号", shadePh: "想要的色号", bar: "{n} 件 · {a}", see: "去购物车",
      coT: "购物车", total: "合计（加元）", note: "备注（可不填）· 需要邮寄请写在这里", place: "提交订单", placing: "正在提交…", keep: "继续选购", empty: "购物车是空的。",
      cList: "修丽可 · 加拿大官网价", cTax: "官网含税价（{a}%）", cOff: "会员优惠 {a}%", cSc: "修丽可小计", cPola: "POLA 小计", cNote: "总价按官网含税价计算，The ONEA 不另外收 HST。", net: "总价 {a}", netM: "会员价 {a}", yen: "按今日汇率 {a}", cYen: "POLA · 日本零售价", cFx: "汇率（下单时锁定）", cFxV: "1 加元 = {a} 日元", cMk: "代购费用 {a}%", join: "会员买修丽可享 {p}% 优惠，这单可以省 {a}。了解会员 →",
      r1: "收到付款后才开始订货。", r2: "48 小时内没有付款，订单会自动取消。", r3p: "POLA 从日本订货，海关时长不固定，约 3–4 周到店，请您耐心等待。", r3s: "修丽可约 1–2 周到店，到店后会通知你。",
      r4: "工作室自取。邮寄需另付邮费。", r5: "取货请先约时间，或下次护理时一起拿。", rT: "下单前请看",
      payT: "请用 EMT 付款", payTo: "收款邮箱", payMsg: "转账备注", payAmt: "金额", payBy: "请在 {a} 前付款", copy: "复制", copied: "已复制", payAlt: "不方便用 EMT？请微信联系我们。",
      s_pending: "待付款", s_paid: "已付款，准备订货", s_ordered: "已订货，等待到店", s_arrived: "已到店，可以来取", s_picked: "已取货", s_cancelled: "已取消", s_expired: "超过 48 小时未付款，已取消",
      cancel: "取消订单", cancelAsk: "确定取消这个订单吗？如果已经转账，请不要取消，直接联系我们。", cancelled: "订单已取消", noOrders: "还没有订单。", okT: "订单已提交", recH: "订单记录", d_created_at: "下单", d_paid_at: "已收到付款", d_ordered_at: "已订货", d_arrived_at: "到店", d_picked_at: "取货", d_cancelled_at: "取消",
      pm: { "e-Transfer": "EMT", "微信": "微信", "支付宝": "支付宝", "现金": "现金", "其他": "其他方式" },
      e_price_changed: "价格有更新，已刷新，请再确认一次", e_unavailable: "有产品暂时不能订了，已从订单里移除", e_too_many: "你有 3 个订单还没付款，请先处理", e_shade: "请填写色号", e_x: "提交失败，请稍后再试", max: "每款最多 9 件",
      cats: { clean: "卸妆洁面", toner: "化妆水", serum: "精华", retinol: "视黄醇", eye: "眼部", moist: "乳液面霜", mask: "面膜按摩", sun: "防晒", lip: "唇部", base: "底妆", set: "套盒", hand: "护手霜", hair: "头发护理", inner: "内服" }
    },
    en: {
      title: "Skincare products", sub: "SkinCeuticals · POLA", pend: "{n} order(s) awaiting payment", ready: "Your order is ready for pickup", back: "← Back to Studio",
      lead: "Order here, pay by e-Transfer, and we'll let you know when it's ready to pick up.", mine: "My orders", all: "All", recT: "Picked for your skin", recS: "Chosen from your skin profile: {a}. Not sure? Ask us before ordering.", recMore: "Explore more products →", recWarn: "Your profile says to avoid: {a}. Please check ingredients with us before ordering.", why: "Good for: {a}", cart: "Cart · {n} item(s) · {a}",
      add: "Add to cart", less: "Less", more: "More", shade: "Shade", shadePh: "Shade you'd like", bar: "{n} item(s) · {a}", see: "View cart",
      coT: "Your cart", total: "Total (CAD)", note: "Note (optional) · Tell us here if you'd like it shipped", place: "Place order", placing: "Placing…", keep: "Keep shopping", empty: "Your cart is empty.",
      cList: "SkinCeuticals · Canadian site price", cTax: "Site price with {a}% tax", cOff: "Member discount {a}%", cSc: "SkinCeuticals subtotal", cPola: "POLA subtotal", cNote: "Total is based on the official site's after-tax price. The ONEA doesn't charge HST on top.", net: "Total {a}", netM: "Member price {a}", yen: "{a} at today's rate", cYen: "POLA · Japan retail price", cFx: "Exchange rate (set when you order)", cFxV: "1 CAD = {a} JPY", cMk: "Sourcing fee {a}%", join: "Members get {p}% off SkinCeuticals. You'd save {a} on this order. About membership →",
      r1: "We order your products once payment is received.", r2: "Unpaid orders are cancelled automatically after 48 hours.", r3p: "POLA is ordered from Japan. Customs times vary, so please allow about 3–4 weeks. Thank you for your patience.", r3s: "SkinCeuticals takes about 1–2 weeks. We'll let you know when it arrives.",
      r4: "Pick up at the studio. Shipping is available for an extra postage fee.", r5: "Please arrange a pickup time first, or collect it at your next treatment.", rT: "Before you order",
      payT: "Please pay by e-Transfer", payTo: "Send to", payMsg: "Message", payAmt: "Amount", payBy: "Please pay by {a}", copy: "Copy", copied: "Copied", payAlt: "Can't use e-Transfer? Email us at hello@theonea.ca.",
      s_pending: "Awaiting payment", s_paid: "Paid, preparing to order", s_ordered: "Ordered, on its way to the studio", s_arrived: "Ready for pickup", s_picked: "Picked up", s_cancelled: "Cancelled", s_expired: "Not paid within 48 hours, cancelled",
      cancel: "Cancel order", cancelAsk: "Cancel this order? If you've already sent the e-Transfer, please contact us instead.", cancelled: "Order cancelled", noOrders: "No orders yet.", okT: "Order placed", recH: "Order record", d_created_at: "Placed", d_paid_at: "Payment received", d_ordered_at: "Ordered", d_arrived_at: "Arrived at studio", d_picked_at: "Picked up", d_cancelled_at: "Cancelled",
      pm: { "e-Transfer": "e-Transfer", "微信": "WeChat Pay", "支付宝": "Alipay", "现金": "Cash", "其他": "Other" },
      e_price_changed: "Prices were updated. Please check your order again", e_unavailable: "An item is no longer available and was removed", e_too_many: "You have 3 unpaid orders. Please take care of those first", e_shade: "Please enter a shade", e_x: "Couldn't place the order. Please try again later", max: "Up to 9 of each",
      cats: { clean: "Cleansers", toner: "Toners", serum: "Serums", retinol: "Retinol", eye: "Eyes", moist: "Moisturizers", mask: "Masks", sun: "Sunscreen", lip: "Lips", base: "Base makeup", set: "Sets", hand: "Hand care", hair: "Hair care", inner: "Supplements" }
    }
  };
  const w = (k, v = {}) => (W[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const BR = { sc: { zh: "修丽可", en: "SkinCeuticals" }, pola: { zh: "POLA", en: "POLA" } };
  const money = c => "$" + (c / 100).toFixed(c % 100 ? 2 : 0);
  const when = iso => new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-CA", { timeZone: "America/Toronto", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
  const css = document.createElement("style");
  css.textContent = `
  #shop-link a{border-bottom:1px solid var(--line)}
  .shtabs{display:flex;gap:8px;overflow-x:auto;padding:2px 0;scrollbar-width:none}.shtabs::-webkit-scrollbar{display:none}
  .shtabs button{flex:none;min-height:40px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:8px 15px;font:inherit;font-size:13px;cursor:pointer}
  .shtabs button.on{background:var(--deep,var(--ink));border-color:var(--deep,var(--ink));color:#FBF8F2}
  .shp{display:grid;grid-template-columns:72px minmax(0,1fr);gap:14px;padding:14px 0;border-bottom:1px solid var(--line)}.shp:last-child{border-bottom:0}
  .shp .im{width:72px;height:72px;border-radius:12px;border:1px solid var(--line);background:#fff;display:grid;place-items:center;overflow:hidden;font-family:var(--serif-en);font-size:19px;color:var(--accent)}.shp .im.x{background:var(--sand-soft)}
  .shp img{width:100%;height:100%;object-fit:contain}.shp .n{font-size:14.5px;line-height:1.5}.shp small{display:block;font-size:12px;color:var(--muted);line-height:1.6}
  .shp .b{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:6px}.shp .b b{font-family:var(--serif-en);font-weight:500;font-size:19px}
  .shq{display:flex;align-items:center;gap:4px}.shq button{min-width:40px;height:40px;border-radius:999px;border:1px solid var(--sand);background:none;font:inherit;font-size:13px;color:var(--ink);cursor:pointer;padding:0 14px}.shq.on button{padding:0;font-size:17px}.shq span{min-width:22px;text-align:center;font-size:14px}
  .shbar{position:sticky;bottom:calc(76px + env(safe-area-inset-bottom));z-index:4;margin-top:14px}.shbar button{box-shadow:0 10px 26px -12px rgba(30,30,30,.5);min-height:50px;justify-content:space-between;padding:12px 20px}
  .shline{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:9px 0;border-bottom:1px solid var(--line);line-height:1.5}.shline small{display:block;color:var(--muted);font-size:12px}
  .shsum{display:flex;justify-content:space-between;gap:12px;font-size:13px;color:var(--muted);padding:4px 0}.shsum.b{color:var(--ink)}
  .shtot{display:flex;justify-content:space-between;align-items:baseline;padding:14px 0 4px}.shtot b{font-family:var(--serif-en);font-weight:500;font-size:26px}
  .shr{padding-left:18px;font-size:13px;line-height:1.8;color:#4b463e}
  .shpay{border:1px solid var(--accent);border-radius:14px;padding:14px;margin-top:12px}.shpay .r{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13.5px;padding:5px 0}.shpay .r span{color:var(--muted);flex:none}.shpay .r b{font-weight:500;overflow-wrap:anywhere;text-align:right}
  .shpay .cp{border:0;background:none;font:inherit;font-size:12.5px;text-decoration:underline;color:var(--ink);cursor:pointer;padding:9px 0 9px 8px}`;
  document.head.appendChild(css);

  let data = null, brand = "sc", cat = "", page = "list", busy = false, note = "", cart = {};
  const loadCart = () => { cart = store.get("cart", null) || {}; };
  const saveCart = () => store.set("cart", cart);
  const prod = id => (data && data.products || []).find(p => p.id === id);
  const lines = () => Object.entries(cart).map(([id, c]) => ({ p: prod(id), q: c.q, shade: c.shade || "" })).filter(x => x.p && x.q > 0);
  // 和 shop.sql 用同一个公式：官网价合计 ×（1 + 税%），会员再 ×（1 − 优惠%）
  const scNet = (c, off = data.sc.off) => Math.round(c * (100 + data.sc.tax) * (100 - off) / 10000);
  const calc = () => { const f = b => lines().filter(x => x.p.brand === b).reduce((a, x) => a + x.p.price * x.q, 0), l = f("sc"); return { sc_list: l, tax: data.sc.tax, off: data.sc.off, sc: scNet(l), pola: f("pola"), jpy: lines().reduce((a, x) => a + (x.p.jpy || 0) * x.q, 0), per: data.fx.per, mk: data.fx.mk }; };
  const yen = y => "¥" + Number(y).toLocaleString("en-CA");
  const total = () => { const c = calc(); return c.sc + c.pola; };
  const sums = c => { const r = (l, v, m) => `<div class="shsum ${m || ""}"><span>${l}</span><span>${v}</span></div>`, t2 = Math.round(c.sc_list * (100 + c.tax) / 100);
    return (c.sc_list ? r(w("cList"), money(c.sc_list)) + (c.tax ? r(w("cTax", { a: c.tax }), money(t2)) : "") + (c.off ? r(w("cOff", { a: c.off }), "−" + money(t2 - c.sc)) : "") + r(w("cSc"), money(c.sc), "b") : "") + (c.pola ? (c.jpy ? r(w("cYen"), yen(c.jpy)) + r(w("cFx"), w("cFxV", { a: +Number(c.per).toFixed(2) })) + (+c.mk ? r(w("cMk", { a: +c.mk }), "") : "") : "") + r(w("cPola"), money(c.pola), "b") : "") + (c.sc_list && c.tax ? `<p class="sub" style="font-size:12px;margin-top:4px">${w("cNote", { a: c.tax })}</p>` : ""); };
  const count = () => lines().reduce((a, x) => a + x.q, 0);
  const nm = x => esc(lang === "zh" ? x.zh : x.en);
  const visible = () => !!(data && (data.products.length || data.orders.length));

  async function load() {
    loadCart();
    const s = creds(), r = await DB.shopGet(s.phone, s.code).catch(() => null);
    if (!client || !r || !r.ok) return;
    data = r;
    if (!data.products.some(p => p.brand === brand)) brand = (data.products[0] || {}).brand || "sc";
    Object.keys(cart).forEach(id => { if (!prod(id)) delete cart[id]; }); saveCart();
    refresh();
  }
  function refresh() { render(); const st = $("#shop-link"); if (st) st.innerHTML = link(); const rc = $("#shop-rec"); if (rc) rc.innerHTML = rec(); }

  /* ---------- 入口：工作室列表 + 我的肌肤推荐 ---------- */
  function link() {
    if (!visible()) return "";
    const n = data.orders.filter(o => o.status === "pending").length, r = data.orders.some(o => o.status === "arrived");
    return `<a href="#" data-goshop><div>${w("title")}<small>${r ? w("ready") : n ? w("pend", { n }) : w("sub")}</small></div><span class="arrow">→</span></a>`;
  }
  /* 推荐：16 型检测（没有就用肤质 + 敏感程度）加上档案里的皮肤关注；要避开的成分不推荐 */
  const FROM = { barrier: "S", redness: "S", dehydration: "D", oil: "O", acne: "O", pores: "O", blackheads: "O", dullness: "P", pigment: "P", lines: "W", firmness: "W" };
  const AX = { O: { zh: "油性", en: "Oily skin" }, D: { zh: "干性", en: "Dry skin" }, S: { zh: "敏感", en: "Sensitive skin" }, R: { zh: "耐受", en: "Resilient skin" }, P: { zh: "肤色不均", en: "Uneven tone" }, N: { zh: "非色素", en: "Even tone" }, W: { zh: "细纹", en: "Fine lines" }, T: { zh: "紧致", en: "Firm skin" } };
  const HAS = [["retinoid", /retinol|tripeptide-r/], ["vitc", /ferulic|phloretin|silymarin|serum-10/], ["bha", /lha|silymarin|simply-clean|cell-cycle|clay|equalizing/], ["aha", /lha|simply-clean|cell-cycle|retexturing|equalizing|phyto-a-/], ["scrub", /scrub/]];
  function skin() {
    const d = (client && client.data) || {}, c = [...(d.checks || [])].filter(x => x && x.type && skin16(x.type)).sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
    let k = c ? skin16(c.type).code : "";
    if (!k) k = (/dry/.test(d.skinType || "") ? "D" : /oily/.test(d.skinType || "") ? "O" : "") + (["mild", "moderate", "high"].includes(d.sensitivity) ? "S" : "");
    const keys = (d.concerns || []).filter(x => typeof x === "string" && FROM[x]), avoid = (d.avoid || []).filter(x => typeof x === "string");
    return { k, code: c ? k : "", keys, avoid, all: k + keys.map(x => FROM[x]).join("") + (["moderate", "high"].includes(d.sensitivity) ? "S" : "") };
  }
  const why = (p, s) => [...p.fit].filter(c => s.all.includes(c)).map(c => AX[c][lang]).join(lang === "zh" ? "、" : ", ");   // 只写肤质，不写功效
  function picks(s) {   // 洁面、精华 ×2、面霜、防晒各选最合适的；第二支精华优先照顾第一支没顾到的关注
    if (!data || !s.all) return [];
    const bad = HAS.filter(([k]) => s.avoid.includes(k)).map(x => x[1]);
    const ok = data.products.filter(p => p.fit && ![...p.avoid].some(c => s.all.includes(c)) && !bad.some(r => r.test(p.id)))
      .map(p => ({ p, n: [...p.fit].filter(c => s.k.includes(c)).length + 1.5 * s.keys.filter(x => p.fit.includes(FROM[x])).length }))
      .filter(x => x.n > 0).sort((a, b) => b.n - a.n || a.p.fit.length - b.p.fit.length);
    const want = [...new Set(s.keys.map(x => FROM[x]))];
    return ["clean", "serum", "serum", "moist", "sun"].reduce((out, c) => {
      const l = ok.filter(y => y.p.cat === c && !out.includes(y.p)), one = out.find(p => p.cat === c), left = one ? want.filter(f => !one.fit.includes(f)) : [];
      const x = l.find(y => left.some(f => y.p.fit.includes(f))) || l[0]; if (x) out.push(x.p); return out; }, []);
  }
  function rec() {
    const s = skin(), l = picks(s); if (!l.length) return data && data.products.length ? `<section><div class="card list"><a href="#" data-goshop="list"><div>${w("title")}<small>${w("sub")}</small></div><span class="arrow">→</span></a></div></section>` : "";
    const sep = lang === "zh" ? "、" : ", ", desc = [s.code || [...s.k].map(c => AX[c][lang]).join(sep), ...s.keys.map(x => L(PRESETS.concerns[x]))].filter(Boolean).slice(0, 5).join(sep);
    const warn = s.avoid.filter(x => ["fragrance", "oils", "alcohol", "aha", "bha", "retinoid", "vitc"].includes(x)).map(x => L(PRESETS.avoid[x])).join(sep);
    return `<section><div class="sec-head"><h2>${w("recT")}</h2><span class="eyebrow dup">For your skin</span></div><div class="card"><p class="sub">${w("recS", { a: esc(desc) })}</p>${warn ? `<p class="up-note">${w("recWarn", { a: esc(warn) })}</p>` : ""}${l.map(p => row(p, why(p, s))).join("")}
      <div style="display:grid;gap:10px;margin-top:12px">${count() ? `<button type="button" class="btn solid full" data-goshop="check">${w("cart", { n: count(), a: money(total()) })}</button>` : ""}<button type="button" class="btn ghost full" data-goshop="list">${w("recMore")}</button></div></div></section>`;
  }

  /* ---------- 产品页 ---------- */
  const qty = p => { const q = (cart[p.id] || {}).q || 0;
    return q ? `<div class="shq on"><button type="button" data-shq="-1" data-id="${esc(p.id)}" aria-label="${w("less")}">−</button><span aria-live="polite">${q}</span><button type="button" data-shq="1" data-id="${esc(p.id)}" aria-label="${w("more")}">+</button></div>`
      : `<div class="shq"><button type="button" data-shq="1" data-id="${esc(p.id)}">${w("add")}</button></div>`; };
  const row = (p, y) => `<div class="shp"><div class="im ${p.img ? "" : "x"}">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : p.brand === "sc" ? "SC" : "P"}</div><div>
      <div class="n">${nm(p)}</div><small>${lang === "zh" ? esc(p.en) + (p.size ? " · " : "") : ""}${esc(p.size)}</small>${y ? `<small style="color:var(--ink)">${w("why", { a: esc(y) })}</small>` : ""}${L(p.note) ? `<small style="color:#7A5A3A">${esc(L(p.note))}</small>` : ""}
      <div class="b"><div><b>${p.jpy ? yen(p.jpy) : money(p.price)}</b>${p.jpy ? `<small>${w("yen", { a: money(p.price) })}</small>` : ""}${p.brand === "sc" ? `<small>${w(data.sc.member ? "netM" : "net", { a: money(scNet(p.price)) })}</small>${!data.sc.member && data.sc.moff ? `<small><a href="#" data-gorules style="color:var(--ink)">${w("netM", { a: money(scNet(p.price, data.sc.moff)) })}</a></small>` : ""}` : ""}</div>${qty(p)}</div>
      ${p.shades && cart[p.id] ? `<div class="field" style="margin:8px 0 0"><input data-shade="${esc(p.id)}" maxlength="40" aria-label="${w("shade")}" placeholder="${w("shadePh")}" value="${esc(cart[p.id].shade || "")}"></div>` : ""}</div></div>`;
  const oLine = i => `<div class="shline"><div>${nm(i)}${i.shade ? ` · ${esc(i.shade)}` : ""}<small>${esc(i.size || "")}${i.size ? "&ensp;" : ""}× ${i.q}</small></div><span>${i.jpy ? yen(i.jpy * i.q) : money(i.price * i.q)}</span></div>`;
  const full = iso => new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-CA", { timeZone: "America/Toronto", year: "numeric", month: "short", day: "numeric" }).format(new Date(iso));
  const record = o => o.status === "pending" ? "" : `<div style="border-top:1px solid var(--line);margin-top:10px;padding-top:10px"><div class="shsum b"><span>${w("recH")}</span><span></span></div>${["created_at", "paid_at", "ordered_at", "arrived_at", "picked_at", "cancelled_at"].filter(k => o[k]).map(k => `<div class="shsum"><span>${w("d_" + k)}${k === "paid_at" && o.pay_method ? ` · ${esc(W[lang].pm[o.pay_method] || o.pay_method)}` : ""}</span><span>${full(o[k])}</span></div>`).join("")}${o.note ? `<div class="shsum"><span>${esc(o.note)}</span></div>` : ""}</div>`;
  function order(o) {
    const st = o.status === "cancelled" && o.by === "expired" ? "s_expired" : "s_" + o.status;
    const pay = o.status === "pending" ? `<div class="shpay"><b style="font-weight:500">${w("payT")}</b>
      <div class="r"><span>${w("payAmt")}</span><b>${money(o.total)} CAD</b></div>
      <div class="r"><span>${w("payTo")}</span><b>${esc(CFG.emtEmail || "")}<button type="button" class="cp" data-shcp="${esc(CFG.emtEmail || "")}">${w("copy")}</button></b></div>
      <div class="r"><span>${w("payMsg")}</span><b>${esc(o.no)}<button type="button" class="cp" data-shcp="${esc(o.no)}">${w("copy")}</button></b></div>
      <p class="up-note">${w("payBy", { a: when(o.expires_at) })}${lang === "zh" ? "。" : ". "}${w("payAlt")}</p>
      <button type="button" class="cp" style="padding-left:0;color:var(--muted)" data-shx="${esc(o.id)}">${w("cancel")}</button></div>` : "";
    return `<div class="card" style="margin-bottom:12px" id="so-${esc(o.id)}"><div class="gord" style="padding:0 0 8px"><div class="r1"><span>${esc(o.no)}</span><b>${money(o.total)}</b></div>
      <span class="st ${o.status === "pending" ? "req" : o.status === "arrived" ? "sent" : o.status === "cancelled" ? "x" : ""}">${w(st)}</span><small>${when(o.created_at)}</small></div>
      ${o.items.map(oLine).join("")}${o.calc && o.status !== "cancelled" ? `<div style="padding:8px 0 0">${sums(o.calc)}</div>` : ""}${o.status === "arrived" ? `<p class="up-note">${w("r5")}</p>` : ""}${record(o)}${pay}</div>`;
  }
  const rules = () => { const b = new Set(lines().map(x => x.p.brand)), all = !b.size;
    return ["r1", "r2", ...(all || b.has("pola") ? ["r3p"] : []), ...(all || b.has("sc") ? ["r3s"] : []), "r4", "r5"].map(k => `<li>${w(k)}</li>`).join(""); };
  function render() {
    const box = $("#v-shop"); if (!box || !client || !data) return;
    const brands = ["sc", "pola"].filter(b => data.products.some(p => p.brand === b));
    if (page === "list" && !brands.length) page = "orders";
    const head = `<a href="#" class="mpback" data-gostudio>${w("back")}</a><div class="eyebrow">Shop</div><h1>${w("title")}</h1><p class="sub">${w("lead")}</p>`;
    if (page === "check") {
      const ls = lines();
      box.innerHTML = `${head}<section><div class="sec-head"><h2>${w("coT")}</h2></div><div class="card">${ls.length ? `${ls.map(x => row(x.p)).join("")}<div style="border-top:1px solid var(--line);padding-top:12px">${sums(calc())}${!data.sc.member && data.sc.moff && calc().sc_list ? `<p class="up-note"><a href="#" data-gorules style="color:inherit">${w("join", { p: data.sc.moff, a: money(calc().sc - scNet(calc().sc_list, data.sc.moff)) })}</a></p>` : ""}</div>
        <div class="shtot"><span>${w("total")}</span><b>${money(total())}</b></div>
        <div class="field" style="margin:14px 0 0"><label for="sh-note">${w("note")}</label><textarea id="sh-note" maxlength="300">${esc(note)}</textarea></div>` : `<p class="sub">${w("empty")}</p>`}</div></section>
        ${ls.length ? `<section><div class="sec-head"><h2>${w("rT")}</h2></div><ul class="shr">${rules()}</ul></section>` : ""}
        <section style="display:grid;gap:10px">${ls.length ? `<button type="button" class="btn solid full" id="sh-go" ${busy ? "disabled" : ""}>${busy ? w("placing") : `${w("place")} · ${money(total())}`}</button>` : ""}<button type="button" class="btn ghost full" data-shpage="list">${w("keep")}</button></section>`;
      return;
    }
    const tabs = `<section><div class="shtabs">${brands.map(b => `<button type="button" data-shb="${b}" class="${page === "list" && b === brand ? "on" : ""}">${BR[b][lang]}</button>`).join("")}<button type="button" data-shpage="orders" class="${page === "orders" ? "on" : ""}">${w("mine")}${data.orders.length ? " · " + data.orders.length : ""}</button></div></section>`;
    if (page === "orders") { box.innerHTML = head + tabs + `<section>${data.orders.length ? data.orders.map(order).join("") : `<div class="card"><p class="sub">${w("noOrders")}</p></div>`}</section>`; return; }
    const inB = data.products.filter(p => p.brand === brand), cats = [...new Set(inB.map(p => p.cat))];
    if (cat && !cats.includes(cat)) cat = "";
    box.innerHTML = `${head}${tabs}<section style="margin-top:12px"><div class="shtabs">${["", ...cats].map(c => `<button type="button" data-shc="${c}" class="${c === cat ? "on" : ""}">${c ? W[lang].cats[c] || c : w("all")}</button>`).join("")}</div></section>
      <section style="margin-top:14px">${cats.filter(c => !cat || c === cat).map(c => `<div class="card" style="margin-bottom:12px;padding-bottom:4px"><h2>${W[lang].cats[c] || c}</h2>${inB.filter(p => p.cat === c).map(p => row(p)).join("")}</div>`).join("")}</section>
      <details class="card mrules"><summary>${w("rT")} →</summary><ul class="shr" style="margin-top:10px">${rules()}</ul></details>
      ${count() ? `<div class="shbar"><button type="button" class="btn solid full" data-shpage="check"><span>${w("bar", { n: count(), a: money(total()) })}</span><span>${w("see")} →</span></button></div>` : ""}`;
  }
  const keepScroll = fn => { const y = window.scrollY, x = [...document.querySelectorAll("#v-shop .shtabs")].map(e => e.scrollLeft); fn(); window.scrollTo(0, y); document.querySelectorAll("#v-shop .shtabs").forEach((e, i) => { e.scrollLeft = x[i] || 0; }); };

  document.addEventListener("click", async e => {
    const q = s => e.target.closest(s);
    const go = q("[data-goshop]"); if (go) { e.preventDefault(); page = go.dataset.goshop || (data.orders.some(o => ["pending", "arrived"].includes(o.status)) && !count() ? "orders" : count() ? "check" : "list"); render(); showView("shop"); load(); return; }
    let b;
    if ((b = q("[data-shq]"))) { const p = prod(b.dataset.id); if (!p) return; const c = cart[p.id] || { q: 0 }, n = c.q + Number(b.dataset.shq);
      if (n > 9) { toast(w("max")); return; }
      if (n <= 0) delete cart[p.id]; else cart[p.id] = { ...c, q: n }; saveCart(); keepScroll(refresh); return; }
    if ((b = q("[data-shb]"))) { brand = b.dataset.shb; cat = ""; page = "list"; render(); return; }
    if ((b = q("[data-shc]"))) { cat = b.dataset.shc; keepScroll(render); return; }
    if ((b = q("[data-shpage]"))) { page = b.dataset.shpage;
      if (page === "check") { const m = lines().find(x => x.p.shades && !x.shade.trim()); if (m) { page = "list"; toast(w("e_shade")); const i = document.querySelector(`#v-shop [data-shade="${m.p.id}"]`); if (i) { i.scrollIntoView({ block: "center" }); i.focus(); } return; } }
      render(); window.scrollTo({ top: 0 }); return; }
    if ((b = q("[data-shcp]"))) { try { await navigator.clipboard.writeText(b.dataset.shcp); toast(w("copied")); } catch (_) { window.prompt(w("copy"), b.dataset.shcp); } return; }
    if ((b = q("[data-shx]"))) { if (!confirm(w("cancelAsk"))) return; const s = creds(), r = await DB.shopCancel(s.phone, s.code, b.dataset.shx).catch(() => null);
      toast(r && r.ok ? w("cancelled") : w("e_x")); load(); return; }
    if (q("#sh-go")) {
      if (busy) return; busy = true; render();
      const s = creds(), r = await DB.shopCreate(s.phone, s.code, lines().map(x => ({ id: x.p.id, q: x.q, shade: x.shade })), total(), note).catch(() => null);
      busy = false;
      if (r && r.ok) { cart = {}; saveCart(); note = ""; data.orders = [r.order, ...data.orders]; page = "orders"; refresh(); window.scrollTo({ top: 0 }); toast(w("okT")); return; }
      const er = r && r.error;
      if (er === "price_changed" || er === "unavailable") await load();
      render(); toast(W[lang]["e_" + er] || w("e_x"));
    }
  });
  document.addEventListener("input", e => {
    if (e.target.id === "sh-note") note = e.target.value;
    const id = e.target.dataset && e.target.dataset.shade; if (id && cart[id]) { cart[id].shade = e.target.value; saveCart(); }
  });
  window.SHOP = { load, render, link, rec, reset() { data = null; cart = {}; note = ""; page = "list"; store.del("cart"); const b = $("#v-shop"); if (b) b.innerHTML = ""; } };
  if (client) load();
})();
