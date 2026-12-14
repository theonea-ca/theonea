/* THE ONEA — 时光信 · Letters to Future Me
   客人写一封信给未来的自己，选寄达时间；到日期之前封存，到了就在首页拆信。
   用到 index.html 里的全局：client, lang, esc, toast, creds, DB, CFG, renderToday, store */
(function () {
  const W = {
    zh: {
      eyebrow: "Letters to Future Me · 时光信",
      cardT: "写一封信给未来的自己", cardS: "写下此刻的你。选一个日子，让它在那天回到你身边。",
      write: "写一封信", mine: "我的信 · {n}",
      onWay: "{n} 封信在路上", nextIn: "最近一封 {a} 寄达 · 还有 {d} 天", nextTmr: "最近一封明天寄达",
      arrivedT: "你有一封来自过去的信", arrivedS: "这是你在 {a} 写给自己的。找一个安静的时刻，再打开它。", openIt: "拆开这封信",
      wTitle: "写给未来的自己", wLead: "不用写很多，也不用写得很好。写给此刻的你，或者未来的你。",
      dear: "亲爱的未来的我：",
      ph: ["最近的我，正在努力……", "希望那时候的你，已经……", "今天想对自己说一句谢谢，因为……", "如果你又开始焦虑，请记得……"],
      when: "什么时候寄给你？", m3: "3 个月后", m6: "半年后", m12: "1 年后", custom: "自选日期",
      arrive: "将在 {a} 寄达", pick: "请选择 1 个月到 3 年之间的日期",
      share: "愿意匿名分享到「100 Letters · 写给自己的100封信」", shareS: "不会显示你的名字。只有勾选后，护理师才能看到这封信的内容。",
      sealNote: "信写好就会封存。到日期之前，你自己也看不到内容。", seal: "封存这封信", sealing: "正在封存…",
      count: "{n} / 2000", close: "关闭", back: "← 返回",
      sealedT: "已封存", sealedS: "它会在 {a} 回到你身边。<br>那天我们会发邮件提醒你，打开 app 首页也能看到。",
      sealedNoMail: "它会在 {a} 回到你身边。<br>那天打开 app 首页就能看到。在「我的会员」填写邮箱，还能收到邮件提醒。",
      done: "好的",
      mineT: "我的信", mineS: "在路上的信是封存的，到了那天才能打开。",
      sealedRow: "{a} 寄达", writtenOn: "写于 {a}", daysLeft: "还有 {d} 天", unread: "未拆", read: "已拆", none: "还没有写过信。",
      shared: "已匿名分享",
      from: "来自 {a} 的你", reread: "再读一遍",
      bookNext: "预约下一次护理", writeAgain: "再写一封给未来",
      eEmpty: "先写几句话吧", eDay: "今天已经写过一封了，明天再来写吧", eMany: "最多同时有 5 封信在路上", eDate: "请选择 1 个月到 3 年之间的日期", eLong: "信太长了，请控制在 2000 字以内",
      eNet: "网络不稳定，请稍后再试", eReady: "时光信功能还在准备中", eSealed: "还没到日子哦"
    },
    en: {
      eyebrow: "Letters to Future Me · 时光信",
      cardT: "Write a letter to your future self", cardS: "Capture who you are right now. Pick a day, and it will find its way back to you.",
      write: "Write a letter", mine: "My letters · {n}",
      onWay: "{n} on the way", nextIn: "Next arrives {a} · in {d} days", nextTmr: "Next one arrives tomorrow",
      arrivedT: "A letter from your past self", arrivedS: "You wrote this on {a}. Find a quiet moment, then open it.", openIt: "Open the letter",
      wTitle: "To my future self", wLead: "It doesn't need to be long, or perfect. Write to who you are now, or who you'll be.",
      dear: "Dear future me,",
      ph: ["Lately I've been working on…", "I hope by now you've…", "Today I want to thank myself for…", "If you're feeling anxious again, remember…"],
      when: "When should it reach you?", m3: "In 3 months", m6: "In 6 months", m12: "In 1 year", custom: "Pick a date",
      arrive: "Arrives on {a}", pick: "Choose a date between 1 month and 3 years from now",
      share: "Share anonymously in \"100 Letters to Myself\"", shareS: "Your name is never shown. Your esthetician can only read this letter if you tick this.",
      sealNote: "Once written, your letter is sealed. Not even you can read it before the day arrives.", seal: "Seal this letter", sealing: "Sealing…",
      count: "{n} / 2000", close: "Close", back: "← Back",
      sealedT: "Sealed", sealedS: "It will come back to you on {a}.<br>We'll email you that day, and it'll be waiting on your app home screen.",
      sealedNoMail: "It will come back to you on {a}.<br>It'll be waiting on your app home screen. Add your email in My Membership to get an email reminder too.",
      done: "Done",
      mineT: "My letters", mineS: "Letters on the way stay sealed until their day.",
      sealedRow: "Arrives {a}", writtenOn: "Written {a}", daysLeft: "{d} days to go", unread: "Unopened", read: "Opened", none: "You haven't written a letter yet.",
      shared: "Shared anonymously",
      from: "From you, {a}", reread: "Read again",
      bookNext: "Book your next treatment", writeAgain: "Write another letter",
      eEmpty: "Write a few words first", eDay: "You've already written one today — come back tomorrow", eMany: "You can have up to 5 letters on the way", eDate: "Choose a date between 1 month and 3 years from now", eLong: "Please keep it under 2000 characters",
      eNet: "Connection issue — please try again", eReady: "Letters aren't available yet", eSealed: "It's not time yet"
    }
  };
  const w = (k, v = {}) => String((W[lang] || W.zh)[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const P = d => new Date(d + "T12:00:00");
  const fmtL = d => { const x = P(d); return lang === "zh" ? `${x.getFullYear()}年${x.getMonth() + 1}月${x.getDate()}日` : x.toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" }); };
  const torDay = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const addM = (d, m) => { const x = P(d); x.setMonth(x.getMonth() + m); return x.toISOString().slice(0, 10); };
  const daysTo = d => Math.round((P(d) - P(torDay())) / 864e5);
  const ERR = { empty: "eEmpty", one_per_day: "eDay", too_many: "eMany", bad_date: "eDate", too_long: "eLong", not_ready: "eReady", sealed: "eSealed" };

  let data = null;          // { ok, letters: [...] } 或 { ok:false, error:"not_ready" }
  let draft = { body: "", months: 6, on: "", share: false, busy: false };

  /* ---------- 样式 ---------- */
  const css = `
  .lcard{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;position:relative;overflow:hidden}
  .lcard h2{margin-top:8px}
  .lcard .lway{display:flex;gap:12px;align-items:center;margin-top:14px;padding:12px 14px;border-radius:14px;background:#FDFBF7;border:1px solid #E6DFD3;font-size:13px}
  .lcard .lway b{font-weight:500}
  .lcard .lacts{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px}
  .lcard .lacts .btn{padding:8px 16px;font-size:12.5px}
  .lcard.arrived{background:linear-gradient(160deg,#F3E9D6,#E6D6B8);border-color:#DCC9A6}
  .lcard.arrived .eyebrow{color:#8C7650}.lcard.arrived .sub{color:#6E6150}
  .lcard.arrived .btn.solid{border-color:#6E604F;background:#6E604F;color:#FBF8F2}
  .lenv{flex:none;position:relative;width:46px;height:32px;border-radius:3px;background:#F1EBDF;border:1px solid #D9CBB3;overflow:hidden}
  .lenv::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:20px;background:#E9E0CF;clip-path:polygon(0 0,100% 0,50% 100%);border-bottom:1px solid #D9CBB3}
  .lenv::after{content:"";position:absolute;left:50%;top:12px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#E6D3A8,#B89A62 70%,#9C7F4C)}
  .lsheet .paper{margin-top:16px;background:#FDFBF6;border:1px solid #E6DFD3;border-radius:6px;padding:18px 18px 10px;
     background-image:repeating-linear-gradient(transparent 0 31px,#EEE7DA 31px 32px);background-position:0 52px;box-shadow:0 1px 0 #EFE9DE,0 8px 24px -18px rgba(60,45,20,.35)}
  .lsheet .dear{font-family:var(--serif-zh);font-size:16px;line-height:32px;color:#5C564C}
  .lsheet textarea{width:100%;min-height:256px;border:0;background:transparent;resize:none;font-family:var(--serif-zh);font-size:15.5px;line-height:32px;color:var(--ink);outline:none;padding:0}
  .lsheet .lcount{text-align:right;font-size:11px;color:var(--muted);font-family:var(--serif-en);letter-spacing:.08em}
  .lsheet h3{font-family:var(--serif-zh);font-weight:400;font-size:15px;margin:22px 0 10px}
  .lopts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .lopts button{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:12px 10px;font:inherit;font-size:13px;color:var(--ink);cursor:pointer}
  .lopts button.on{border-color:var(--ink);background:var(--ink);color:var(--bg)}
  .lsheet input[type=date]{width:100%;margin-top:8px;padding:11px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);font:inherit;font-size:14px;color:var(--ink)}
  .larrive{margin-top:10px;font-family:var(--serif-zh);font-size:14px;color:#7A6A4E}
  .lshare{display:flex;gap:10px;align-items:flex-start;margin-top:22px;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--card);cursor:pointer}
  .lshare input{margin-top:3px;accent-color:#1E1E1E;width:17px;height:17px;flex:none}
  .lshare div{font-size:13.5px;line-height:1.6}.lshare small{display:block;font-size:11.5px;color:var(--muted);margin-top:3px}
  .lsheet .lnote{font-size:12px;color:var(--muted);text-align:center;margin:18px 0 10px;line-height:1.7}
  /* 封存 / 拆信 动画舞台 */
  .lstage{position:relative;width:250px;height:190px;margin:40px auto 10px}
  .lstage .back{position:absolute;inset:40px 0 0;background:#EFE7D8;border:1px solid #D9CBB3;border-radius:6px}
  .lstage .page{position:absolute;left:16px;right:16px;top:52px;height:128px;background:#FDFBF6;border:1px solid #E6DFD3;border-radius:3px;
     background-image:repeating-linear-gradient(transparent 0 17px,#EEE7DA 17px 18px);background-position:0 18px;transition:transform 1s cubic-bezier(.5,0,.2,1) .15s}
  .lstage .front{position:absolute;inset:40px 0 0;border-radius:6px;overflow:hidden;pointer-events:none}
  .lstage .front::before{content:"";position:absolute;inset:0;background:#F4EDE1;clip-path:polygon(0 0,50% 58%,100% 0,100% 100%,0 100%);border:1px solid #D9CBB3}
  .lstage .flap{position:absolute;left:0;right:0;top:40px;height:92px;transform-origin:top;background:#E9E0CF;clip-path:polygon(0 0,100% 0,50% 100%);transition:transform .7s ease;z-index:3}
  .lstage .wax{position:absolute;left:50%;top:112px;width:42px;height:42px;margin-left:-21px;border-radius:50%;z-index:4;display:grid;place-items:center;
     background:radial-gradient(circle at 35% 35%,#EAD9B2,#B89A62 62%,#8F7445);box-shadow:0 2px 6px rgba(80,60,20,.35);font-family:var(--serif-en);font-size:10px;letter-spacing:.12em;color:#5E4A26;transition:transform .45s cubic-bezier(.3,1.6,.5,1),opacity .3s}
  .lstage.open .flap{transform:rotateX(180deg);z-index:0}
  .lstage.closed .page{transform:translateY(0)}
  .lstage.up .page{transform:translateY(-110px)}
  .lstage.nowax .wax{transform:scale(0);opacity:0}
  .lmsg{text-align:center}.lmsg h1{margin-top:6px}.lmsg p{font-size:13.5px;color:var(--muted);line-height:1.8;margin-top:8px}
  .lread{margin-top:6px;background:#FDFBF6;border:1px solid #E6DFD3;border-radius:6px;padding:22px 20px;opacity:0;transform:translateY(14px);transition:.6s ease}
  .lread.on{opacity:1;transform:none}
  .lread .dear{font-family:var(--serif-zh);font-size:16px;color:#5C564C;margin-bottom:8px}
  .lread .lb{font-family:var(--serif-zh);font-size:15.5px;line-height:2;white-space:pre-wrap;word-break:break-word}
  .lread .lfrom{text-align:right;font-family:var(--serif-en);font-style:italic;font-size:14px;color:var(--muted);margin-top:14px}
  .lrow{display:flex;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}
  .lrow .lt{flex:1;min-width:0}.lrow .lt div{font-size:14px}.lrow .lt small{display:block;font-size:12px;color:var(--muted);margin-top:2px}
  .lrow .tag{font-size:11px;padding:3px 9px;border-radius:999px;border:1px solid var(--line);color:var(--muted);white-space:nowrap}
  .lrow.ready{cursor:pointer}.lrow.ready .tag{background:#6E604F;color:#FBF8F2;border-color:#6E604F}
  .lrow.done{cursor:pointer}
  @media (prefers-reduced-motion:reduce){.lstage *,.lread{transition:none!important}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- 数据 ---------- */
  function load() {
    const c = creds(); if (!c) return;
    data = store.get("letters", null);
    DB.letterList(c.phone, c.code).then(x => {
      if (!client) return;
      if (x && x.ok) { data = x; store.set("letters", x); renderToday(); }
      else if (x && x.error === "not_ready") { data = { ok: false, error: "not_ready" }; renderToday(); }
    }).catch(() => {});
  }
  const list = () => (data && data.ok && data.letters) || [];

  /* ---------- 首页卡片 ---------- */
  function card() {
    if (data && data.error === "not_ready") return "";
    const L = list(), td = torDay();
    const arrived = L.filter(x => x.deliver <= td && !x.opened).sort((a, b) => a.deliver.localeCompare(b.deliver))[0];
    if (arrived) return `<section><div class="lcard arrived">
      <div class="eyebrow">${w("eyebrow")}</div>
      <h2>${w("arrivedT")}</h2><p class="sub" style="margin-top:4px">${w("arrivedS", { a: fmtL(arrived.written) })}</p>
      <div class="lacts">${L.length > 1 ? `<button class="linkbtn" data-lmine>${w("mine", { n: L.length })}</button>` : `<span class="lenv"></span>`}<button class="btn sm solid" data-lopen="${esc(arrived.id)}">${w("openIt")}</button></div></div></section>`;
    const way = L.filter(x => x.deliver > td);
    const nx = way[0];
    return `<section><div class="lcard">
      <div class="eyebrow">${w("eyebrow")}</div>
      <h2>${w("cardT")}</h2><p class="sub" style="margin-top:4px">${w("cardS")}</p>
      ${nx ? `<div class="lway"><span class="lenv"></span><div><b>${w("onWay", { n: way.length })}</b><div class="sub" style="font-size:12px">${daysTo(nx.deliver) === 1 ? w("nextTmr") : w("nextIn", { a: fmtL(nx.deliver), d: daysTo(nx.deliver) })}</div></div></div>` : ""}
      <div class="lacts">${L.length ? `<button class="linkbtn" data-lmine>${w("mine", { n: L.length })}</button>` : "<span></span>"}<button class="btn sm ${nx ? "ghost" : "solid"}" data-lwrite>${w("write")}</button></div>
    </div></section>`;
  }

  /* ---------- 弹出层 ---------- */
  let opener = null;
  function sheet(html) {
    let el = document.getElementById("lsheet");
    if (!el) { el = document.createElement("div"); el.id = "lsheet"; el.className = "cgsheet lsheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.tabIndex = -1; document.body.appendChild(el); el.addEventListener("click", onSheet); el.addEventListener("input", onInput); el.addEventListener("change", onInput); opener = document.activeElement; }
    document.documentElement.style.overflow = "hidden";
    el.innerHTML = html; el.scrollTop = 0; try { el.focus({ preventScroll: true }); } catch (e) {}
    return el;
  }
  function closeSheet() {
    const el = document.getElementById("lsheet"); if (el) el.remove();
    document.documentElement.style.overflow = "";
    if (client) renderToday();
    if (opener && document.contains(opener)) try { opener.focus(); } catch (e) {}
    opener = null;
  }
  const top = (left) => `<div class="cgtop"><span class="eyebrow">${left || w("eyebrow")}</span><button type="button" class="btn ghost" data-lclose style="padding:6px 14px">${w("close")}</button></div>`;

  /* ---------- 写信 ---------- */
  function arriveOn() {
    const td = torDay();
    if (draft.months) return addM(td, draft.months);
    return draft.on && draft.on >= addM(td, 1) && draft.on <= addM(td, 36) ? draft.on : "";
  }
  function writeHtml() {
    const td = torDay(), dl = arriveOn(), ph = W[lang].ph[Math.floor(Math.random() * 4)];
    const opt = (m, k) => `<button type="button" class="${draft.months === m ? "on" : ""}" data-lm="${m}">${w(k)}</button>`;
    return top() + `<h1 style="margin-top:14px">${w("wTitle")}</h1><p class="sub">${w("wLead")}</p>
      <div class="paper"><div class="dear">${w("dear")}</div>
        <textarea id="lbody" maxlength="2000" placeholder="${esc(ph)}" aria-label="${esc(w("wTitle"))}">${esc(draft.body)}</textarea>
        <div class="lcount" id="lcount">${w("count", { n: draft.body.length })}</div></div>
      <h3>${w("when")}</h3>
      <div class="lopts">${opt(3, "m3")}${opt(6, "m6")}${opt(12, "m12")}${opt(0, "custom")}</div>
      ${draft.months === 0 ? `<input type="date" id="lon" min="${addM(td, 1)}" max="${addM(td, 36)}" value="${esc(draft.on)}">` : ""}
      <div class="larrive" id="larrive">${dl ? w("arrive", { a: fmtL(dl) }) : w("pick")}</div>
      <label class="lshare"><input type="checkbox" id="lshare" ${draft.share ? "checked" : ""}><div>${w("share")}<small>${w("shareS")}</small></div></label>
      <p class="lnote">${w("sealNote")}</p>
      <button type="button" class="btn solid full" data-lseal ${draft.busy ? "disabled" : ""}>${w(draft.busy ? "sealing" : "seal")}</button>`;
  }
  function openWrite() { draft = { body: draft.body || "", months: draft.months ?? 6, on: draft.on || "", share: !!draft.share, busy: false }; sheet(writeHtml()); }
  function onInput(e) {
    if (e.target.id === "lbody") { draft.body = e.target.value; const c = document.getElementById("lcount"); if (c) c.textContent = w("count", { n: draft.body.length }); }
    if (e.target.id === "lshare") draft.share = e.target.checked;
    if (e.target.id === "lon") { draft.on = e.target.value; const a = document.getElementById("larrive"); const dl = arriveOn(); if (a) a.textContent = dl ? w("arrive", { a: fmtL(dl) }) : w("pick"); }
  }
  async function seal() {
    if (draft.busy) return;
    if (!draft.body.trim()) return toast(w("eEmpty"));
    const dl = arriveOn(); if (!dl) return toast(w("eDate"));
    draft.busy = true; sheet(writeHtml());
    const c = creds(); let r;
    try { r = await DB.letterWrite(c.phone, c.code, draft.body, draft.months, draft.months ? null : draft.on, draft.share); } catch (e) { r = { ok: false, error: "network" }; }
    if (!r || !r.ok) { draft.busy = false; sheet(writeHtml()); return toast(w(ERR[r && r.error] || "eNet")); }
    data = data && data.ok ? data : { ok: true, letters: [] };
    data.letters.push({ id: r.id, written: r.written, deliver: r.deliver, share: r.share, ready: false, opened: false, body: null });
    data.letters.sort((a, b) => a.deliver.localeCompare(b.deliver)); store.set("letters", data);
    draft = { body: "", months: 6, on: "", share: false, busy: false };
    const hasMail = !!(typeof contact !== "undefined" && contact && contact.email);
    // 动画：信纸落进信封 → 合上 → 盖火漆
    const el = sheet(top() + `<div class="lstage open up nowax" id="lst"><div class="back"></div><div class="page"></div><div class="front"></div><div class="flap"></div><div class="wax">ONEA</div></div>
      <div class="lmsg" id="lmsg" style="opacity:0;transition:opacity .5s"><div class="eyebrow">Sealed · ${esc(fmtL(r.written))}</div><h1>${w("sealedT")}</h1>
      <p>${w(hasMail ? "sealedS" : "sealedNoMail", { a: "<b style=\"color:var(--ink);font-weight:500\">" + esc(fmtL(r.deliver)) + "</b>" })}</p>
      <button type="button" class="btn solid full" data-lclose style="margin-top:22px">${w("done")}</button></div>`);
    const s = el.querySelector("#lst"), m = el.querySelector("#lmsg");
    requestAnimationFrame(() => requestAnimationFrame(() => {
      s.classList.remove("up"); s.classList.add("closed");
      setTimeout(() => s.classList.remove("open"), 1100);
      setTimeout(() => s.classList.remove("nowax"), 1750);
      setTimeout(() => { m.style.opacity = 1; }, 2050);
    }));
  }

  /* ---------- 拆信 ---------- */
  async function openLetter(id, replay) {
    const c = creds(); let r;
    try { r = await DB.letterOpen(c.phone, c.code, id); } catch (e) { r = { ok: false, error: "network" }; }
    if (!r || !r.ok) return toast(w(ERR[r && r.error] || "eNet"));
    const x = list().find(y => y.id === id); if (x) { x.opened = true; x.body = r.body; x.ready = true; store.set("letters", data); }
    const book = (typeof CFG !== "undefined" && CFG.bookingUrl) || "../book/";
    const el = sheet(top(`Letter · ${esc(fmtL(r.written))}`) + `
      ${replay ? "" : `<div class="lstage closed" id="lst"><div class="back"></div><div class="page"></div><div class="front"></div><div class="flap"></div><div class="wax">ONEA</div></div>`}
      <div class="lread ${replay ? "on" : ""}" id="lread"><div class="dear">${w("dear")}</div><div class="lb">${esc(r.body)}</div><div class="lfrom">— ${w("from", { a: esc(fmtL(r.written)) })}</div></div>
      <div id="lafter" style="${replay ? "" : "opacity:0;transition:opacity .5s"}">
        <a class="btn solid full" href="${esc(book)}" target="_blank" rel="noopener" style="margin-top:20px">${w("bookNext")}</a>
        <button type="button" class="btn ghost full" data-lwrite style="margin-top:8px">${w("writeAgain")}</button></div>`);
    if (replay) return;
    const s = el.querySelector("#lst"), rd = el.querySelector("#lread"), af = el.querySelector("#lafter");
    setTimeout(() => s.classList.add("nowax"), 350);
    setTimeout(() => s.classList.add("open"), 800);
    setTimeout(() => s.classList.add("up"), 1400);
    setTimeout(() => { s.style.transition = "opacity .5s,height .5s,margin .5s"; s.style.opacity = 0; }, 2600);
    setTimeout(() => { s.remove(); rd.classList.add("on"); }, 3100);
    setTimeout(() => { af.style.opacity = 1; }, 3600);
  }

  /* ---------- 我的信 ---------- */
  function openMine() {
    const L = list(), td = torDay();
    const row = x => {
      const ready = x.deliver <= td;
      return `<div class="lrow ${ready ? (x.opened ? "done" : "ready") : ""}" ${ready ? `data-lopen="${esc(x.id)}" ${x.opened ? "data-replay" : ""}` : ""}>
        <span class="lenv"></span>
        <div class="lt"><div>${ready ? w("writtenOn", { a: fmtL(x.written) }) : w("sealedRow", { a: fmtL(x.deliver) })}</div>
          <small>${ready ? w("sealedRow", { a: fmtL(x.deliver) }) : w("writtenOn", { a: fmtL(x.written) }) + " · " + w("daysLeft", { d: daysTo(x.deliver) })}${x.share ? " · " + w("shared") : ""}</small></div>
        <span class="tag">${ready ? (x.opened ? w("read") : w("unread")) : "🔒"}</span></div>`;
    };
    sheet(top() + `<h1 style="margin-top:14px">${w("mineT")}</h1><p class="sub">${w("mineS")}</p>
      <div style="margin-top:10px">${L.length ? L.slice().sort((a, b) => b.deliver.localeCompare(a.deliver)).map(row).join("") : `<p class="sub">${w("none")}</p>`}</div>
      <button type="button" class="btn solid full" data-lwrite style="margin-top:22px">${w("write")}</button>`);
  }

  /* ---------- 事件 ---------- */
  function onSheet(e) {
    if (e.target.closest("[data-lclose]")) return closeSheet();
    const m = e.target.closest("[data-lm]"); if (m) { draft.months = +m.dataset.lm; sheet(writeHtml()); return; }
    if (e.target.closest("[data-lseal]")) return seal();
    if (e.target.closest("[data-lwrite]")) return openWrite();
    const o = e.target.closest("[data-lopen]"); if (o) return openLetter(o.dataset.lopen, o.hasAttribute("data-replay"));
  }
  document.addEventListener("click", e => {
    if (!document.getElementById("v-today") || !document.getElementById("v-today").contains(e.target)) return;
    if (e.target.closest("[data-lwrite]")) return openWrite();
    if (e.target.closest("[data-lmine]")) return openMine();
    const o = e.target.closest("[data-lopen]"); if (o) return openLetter(o.dataset.lopen, false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && document.getElementById("lsheet")) closeSheet(); });

  window.LETTERS = { load, card, reset: () => { data = null; } };
  if (typeof client !== "undefined" && client) { load(); renderToday(); }
})();
