/* THE ONEA — 产品订购（后台）：订单、上架、价格。数据在 shop.sql；用到 admin.html 里的全局 */
(function () {
  let D = null, err = false, showAll = false, br = "sc", filt = "on", edit = null, openO = false;
  const ST = { pending: "待付款", paid: "已收款 · 待订货", ordered: "已订货 · 等到店", arrived: "已到店 · 待取货", picked: "已取货", cancelled: "已取消" };
  const CAT = { clean: "卸妆洁面", toner: "化妆水", serum: "精华", retinol: "视黄醇", eye: "眼部", moist: "乳液面霜", mask: "面膜按摩", sun: "防晒", lip: "唇部", base: "底妆", set: "套盒", hand: "护手霜", hair: "头发护理", inner: "内服" };
  const $m = c => c == null ? "没定价" : "$" + (c / 100).toFixed(c % 100 ? 2 : 0);
  const inp = "font:inherit;font-size:16px;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);width:100%;min-width:0";
  const on = p => p.active && !p.hold && p.price_cents != null;
  async function load() {
    if (!LIVE) return;
    try { D = await DB.shopAdmin(); err = false; } catch (e) { D = null; err = /shop_|schema cache/.test(String(e.message || "")) ? "setup" : true; }
    render(); renderDash();
  }
  function tile(mk) {
    if (!LIVE) return "";
    const o = (D && D.orders) || [], n = s => o.filter(x => x.status === s).length, a = n("paid"), p = n("pending"), r = n("arrived");
    const open = D && (D.settings.open_sc || D.settings.open_pola);
    return mk("shop", "产品订单", err ? "—" : a ? `${a} 个待订货` : p ? `${p} 个待付款` : r ? `${r} 个待取货` : open ? "没有待处理" : "还没开放", err === "setup" ? "请先运行 shop.sql" : err ? "读取失败" : open ? "修丽可 · POLA" : "客人现在看不到", !!(a || p), !!(a || err));
  }
  const readyMsg = o => `${o.client_name}您好，您订的产品到店了 🌿 订单号 ${o.no}。方便的话告诉我哪天来取，或者下次护理时一起带走。地址：171 Queens Ave，从 Lash Fairies Salon 的玻璃门进。\n\nHi ${o.client_name || "there"}, your order ${o.no} has arrived. Let me know when you'd like to pick it up, or collect it at your next treatment. 171 Queens Ave, through the Lash Fairies Salon glass doors.`;
  function orow(o) {
    const B = (a, t, k) => `<button type="button" class="btn ${k || "ghost"} sm" data-so="${a}" data-id="${o.id}">${t}</button>`, late = o.status === "cancelled" && o.cancelled_by === "expired";
    const pay = `<select data-som="${o.id}" aria-label="付款方式" style="font:inherit;font-size:16px;padding:6px 8px;border:1px solid var(--line);border-radius:999px;background:var(--card)"><option>e-Transfer</option><option>微信</option><option>支付宝</option><option>现金</option><option>其他</option></select>`;
    const acts = o.status === "pending" ? pay + B("paid", "已收款", "solid") + B("cancel", "取消") : o.status === "paid" ? B("ordered", "已订货", "solid") + B("arrived", "已到店") + B("cancel", "取消")
      : o.status === "ordered" ? B("arrived", "已到店", "solid") + B("cancel", "取消") : o.status === "arrived" ? B("msg", "复制取货消息") + B("picked", "已取货", "solid") : late ? pay + B("paid", "后来收到钱了") : "";
    return `<div class="bal-row" style="flex-wrap:wrap"><div style="flex:1 1 230px;min-width:0"><div><b style="font-weight:500">${esc(o.no)}</b> · ${esc(o.client_name)} · ${$m(o.total_cents)}</div><div class="sub" style="font-size:12.5px">${ST[o.status]}${late ? "（超时未付）" : o.cancelled_by === "client" ? "（客人取消）" : ""}</div>
      <div class="meta">${o.items.map(i => `${esc(i.zh)}${i.shade ? " · 色号 " + esc(i.shade) : ""} × ${i.q}`).join("<br>")}${o.calc && o.calc.sc_list ? `<br>修丽可官网价 ${$m(o.calc.sc_list)} → ${o.calc.off ? "会员价" : "非会员价"} ${$m(o.calc.sc)}` : ""}${o.calc && o.calc.jpy ? `<br>POLA ¥${o.calc.jpy.toLocaleString()} ÷ ${+o.calc.per}${+o.calc.mk ? ` + ${+o.calc.mk}%` : ""} → ${$m(o.calc.pola)}` : ""}${o.note ? `<br>客人备注：${esc(o.note)}` : ""}${o.admin_note ? `<br>我的备注：${esc(o.admin_note)}` : ""}<br>下单 ${fmtDT(o.created_at)}${o.status === "pending" ? ` · ${fmtDT(o.expires_at)} 自动取消` : ""}${o.paid_at ? ` · 收款 ${fmtDT(o.paid_at)}（${esc(o.pay_method || "")}）` : ""}${o.arrived_at ? ` · 到店 ${fmtDT(o.arrived_at)}` : ""}${o.picked_at ? ` · 取货 ${fmtDT(o.picked_at)}` : ""}</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${acts}${B("note", "备注")}</div></div>`;
  }
  function form(p) {
    const F = (k, l, v, x = "") => `<div class="field"><label class="l">${l}</label><input data-sf="${k}" value="${esc(v ?? "")}" style="${inp}" ${x}></div>`;
    return `<div style="padding:12px 0 16px;border-bottom:1px solid var(--line)"><div class="grid2">${F("name_zh", "中文名", p.name_zh)}${F("name_en", "英文名", p.name_en)}${F("size", "规格", p.size)}${p.brand === "pola" ? F("jpy", "日元价", p.jpy, 'type="number" min="1" step="1" inputmode="numeric"') : F("price", "官网价（加元，税前）", p.price_cents == null ? "" : p.price_cents / 100, 'type="number" min="1" step="0.01" inputmode="decimal"')}
      <div class="field"><label class="l">分类</label><select data-sf="cat" style="${inp}">${Object.entries(CAT).map(([k, v]) => `<option value="${k}" ${k === p.cat ? "selected" : ""}>${v}</option>`).join("")}</select></div>
      ${F("fit", "适合的肤质字母", p.fit)}${F("avoid", "不推荐的肤质字母", p.avoid)}</div>
      <p class="sub" style="font-size:12px">O 油 · D 干 · S 敏感 · R 耐受 · P 色素 · N 非色素 · W 皱纹 · T 紧致。用于「为你推荐」，不填就不会被推荐。</p>
      ${p.hold ? `<label class="check" style="padding:10px 0;color:var(--warn);white-space:normal"><input type="checkbox" data-sf="clear"> ${esc(p.hold)}。我已经确认，可以上架</label>` : ""}
      <label class="check" style="padding:10px 0"><input type="checkbox" data-sf="active" ${p.active ? "checked" : ""}> 上架</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn solid sm" data-sa="save">保存</button><label class="btn ghost sm" style="cursor:pointer">${p.img ? "换图片" : "上传图片"}<input type="file" accept="image/*" data-simg hidden></label><button type="button" class="btn ghost sm" data-sa="close">收起</button></div></div>`;
  }
  function render() {
    const box = $("#shop"); if (!box) return;
    if (!D) { box.innerHTML = `<div class="card" style="margin:0 0 14px"><p class="sub" style="color:var(--warn)">${err === "setup" ? "产品订购还没有设置：请先在 Supabase 运行 shop.sql 和 shop-seed.sql。" : "产品订单读取失败，请刷新再试。"}</p></div>`; return; }
    const s = D.settings, act = D.orders.filter(o => ["pending", "paid", "ordered", "arrived"].includes(o.status)), rank = { paid: 0, pending: 1, arrived: 2, ordered: 3 }, past = D.orders.filter(o => !act.includes(o));
    const inB = D.products.filter(p => p.brand === br), F = { on: p => on(p), hold: p => !!p.hold, off: p => !p.hold && !on(p) }, list = inB.filter(F[filt]);
    const sw = (k, l, n) => `<label class="check" style="padding:8px 0"><input type="checkbox" data-sopen="${k}" ${s[k] ? "checked" : ""}> ${l}<span class="sub">（${n} 款可订）</span></label>`;
    const n = b => D.products.filter(p => p.brand === b && on(p)).length;
    const tab = (a, v, l, cur) => `<button type="button" class="btn ${v === cur ? "solid" : "ghost"} sm" data-sa="${a}" data-v="${v}">${l}</button>`;
    box.innerHTML = `<div class="card" style="margin:0 0 14px"><div class="sec-head"><h2>产品订单</h2><span class="eyebrow">Shop</span></div>
      <div style="margin-top:8px">${act.length ? [...act].sort((a, b) => rank[a.status] - rank[b.status]).map(orow).join("") : `<p class="sub">没有待处理的订单。</p>`}</div>
      ${past.length ? `<details ${showAll ? "open" : ""} data-spast style="margin-top:12px"><summary class="sub" style="cursor:pointer;padding:8px 0">已完成 / 已取消 · ${past.length}</summary>${past.slice(0, 60).map(orow).join("")}</details>` : ""}
      <details ${openO ? "open" : ""} data-sset style="margin-top:8px"><summary class="sub" style="cursor:pointer;padding:8px 0">开放、价格和上架</summary>
        <div style="margin-top:6px">${sw("open_sc", "向客人开放 修丽可", n("sc"))}${sw("open_pola", "向客人开放 POLA", n("pola"))}</div>
        <div class="sub" style="margin-top:14px"><b style="font-weight:500;color:var(--ink)">修丽可结算</b><br>官网价合计 ×（1 + 税），会员再减优惠。产品里填的是官网价。会员身份由系统自动判断。</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;margin-top:8px"><div style="flex:1 1 90px"><label class="l" for="s-tax">税 %</label><input id="s-tax" type="number" min="0" max="30" step="1" inputmode="numeric" value="${s.sc_tax}" style="${inp}"></div><div style="flex:1 1 90px"><label class="l" for="s-off">会员优惠 %（八折填 20）</label><input id="s-off" type="number" min="0" max="90" step="1" inputmode="numeric" value="${s.sc_off}" style="${inp}"></div><button type="button" class="btn solid sm" data-sa="scsave" style="min-height:42px">保存</button></div>
        <p class="sub" style="margin-top:6px">例：官网价 $230 → 非会员 $${(Math.round(230 * (100 + s.sc_tax)) / 100).toFixed(2)} · 会员 $${(Math.round(23000 * (100 + s.sc_tax) * (100 - s.sc_off) / 10000) / 100).toFixed(2)}</p>
        <div class="sub" style="margin-top:14px"><b style="font-weight:500;color:var(--ink)">POLA 汇率</b><br>客人看到日元价，按汇率换算加元结算，下单时锁定。${s.jpy_on ? `现在用的是 ${esc(s.jpy_on)} 的汇率。` : ""}</div>
        <label class="check" style="padding:8px 0;white-space:normal"><input type="checkbox" id="s-auto" ${s.jpy_auto ? "checked" : ""}> 每天自动更新（加拿大央行汇率，工作日更新）</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end"><div style="flex:1 1 110px"><label class="l" for="s-rate">1 加元 = 日元</label><input id="s-rate" type="number" step="0.01" min="50" max="300" inputmode="decimal" value="${+s.jpy_per_cad}" style="${inp}"></div><div style="flex:1 1 90px"><label class="l" for="s-mk">加价 %（可填 0）</label><input id="s-mk" type="number" step="1" min="0" inputmode="numeric" value="${+s.jpy_markup}" style="${inp}"></div><button type="button" class="btn solid sm" data-sa="reprice" style="min-height:42px">保存</button></div>
        <p class="sub" id="s-prev" style="margin-top:6px"></p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:18px">${tab("brand", "sc", "修丽可", br)}${tab("brand", "pola", "POLA", br)}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${tab("filt", "on", `可订 ${inB.filter(F.on).length}`, filt)}${tab("filt", "hold", `待确认 ${inB.filter(F.hold).length}`, filt)}${tab("filt", "off", `没定价 / 下架 ${inB.filter(F.off).length}`, filt)}<button type="button" class="btn ghost sm" data-sa="new">＋ 加产品</button></div>
        <div style="margin-top:8px">${edit && edit.isNew ? form(edit) : ""}${list.map(p => edit && edit.id === p.id ? form(edit) : `<div class="bal-row" style="align-items:center"><div style="min-width:0"><div>${esc(p.name_zh)}</div><div class="meta">${esc(p.name_en)}${p.size ? " · " + esc(p.size) : ""}${p.jpy ? ` · ¥${p.jpy.toLocaleString()}` : ""}${p.hold ? `<br><span style="color:var(--warn)">${esc(p.hold)}</span>` : ""}</div></div><div style="display:flex;gap:8px;align-items:center;flex:none"><span>${$m(p.price_cents)}</span><button type="button" class="btn ghost sm" data-sa="edit" data-v="${esc(p.id)}">改</button></div></div>`).join("") || `<p class="sub">这里没有产品。</p>`}</div>
      </details></div>`;
    preview();
  }
  const cad = (y, r, m) => Math.round(+(y * 100 / r * (1 + m / 100)).toFixed(6));
  function preview() { const e = $("#s-prev"); if (!e) return; const r = +$("#s-rate").value, m = +$("#s-mk").value; e.textContent = r >= 50 && r <= 300 && m >= 0 ? `例：B.A 面霜 ¥38,500 → ${$m(cad(38500, r, m))}` : ""; }
  const fail = e => toast("操作失败：" + (/not_changed/.test(e.message || "") ? "状态已经变了" : e.message || ""));
  document.addEventListener("input", e => { if (["s-rate", "s-mk"].includes(e.target.id)) preview(); });
  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("[data-sset]")) openO = e.target.open; if (e.target.matches && e.target.matches("[data-spast]")) showAll = e.target.open; }, true);
  function init() {
    const box = $("#shop");
    box.addEventListener("change", async e => {
      const k = e.target.dataset.sopen;
      if (k) {
        const v = e.target.checked, pola = k === "open_pola";
        if (v && !(await ask(`向客人开放${pola ? " POLA" : "修丽可"}？`, pola ? "日本 POLA 进口销售，需要向 Health Canada 提交化妆品申报（CNF），产品要有英法双语标签。请确认这些已经办好。" : "请确认价格和官网一致，也确认你的供货方允许转售。", "开放"))) { e.target.checked = false; return; }
        try { await DB.shopTable("shop_settings", { [k]: v }, "id", true); toast(v ? "已开放，客人刷新后能看到" : "已关闭"); } catch (x) { fail(x); } load(); return;
      }
      if (e.target.matches("[data-simg]") && e.target.files[0]) {
        try { const im = await createImageBitmap(e.target.files[0]), c = document.createElement("canvas"); c.width = c.height = 240; const g = c.getContext("2d"), z = Math.min(240 / im.width, 240 / im.height); g.fillStyle = "#fff"; g.fillRect(0, 0, 240, 240); g.drawImage(im, (240 - im.width * z) / 2, (240 - im.height * z) / 2, im.width * z, im.height * z); edit.img = c.toDataURL("image/jpeg", .82); toast("图片已选好，点「保存」"); } catch (x) { toast("这张图片打不开，请换 JPG 或 PNG"); }
      }
    });
    box.addEventListener("click", async e => {
      const a = e.target.closest("[data-sa]"), o = e.target.closest("[data-so]");
      if (o) {
        const x = D.orders.find(i => i.id === o.dataset.id), act = o.dataset.so; if (!x) return;
        if (act === "msg") { copyText(readyMsg(x)); return; }
        let n = null; if (act === "note") { n = prompt("备注（只有你看得到）", x.admin_note || ""); if (n === null) return; }
        if (act === "cancel" && !(await ask("取消这个订单？", x.paid_at ? "这位客人已经付款，取消后请记得退款。" : "客人在 app 里会看到「已取消」。", "取消订单"))) return;
        const m = (box.querySelector(`[data-som="${x.id}"]`) || {}).value || null;
        if (act === "paid" && !(await ask("确认已收款？", `${x.client_name} · ${x.no} · ${$m(x.total_cents)} · ${m}`, "已收款"))) return;
        try { await DB.shopRpc("shop_order_set", { p_id: x.id, p_action: act, p_method: m, p_note: n }); toast(act === "arrived" ? "已标记到店。有邮箱的客人会收到邮件" : "已更新"); } catch (z) { fail(z); } load(); return;
      }
      if (!a) return; const v = a.dataset.v, k = a.dataset.sa;
      if (k === "brand") { br = v; edit = null; render(); } else if (k === "filt") { filt = v; edit = null; render(); }
      else if (k === "edit") { edit = { ...D.products.find(p => p.id === v) }; render(); } else if (k === "close") { edit = null; render(); }
      else if (k === "new") { edit = { isNew: true, id: `${br}-x${Date.now().toString(36)}`, brand: br, cat: "serum", sort: 9000, name_zh: "", name_en: "", size: "", price_cents: null, fit: "", avoid: "", hold: "", active: true, img: null }; render(); }
      else if (k === "scsave") {
        const x = +$("#s-tax").value, y = +$("#s-off").value; if (!Number.isInteger(x) || x < 0 || x > 30 || !Number.isInteger(y) || y < 0 || y > 90) { toast("税 0–30，优惠 0–90，填整数"); return; }
        try { await DB.shopTable("shop_settings", { sc_tax: x, sc_off: y }, "id", true); toast("已保存"); } catch (z) { fail(z); } load();
      } else if (k === "reprice") {
        const r = +$("#s-rate").value, m = $("#s-mk").value; if (!(r >= 50 && r <= 300) || m === "" || +m < 0) { toast("汇率请填 1 加元等于多少日元，例如 112"); return; }
        try { const c = await DB.shopRpc("shop_rate_set", { p_per_cad: r, p_markup: +m, p_auto: $("#s-auto").checked }); toast(`已更新 ${c} 款 POLA 的价格`); } catch (z) { fail(z); } load();
      } else if (k === "save") {
        const g = f => box.querySelector(`[data-sf="${f}"]`), ax = f => g(f).value.toUpperCase().replace(/[^ODSRPNWT]/g, ""), pola = edit.brand === "pola", pr = g(pola ? "jpy" : "price").value;
        const row = { name_zh: g("name_zh").value.trim(), name_en: g("name_en").value.trim(), size: g("size").value.trim(), cat: g("cat").value, fit: ax("fit"), avoid: ax("avoid"), active: g("active").checked, price_cents: pr === "" ? null : pola ? cad(+pr, +D.settings.jpy_per_cad, +D.settings.jpy_markup) : Math.round(+pr * 100), ...(pola ? { jpy: pr === "" ? null : Math.round(+pr) } : {}), img: edit.img, hold: g("clear") && g("clear").checked ? "" : edit.hold };
        if (!row.name_zh || !row.name_en) { toast("请填写中文名和英文名"); return; }
        try { if (edit.isNew) await DB.shopTable("shop_products", { ...row, id: edit.id, brand: edit.brand, sort: edit.sort }); else await DB.shopTable("shop_products", row, "id", edit.id); edit = null; toast("已保存"); } catch (z) { fail(z); return; } load();
      }
    });
  }
  init(); window.SHOPADMIN = { load, tile };
  if (!$("#s-list").classList.contains("hidden")) load();
})();
