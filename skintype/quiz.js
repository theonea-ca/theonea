/* THE ONEA Skin Personality · 护肤人格测试
   不需要登录；只匿名记录：打开、开始、完成（结果）、点分享、点下一步 / 预约，以及分享链接被打开。 */
(function () {
  const D = window.SKIN_P, CFG = window.ONEA_CONFIG || {};
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BOOK = "https://theonea.ca/book/";
  const PAGE = "https://theonea.ca/skintype/";

  // ---------- 语言 ----------
  let lang = (() => { try { const s = localStorage.getItem("onea:sp-lang"); if (s) return s; } catch (e) {}
    return /^zh/i.test(navigator.language || "") ? "zh" : "en"; })();
  const L = o => (o && (o[lang] ?? o.zh)) || "";
  const T = {
    zh: { eyebrow: "THE ONEA · SKIN PERSONALITY", title: "测一测，你是哪一种护肤人格？", sub: "8 种护肤人格，探索你与皮肤的关系。",
      meta: ["19 道题", "3 分钟", "永久免费", "无需注册"], start: "开始测试", lines: ["有人一瓶精华用到见底，有人护肤柜里永远缺下一瓶。", "有人买之前研究成分表，有人长一颗痘就启动全套应急预案。", "有人享受护肤的每一分钟，也有人觉得睡觉比什么都重要。", "没有哪一种护肤人格更好，我们只是有着不同的爱自己的方式。"],
      sharedHead: "她是{n}，你呢？", sharedSub: "8 种护肤人格，哪一种最像你？", sharedGo: "发现我的护肤人格", qOf: "QUESTION {a} / {b}", back: "← 上一题",
      yours: "MY SKIN PERSONALITY", second: "你也有一点 <b>{n}</b> 的影子。", dual: "你同时是 <b>{a}</b> 和 <b>{b}</b>——两种人格不分上下。",
      about: "人格解析", plus: "你的护肤优势", trap: "容易踩的坑", tip: "一个小建议", nextH: "适合你的下一步", more: "了解更多",
      dm: "私信领取", dmHow: "在小红书搜索 theonea，或微信添加 {w}，私信“手册”即可。", copyWx: "复制微信号", copied: "已复制",
      shareH: "分享你的护肤人格", story: "保存分享图（Story）", post: "保存分享图（帖子）", link: "分享我的结果链接", again: "重新测试",
      book: "预约 THE ONEA 护理", disclaimer: "护肤人格是关于护肤习惯的趣味测试；肤质倾向来自你的自评，仅供参考，不是皮肤诊断。",
      skinH: "你的肤质倾向", skinNote: "根据你的自评得出，仅供参考。想准确了解自己的皮肤，可以到店做专业皮肤检测。", skinBook: "预约专业皮肤检测",
      privacy: "我们只匿名统计测试人数和结果分布，不收集姓名、联系方式等任何个人信息。", saveHint: "长按图片，选择「存储图像」/「保存到相册」。", close: "关闭",
      cardAsk: "你是哪一种护肤人格？", linkTxt: "我是{n}，你呢？测一测你的护肤人格 →" },
    en: { eyebrow: "THE ONEA · SKIN PERSONALITY", title: "What's your skin personality?", sub: "8 personalities. One relationship with your skin.",
      meta: ["19 questions", "3 minutes", "Always free", "No sign-up"], start: "Start the quiz", lines: ["Some finish every last drop. Some are always one serum short.", "Some read the label before buying. Some go into crisis mode over one pimple.", "Some savour every minute of skincare. Some would rather sleep.", "No personality is better than another — we just care for ourselves differently."],
      sharedHead: "She's {n}. What about you?", sharedSub: "8 skincare personalities — which one is you?", sharedGo: "Find my skin personality", qOf: "QUESTION {a} / {b}", back: "← Back",
      yours: "MY SKIN PERSONALITY", second: "There's a little <b>{n}</b> in you, too.", dual: "You're equal parts <b>{a}</b> and <b>{b}</b>.",
      about: "About you", plus: "Your strength", trap: "Watch out for", tip: "One small tip", nextH: "A good next step for you", more: "Learn more",
      dm: "Message us", dmHow: "Send “kit” to @theonea.ca on Instagram.", copyWx: "Open Instagram", copied: "Copied",
      shareH: "Share your skin personality", story: "Save image (Story)", post: "Save image (Post)", link: "Share my result link", again: "Take it again",
      book: "Book a THE ONEA treatment", disclaimer: "Your skin personality is a fun read on your skincare habits. Your skin tendency comes from your own answers — for reference only, not a skin diagnosis.",
      skinH: "Your skin leans", skinNote: "Based on your own answers, for reference only. For an accurate read, book a professional skin analysis.", skinBook: "Book a skin analysis",
      privacy: "We only count quiz takes and results anonymously. We don't collect your name, contact details or any personal information.", saveHint: "Press and hold the image, then choose Save to Photos.", close: "Close",
      cardAsk: "What's your skin personality?", linkTxt: "I'm {n}. What's your skin personality? →" }
  };
  const t = (k, v) => { let s = T[lang][k]; if (v) Object.keys(v).forEach(x => { s = s.split("{" + x + "}").join(v[x]); }); return s; };
  const nameOf = k => lang === "en" ? D.types[k].en : D.types[k].zh;

  // ---------- 匿名统计 ----------
  const sid = (() => { try { let s = sessionStorage.getItem("onea:sp-sid"); if (!s) { s = Math.random().toString(36).slice(2, 10); sessionStorage.setItem("onea:sp-sid", s); } return s; } catch (e) { return ""; } })();
  function track(event, extra) {
    if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) return;
    try {
      fetch(CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/quiz_events", {
        method: "POST", keepalive: true,
        headers: { "apikey": CFG.supabaseAnonKey, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ event, sid, lang, ...(extra || {}) })
      }).catch(() => {});
    } catch (e) {}
  }

  // ---------- 状态 ----------
  const params = new URLSearchParams(location.search);
  const sharedKey = (() => { const s = (params.get("type") || "").toLowerCase(); return D.order.find(k => D.types[k].slug === s) || null; })();
  let answers = [], step = 0, order = [], result = null;
  const NP = D.questions.length;
  const ALLQ = D.questions.concat(D.basics);   // 人格 12 题 + 肌肤基础 7 题，一次答完
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  function setTheme(k) {
    const ty = k ? D.types[k] : null;
    document.documentElement.style.setProperty("--tc", ty ? ty.color : "#D9D2C4");
    document.documentElement.style.setProperty("--ti", ty ? ty.ink : "#4E473C");
  }
  function applyLang() {
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    $("#lang").textContent = lang === "en" ? "中文" : "EN";
  }
  $("#lang").onclick = () => { lang = lang === "en" ? "zh" : "en"; try { localStorage.setItem("onea:sp-lang", lang); } catch (e) {} applyLang(); render(); };

  let view = "home";
  function render() {
    if (view === "home") return renderHome();
    if (view === "quiz") return renderQ();
    if (view === "result") return renderResult();
  }

  // ---------- 首页 / 分享落地页 ----------
  function renderHome() {
    setTheme(sharedKey);
    const sh = sharedKey ? D.types[sharedKey] : null;
    $("#main").innerHTML = `<div class="fade">
      <div class="e">${esc(t("eyebrow"))}</div>
      ${sh ? `<h1>${esc(t("sharedHead", { n: nameOf(sharedKey) }))}</h1>
        <div class="shared"><div class="n">${String(D.order.indexOf(sharedKey) + 1).padStart(2, "0")} / 08</div>
          <img src="img/${sh.slug}.png" alt="" onerror="this.remove()">
          <div class="z">${esc(sh.zh)}</div><div class="t">${esc(sh.en)}</div><div class="q">${esc(L(sh.quote))}</div></div>
        <p class="sub">${esc(t("sharedSub"))}</p>`
      : `<h1>${esc(t("title"))}</h1><p class="sub">${esc(t("sub"))}</p>`}
      <div class="meta">${T[lang].meta.map(m => `<span>${esc(m)}</span>`).join("")}</div>
      <button class="btn" id="go">${esc(sh ? t("sharedGo") : t("start"))}</button>
      <div class="lines">${T[lang].lines.map(l => `<p>${esc(l)}</p>`).join("")}</div>
      <p class="note">${esc(t("disclaimer"))}<br>${esc(t("privacy"))}</p>
    </div>`;
    $("#go").onclick = () => { answers = []; step = 0; order = ALLQ.map((q, qi) => qi < NP ? shuffle(q.a.map((_, i) => i)) : q.a.map((_, i) => i)); view = "quiz"; track("start", sharedKey ? { ptype: sharedKey, ref: "shared" } : {}); render(); scrollTo(0, 0); };
  }

  // ---------- 答题 ----------
  function renderQ() {
    setTheme(null);
    const q = ALLQ[step], n = ALLQ.length;
    $("#main").innerHTML = `<div class="fade">
      <div class="qtop"><span class="e">${esc(t("qOf", { a: String(step + 1).padStart(2, "0"), b: n }))}</span>${step ? `<button class="back" id="back">${esc(t("back"))}</button>` : ""}</div>
      <div class="bar"><i style="width:${Math.round(step / n * 100)}%"></i></div>
      <div class="q">${esc(L(q.q))}</div>
      <div class="opts">${order[step].map((i, j) => `<button class="opt ${answers[step] === i ? "on" : ""}" data-i="${i}"><b>${"ABCD"[j]}</b><span>${esc(L(q.a[i]))}</span></button>`).join("")}</div>
    </div>`;
    if ($("#back")) $("#back").onclick = () => { step--; render(); };
    document.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      answers[step] = +b.dataset.i; b.classList.add("on");
      setTimeout(() => { if (step < n - 1) { step++; render(); } else finish(); }, 220);
    });
  }

  // ---------- 计分 ----------
  function score() {
    const r = D.scorePersonality(answers.slice(0, NP));
    r.skin = D.skinResult(answers.slice(NP));
    return r;
  }
  function finish() {
    result = score();
    view = "result";
    track("complete", { ptype: result.main, ptype2: result.other || null });
    history.replaceState(null, "", "?type=" + D.types[result.main].slug + "&r=1");
    render(); scrollTo(0, 0);
  }

  // ---------- 结果 ----------
  function renderResult() {
    const k = result.main, ty = D.types[k], nx = D.next[ty.next], nxL = nx[lang] || nx.zh;
    setTheme(k);
    const img = `img/${ty.slug}.png`;
    const nxBtn = nx.kind === "dm"
      ? `<p style="font-size:12.5px;color:#5C564C;margin:-4px 0 10px">${esc(t("dmHow", { w: CFG.wechatId || "_yyy1r" }))}</p>
         ${lang === "en" ? `<a class="btn sm" href="https://ig.me/m/theonea.ca" target="_blank" rel="noopener" data-cta="next">${esc(t("copyWx"))}</a>` : `<button class="btn sm" id="cpwx" data-cta="next">${esc(t("copyWx"))}</button>`}`
      : `<a class="btn sm" href="${esc(nx.url)}" target="_blank" rel="noopener" data-cta="next">${esc(t("more"))}</a>`;
    $("#main").innerHTML = `<div class="fade">
      <div class="rcard">
        <div class="n">${esc(t("yours"))} · ${String(D.order.indexOf(k) + 1).padStart(2, "0")} / 08</div>
        <img src="${img}" alt="" onerror="this.remove()">
        <div class="z">${esc(lang === "en" ? ty.en : ty.zh)}</div><div class="t">${esc(lang === "en" ? ty.zh : ty.en)}</div>
        <div class="q">${esc(L(ty.quote))}</div>
        <div class="tags">${L(ty.tags).map(x => `<span>${esc(x)}</span>`).join("")}</div>
      </div>
      ${result.other ? `<div class="second">${result.dual ? t("dual", { a: esc(nameOf(k)), b: esc(nameOf(result.other)) }) : t("second", { n: esc(nameOf(result.other)) })}</div>` : ""}
      ${result.skin && result.skin.skin ? `<div class="skin"><div class="e">${esc(t("skinH"))}</div><div class="sv">${esc(D.skinLine(result.skin, lang))}</div><p>${esc(t("skinNote"))}</p><a class="btn sm ghost" href="${BOOK}" target="_blank" rel="noopener" id="skinbook">${esc(t("skinBook"))}</a></div>` : ""}
      <div class="sec"><h3>${esc(t("about"))}</h3><p>${esc(L(ty.about))}</p></div>
      <div class="sec"><h3>${esc(t("plus"))}</h3><p>${esc(L(ty.plus))}</p></div>
      <div class="sec"><h3>${esc(t("trap"))}</h3><p>${esc(L(ty.trap))}</p></div>
      <div class="sec"><h3>${esc(t("tip"))}</h3><p>${esc(L(ty.tip))}</p></div>
      <div class="share"><div class="e" style="margin-bottom:4px">${esc(t("shareH"))}</div>
        <div class="row"><button class="btn" data-img="story">${esc(t("story"))}</button><button class="btn ghost" data-img="post">${esc(t("post"))}</button></div>
        <button class="btn ghost" id="slink">${esc(t("link"))}</button></div>
      <div class="next"><div class="e">${esc(t("nextH"))}</div><div class="t" style="margin-top:6px">${esc(nxL.t)}</div><p>${esc(nxL.d)}</p>${nxBtn}</div>
      <button class="btn ghost" id="again" style="margin-top:22px">${esc(t("again"))}</button>
      <a class="btn" href="${BOOK}" target="_blank" rel="noopener" id="bookbtn">${esc(t("book"))}</a>
      <p class="note">${esc(t("disclaimer"))}<br>${esc(t("privacy"))}<br><br>THE ONEA Skin Personality™ · An original skincare personality experience by The ONEA.</p>
    </div>`;
    document.querySelectorAll("[data-img]").forEach(b => b.onclick = () => { track("share_image", { ptype: k, ref: b.dataset.img }); saveCard(b.dataset.img); });
    $("#slink").onclick = shareLink;
    $("#again").onclick = () => { history.replaceState(null, "", location.pathname); view = "home"; render(); scrollTo(0, 0); };
    $("#bookbtn").onclick = () => track("cta_book", { ptype: k });
    if ($("#skinbook")) $("#skinbook").onclick = () => track("cta_book", { ptype: k, ref: "skin" });
    document.querySelectorAll("[data-cta=next]").forEach(b => b.addEventListener("click", () => track("cta_next", { ptype: k, ref: ty.next })));
    if ($("#cpwx")) $("#cpwx").onclick = () => copy(CFG.wechatId || "_yyy1r");
  }
  function toast(m) { const el = $("#toast"); el.textContent = m; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 1800); }
  function copy(s) { try { navigator.clipboard.writeText(s).then(() => toast(t("copied")), () => toast(s)); } catch (e) { toast(s); } }
  async function shareLink() {
    const k = result.main, url = PAGE + "?type=" + D.types[k].slug, text = t("linkTxt", { n: nameOf(k) });
    track("share_link", { ptype: k });
    try { if (navigator.share) { await navigator.share({ title: "THE ONEA Skin Personality", text, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    copy(text + " " + url);
  }

  // ---------- 分享图（Story 1080×1920 / 帖子 1080×1350） ----------
  function wrap(ctx, text, maxW) {
    const parts = String(text || "").match(/[　-鿿＀-￯]|[^\s　-鿿＀-￯]+\s*|\s+/g) || [];
    const lines = []; let line = "";
    parts.forEach(p => { if (ctx.measureText(line + p).width > maxW && line.trim()) { lines.push(line.trimEnd()); line = p.trimStart(); } else line += p; });
    if (line.trim()) lines.push(line.trimEnd());
    return lines;
  }
  const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  async function card(kind) {
    const k = result.main, ty = D.types[k];
    try { await document.fonts.ready; } catch (e) {}
    const W = 1080, H = kind === "story" ? 1920 : 1350, M = 96, cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.width = W; cv.height = H;
    const SC = "'Noto Serif SC', serif", EN = "'Cormorant Garamond', serif", SANS = "'Noto Sans SC', sans-serif";
    c.fillStyle = ty.color; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(W - 140, 260, 330, 0, Math.PI * 2); c.fill();
    c.fillStyle = ty.ink; c.textBaseline = "alphabetic";
    const story = kind === "story";
    let y = story ? 170 : 130;
    c.font = `500 34px ${EN}`; c.fillText("T H E   O N E A", M, y);
    c.font = `400 26px ${EN}`; c.globalAlpha = .8; c.fillText(`MY SKIN PERSONALITY  ·  ${String(D.order.indexOf(k) + 1).padStart(2, "0")} / 08`, M, y + 50); c.globalAlpha = 1;
    const im = await loadImg(`img/${ty.slug}.png`);
    const imgSize = story ? 660 : 380;
    if (im) { c.drawImage(im, (W - imgSize) / 2, y + 90, imgSize, imgSize); y += 90 + imgSize + 40; }
    else { y += story ? 560 : 250; }   // 还没有小 O 插画时，把文字放到画面中间
    c.font = `400 ${story ? 96 : 84}px ${SC}`; c.fillText(ty.zh, M, y + 40); y += story ? 120 : 104;
    c.font = `italic 400 ${story ? 70 : 60}px ${EN}`; c.fillText(ty.en, M, y + 20); y += story ? 110 : 90;
    const qMain = L(ty.quote), qOther = lang === "en" ? ty.quote.zh : ty.quote.en;
    c.font = `400 ${story ? 50 : 44}px ${lang === "en" ? EN : SC}`;
    wrap(c, qMain, W - M * 2).forEach(l => { c.fillText(l, M, y + 30); y += story ? 72 : 62; });
    c.globalAlpha = .75; c.font = `${lang === "en" ? "400" : "italic 400"} ${story ? 36 : 32}px ${lang === "en" ? SC : EN}`;
    wrap(c, qOther, W - M * 2).forEach(l => { c.fillText(l, M, y + 26); y += story ? 54 : 48; }); c.globalAlpha = 1;
    // tags
    y += 30; let x = M; c.font = `400 ${story ? 30 : 28}px ${SANS}`;
    L(ty.tags).forEach(tg => { const w = c.measureText(tg).width + 44; if (x + w > W - M) { x = M; y += 70; }
      c.strokeStyle = ty.ink; c.lineWidth = 2; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, 54, 27); else c.rect(x, y, w, 54); c.stroke();
      c.fillText(tg, x + 22, y + 37); x += w + 14; });
    // footer
    const fy = H - (story ? 210 : 150);
    c.fillRect(M, fy - 40, W - M * 2, 2);
    c.font = `400 ${story ? 36 : 32}px ${SC}`; c.fillText(T.zh.cardAsk, M, fy + 20);
    c.font = `italic 400 ${story ? 36 : 32}px ${EN}`; c.fillText(T.en.cardAsk, M, fy + 68);
    c.font = `500 ${story ? 34 : 30}px ${EN}`; c.fillText("theonea.ca/skintype", M, fy + (story ? 130 : 116));
    c.font = `italic 400 ${story ? 28 : 26}px ${EN}`; c.globalAlpha = .75; const sl = "Slow beauty, one ritual."; c.fillText(sl, W - M - c.measureText(sl).width, fy + (story ? 130 : 116)); c.globalAlpha = 1;
    return cv;
  }
  async function saveCard(kind) {
    const cv = await card(kind), k = result.main, name = `THE-ONEA-Skin-Personality-${D.types[k].slug}-${kind}.png`;
    const blob = await new Promise(r => cv.toBlob(r, "image/png"));
    try { const f = new File([blob], name, { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } }
    catch (e) { if (e && e.name === "AbortError") return; }
    const url = URL.createObjectURL(blob), ov = document.createElement("div");
    ov.className = "imgov";
    ov.innerHTML = `<img src="${url}" alt=""><p>${esc(t("saveHint"))}</p><div style="display:flex;gap:10px"><a class="btn sm" style="background:#fff;color:#1E1E1E" href="${url}" download="${name}">PNG</a><button class="btn sm" style="background:transparent;border-color:#fff">${esc(t("close"))}</button></div>`;
    ov.querySelector("button").onclick = () => { ov.remove(); URL.revokeObjectURL(url); };
    document.body.appendChild(ov);
  }

  // ---------- 开始 ----------
  applyLang();
  if (sharedKey && !params.get("r")) track("shared_view", { ptype: sharedKey }); else if (!sharedKey) track("view");
  window.__SP = { card, score: () => result };   // 方便测试
  render();
})();
