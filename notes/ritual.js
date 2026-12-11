/* THE ONEA · 一签一念 抽签仪式（签筒动画 + 双面签卡 + 保存图片）
   客人 app（/app）和店内二维码页（/notes）共用。
   ONEA_RITUAL.play(note, opts)  — 摇签筒 → 出签 → 签卡
   ONEA_RITUAL.show(note, opts)  — 直接打开签卡（签册里回看）
   opts: { total: 50, logo: "../guide/img/logo.png", date: "2026-11-30"(可选), onClose() } */
(function () {
  const CSS = `
.rt-ov{position:fixed;inset:0;z-index:100;background:radial-gradient(circle at 50% 18%,#fff 0%,#F7F6F2 55%,#EEE9DF 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(18px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));opacity:0;transition:opacity .35s ease;overflow-y:auto;color:#1E1E1E;-webkit-tap-highlight-color:transparent}
.rt-ov.in{opacity:1}
.rt-x{position:absolute;top:calc(14px + env(safe-area-inset-top));right:16px;width:38px;height:38px;border-radius:50%;border:1px solid #E2DCD0;background:#FBFAF7;font-size:15px;color:#8A8478;cursor:pointer}
.rt-cap{text-align:center;margin-bottom:26px}
.rt-cap .e{font-family:'Cormorant Garamond',serif;font-size:11px;letter-spacing:.3em;color:#8A8478;text-transform:uppercase}
.rt-cap .z{font-family:'Noto Serif SC',serif;font-size:15px;margin-top:8px;letter-spacing:.12em}
.rt-cap .n{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:15px;color:#8A8478;margin-top:2px}
/* 签筒 */
.rt-vessel{position:relative;width:170px;height:250px}
.rt-slips{position:absolute;left:50%;bottom:150px;width:120px;height:110px;transform:translateX(-50%)}
.rt-slip{position:absolute;bottom:0;width:30px;height:96px;border-radius:3px 3px 0 0;background:#FDFBF7;border:1px solid #E2DCD0;box-shadow:0 2px 6px rgba(30,30,30,.05);font-family:'Cormorant Garamond',serif;font-size:7px;letter-spacing:.12em;color:#A69F92;padding:7px 0 0 5px;transform-origin:bottom center}
.rt-slip:nth-child(1){left:16px;transform:rotate(-12deg);height:88px}
.rt-slip:nth-child(2){left:40px;transform:rotate(-3deg);height:100px}
.rt-slip:nth-child(3){left:64px;transform:rotate(9deg);height:92px}
.rt-slip.hero{left:46px;transform:rotate(3deg);height:104px;border-color:#C9B79A;color:#9C8B6E;z-index:2}
.rt-mouth{position:absolute;left:50%;bottom:136px;width:150px;height:30px;margin-left:-75px;border-radius:50%;background:linear-gradient(180deg,#D3CBBD,#E9E3D8);box-shadow:inset 0 5px 10px rgba(30,30,30,.16);z-index:3}
.rt-body{position:absolute;left:50%;bottom:14px;width:150px;height:138px;margin-left:-75px;border-radius:8px 8px 26px 26px;background:linear-gradient(180deg,#F5F1E9 0%,#EEE9DF 60%,#D7CFC1 61%,#CDC4B5 100%);box-shadow:inset 12px 0 22px -10px rgba(255,255,255,.8),inset -14px 0 24px -10px rgba(30,30,30,.12),0 26px 40px -16px rgba(30,30,30,.22);z-index:2;display:flex;align-items:center;justify-content:center}
.rt-body span{font-family:'Cormorant Garamond',serif;font-size:11px;letter-spacing:.34em;color:#A69F92;margin-top:-26px;padding-left:.34em}
.rt-shadow{position:absolute;left:50%;bottom:0;width:130px;height:12px;margin-left:-65px;border-radius:50%;background:rgba(30,30,30,.1);filter:blur(5px)}
.rt-vessel.idle{animation:rtBreathe 5s ease-in-out infinite}
.rt-vessel.shake{animation:rtSway .5s ease-in-out 3}
.rt-vessel.shake .rt-slip{animation:rtJiggle .25s ease-in-out 6 alternate}
.rt-vessel.rise .rt-slip.hero{transition:transform 1s cubic-bezier(.22,1,.36,1),opacity .9s ease .25s;transform:translateY(-110px) rotate(0) scale(1.08);opacity:0}
@keyframes rtBreathe{50%{transform:translateY(-4px)}}
@keyframes rtSway{25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
@keyframes rtJiggle{to{margin-bottom:5px}}
.rt-go{margin-top:28px;border:1px solid #1E1E1E;background:#1E1E1E;color:#F7F6F2;font:inherit;font-family:'Noto Sans SC',sans-serif;font-size:13px;letter-spacing:.1em;padding:13px 30px;border-radius:999px;cursor:pointer}
.rt-go:disabled{opacity:.4}
/* 签卡 */
.rt-cardwrap{display:none;flex-direction:column;align-items:center;animation:rtUp .7s cubic-bezier(.22,1,.36,1)}
.rt-draw{display:flex;flex-direction:column;align-items:center}
.rt-ov.card .rt-cardwrap{display:flex}.rt-ov.card .rt-draw{display:none}
@keyframes rtUp{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}
.rt-card{--h:min(66vh,520px);height:var(--h);width:calc(var(--h) / 2);perspective:1400px;cursor:pointer;user-select:none;-webkit-user-select:none}
@media(max-height:620px){.rt-card{--h:min(60vh,440px)}}
.rt-inner{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .85s cubic-bezier(.22,1,.36,1)}
.rt-inner.flip{transform:rotateY(180deg)}
.rt-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:14px;background:#FDFBF7;border:1px solid #E6DFD3;box-shadow:0 26px 50px -16px rgba(30,30,30,.16),0 8px 18px -8px rgba(30,30,30,.06);padding:11px}
.rt-back{transform:rotateY(180deg)}
.rt-frame{height:100%;border:1px solid #D9CBB3;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;padding:22px 14px 18px}
.rt-logo{width:62%;max-width:150px;height:auto;display:block}
.rt-tiny{font-family:'Cormorant Garamond',serif;font-size:9.5px;letter-spacing:.26em;color:#A69F92;text-transform:uppercase;margin-top:8px}
.rt-num{font-family:'Cormorant Garamond',serif;font-size:13px;letter-spacing:.26em;color:#9C8B6E;margin-top:4px}
.rt-vt{writing-mode:vertical-rl;font-family:'Noto Serif SC',serif;font-size:clamp(19px,3.2vh,25px);letter-spacing:.24em;line-height:1;color:#1E1E1E;text-shadow:0 1px 0 #fff;max-height:64%}
.rt-vt.long{font-size:clamp(17px,2.7vh,21px);letter-spacing:.14em}
.rt-ent{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:15.5px;line-height:1.35;color:#3D3A35}
.rt-enbig{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:clamp(24px,4vh,32px);line-height:1.25;color:#1E1E1E;padding:0 6px;text-shadow:0 1px 0 #fff}
.rt-be.big{font-size:clamp(17px,2.8vh,21px);line-height:1.5;padding:0 4px}
.rt-hint{font-size:9.5px;letter-spacing:.1em;color:#A69F92;margin-top:8px}
.rt-rule{width:26px;height:1px;background:#C9B79A;margin:14px auto}
.rt-bz{font-family:'Noto Serif SC',serif;font-size:clamp(12.5px,2vh,14px);line-height:1.95;letter-spacing:.06em;color:#3D3A35}
.rt-be{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:clamp(14px,2.2vh,16px);line-height:1.45;color:#5C564C}
.rt-sig{font-family:'Cormorant Garamond',serif;font-size:10px;letter-spacing:.24em;color:#3D3A35}
.rt-sig i{display:block;letter-spacing:.02em;color:#A69F92;font-size:11px;margin-top:2px}
.rt-date{font-size:10px;color:#A69F92;letter-spacing:.08em;margin-top:4px}
.rt-acts{display:flex;gap:9px;flex-wrap:wrap;justify-content:center;margin-top:20px}
.rt-btn{border:1px solid #D9D2C4;background:#FBFAF7;color:#1E1E1E;font:inherit;font-family:'Noto Sans SC',sans-serif;font-size:12px;letter-spacing:.06em;padding:10px 16px;border-radius:999px;cursor:pointer}
.rt-btn.solid{background:#1E1E1E;border-color:#1E1E1E;color:#F7F6F2}
/* 保存图片 */
.rt-save{position:fixed;inset:0;z-index:110;background:rgba(30,30,30,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(20px + env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom));gap:14px}
.rt-save img{max-height:70vh;max-width:88vw;border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.35);-webkit-touch-callout:default;user-select:auto}
.rt-save p{color:#F7F6F2;font-size:13px;text-align:center;line-height:1.7;font-family:'Noto Sans SC',sans-serif}
.rt-save p small{display:block;color:#C9C2B4;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:14px}
.rt-save .row{display:flex;gap:10px}
.rt-save a,.rt-save button{border:1px solid #6D675E;background:none;color:#F7F6F2;font:inherit;font-size:12px;padding:9px 16px;border-radius:999px;text-decoration:none;cursor:pointer;font-family:'Noto Sans SC',sans-serif}
`;
  let styled = false;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  function style() { if (styled) return; styled = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
  function fmtDate(d) {
    if (!d) return "";
    const [y, m, dd] = d.split("-").map(Number);
    const en = new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-CA", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
    return `${y}.${m}.${dd} · ${en}`;
  }

  function open(note, opts, withDraw) {
    style();
    const total = opts.total || 50, logo = opts.logo || "../guide/img/logo.png";
    const en = opts.lang === "en", L = (zh, e) => en ? e : `${zh} · ${e}`;   // 英文模式只显示英文
    const ov = document.createElement("div");
    ov.className = "rt-ov" + (withDraw ? "" : " card");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = `
      <button class="rt-x" aria-label="${en ? "Close" : "关闭 Close"}">✕</button>
      <div class="rt-draw">
        <div class="rt-cap"><div class="e">The ONEA · Healing Notes</div>${en ? `<div class="n" style="font-size:21px;margin-top:10px">A gentle note, just for you</div>` : `<div class="z">今天，抽一张给自己的温柔提醒</div><div class="n">A gentle note, just for you</div>`}</div>
        <div class="rt-vessel idle"><div class="rt-slips"><div class="rt-slip">ONEA</div><div class="rt-slip">ONEA</div><div class="rt-slip">ONEA</div><div class="rt-slip hero">ONEA</div></div><div class="rt-mouth"></div><div class="rt-body"><span>ONEA</span></div><div class="rt-shadow"></div></div>
        <button class="rt-go">${L("轻触签筒，摇出一签", "Tap the vessel to draw")}</button>
      </div>
      <div class="rt-cardwrap">
        <div class="rt-card" title="翻面 Flip"><div class="rt-inner">
          <div class="rt-face"><div class="rt-frame">
            <div style="display:flex;flex-direction:column;align-items:center"><img class="rt-logo" src="${esc(logo)}" alt="The ONEA"><div class="rt-tiny">${en ? "Healing Note" : "Healing Note · 一签一念"}</div><div class="rt-num">${note.id} / ${total}</div></div>
            ${en ? `<div class="rt-enbig">${esc(note.enT)}</div>` : `<div class="rt-vt${[...note.zhT].length > 7 ? " long" : ""}">${esc(note.zhT)}</div>`}
            <div>${en ? "" : `<div class="rt-ent">${esc(note.enT)}</div>`}<div class="rt-hint">${L("轻触翻面", "Tap to flip")}</div></div>
          </div></div>
          <div class="rt-face rt-back"><div class="rt-frame">
            <div><div class="rt-num" style="margin:0">${note.id} / ${total}</div><div class="rt-rule" style="margin-bottom:0"></div></div>
            <div>${en ? `<div class="rt-be big">${esc(note.enB)}</div>` : `<div class="rt-bz">${esc(note.zhB)}</div><div class="rt-rule"></div><div class="rt-be">${esc(note.enB)}</div>`}</div>
            <div class="rt-sig">THE ONEA<i>Slow beauty, one ritual.</i>${opts.date ? `<div class="rt-date">${esc(en ? fmtDate(opts.date).split(" · ")[1] : fmtDate(opts.date))}</div>` : ""}</div>
          </div></div>
        </div></div>
        <div class="rt-acts">
          <button class="rt-btn" data-a="flip">${L("翻面", "Flip")}</button>
          <button class="rt-btn solid" data-a="save">${en ? "Save / Share" : "存为图片 · Save"}</button>
          <button class="rt-btn" data-a="close">${esc(opts.doneLabel || L("完成", "Done"))}</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const prevOverflow = document.body.style.overflow; document.body.style.overflow = "hidden";
    requestAnimationFrame(() => ov.classList.add("in"));
    const close = () => { ov.classList.remove("in"); setTimeout(() => { ov.remove(); document.body.style.overflow = prevOverflow; opts.onClose && opts.onClose(); }, 300); };
    const inner = ov.querySelector(".rt-inner");
    ov.querySelector(".rt-x").onclick = close;
    ov.querySelector(".rt-card").onclick = () => inner.classList.toggle("flip");
    ov.querySelector(".rt-acts").onclick = e => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (a === "flip") inner.classList.toggle("flip");
      if (a === "close") close();
      if (a === "save") saveImage(note, { total, logo, date: opts.date, lang: opts.lang });
    };
    const img = new Image(); img.src = logo;   // 预载 logo
    if (withDraw) {
      const v = ov.querySelector(".rt-vessel"), go = ov.querySelector(".rt-go");
      const start = () => {
        if (go.disabled) return; go.disabled = true;
        v.classList.remove("idle"); v.classList.add("shake");
        setTimeout(() => { v.classList.remove("shake"); v.classList.add("rise"); }, 1500);
        setTimeout(() => ov.classList.add("card"), 2450);
      };
      go.onclick = start; v.onclick = start;
    }
    return { close };
  }

  /* ---------- 保存图片：1080×1920，弹出后长按保存（微信 / iPhone 都能用） ---------- */
  async function saveImage(note, o) {
    try { await Promise.all([
      document.fonts.load('400 60px "Noto Serif SC"', note.zhT + note.zhB),
      document.fonts.load('italic 400 50px "Cormorant Garamond"', note.enT),
      document.fonts.load('500 24px "Cormorant Garamond"', "THE ONEA")]); } catch (e) {}
    const logo = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = o.logo; });
    const W = 1080, H = 1920, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(W / 2, 260, 40, W / 2, 900, 1300); g.addColorStop(0, "#FFFFFF"); g.addColorStop(.55, "#F7F6F2"); g.addColorStop(1, "#EEE9DF");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const cw = 760, ch = 1520, cx = (W - cw) / 2, cy = (H - ch) / 2;
    x.save(); x.shadowColor = "rgba(30,30,30,.13)"; x.shadowBlur = 60; x.shadowOffsetY = 24; x.fillStyle = "#FDFBF7"; rr(x, cx, cy, cw, ch, 30); x.fill(); x.restore();
    x.strokeStyle = "#E6DFD3"; x.lineWidth = 2; rr(x, cx, cy, cw, ch, 30); x.stroke();
    x.strokeStyle = "#D9CBB3"; x.lineWidth = 2; rr(x, cx + 30, cy + 30, cw - 60, ch - 60, 18); x.stroke();
    x.textAlign = "center"; x.textBaseline = "alphabetic";
    let y = cy + 110;
    if (logo) { const lw = 330, lh = lw * logo.height / logo.width; x.drawImage(logo, W / 2 - lw / 2, y, lw, lh); y += lh + 50; }
    else { x.fillStyle = "#1E1E1E"; x.font = '500 44px "Cormorant Garamond", serif'; x.fillText("T H E   O N E A", W / 2, y + 40); y += 100; }
    const en = o.lang === "en";
    x.fillStyle = "#A69F92"; x.font = '400 20px "Cormorant Garamond", serif'; x.fillText(spaced("HEALING NOTE") + (en ? "" : "  ·  一签一念"), W / 2, y); y += 46;
    x.fillStyle = "#9C8B6E"; x.font = '400 30px "Cormorant Garamond", serif'; x.fillText(`${note.id}  /  ${o.total}`, W / 2, y); y += 110;
    if (en) {   // 英文版：大标题 + 英文内容，留白更多
      x.font = 'italic 400 76px "Cormorant Garamond", serif'; const tl = countEn(x, note.enT, cw - 150);
      x.font = 'italic 400 46px "Cormorant Garamond", serif'; const bl = countEn(x, note.enB, cw - 170);
      const block = (tl - 1) * 90 + 60 + 100 + (bl - 1) * 62 + 60;   // 文字块高度，放在卡片中间
      y += Math.max(40, (cy + ch - 220 - y - block) / 2);
      x.fillStyle = "#1E1E1E"; x.font = 'italic 400 76px "Cormorant Garamond", serif'; y = wrapEn(x, note.enT, W / 2, y, cw - 150, 90) + 60;
      x.strokeStyle = "#C9B79A"; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 40, y); x.lineTo(W / 2 + 40, y); x.stroke(); y += 100;
      x.fillStyle = "#3D3A35"; x.font = 'italic 400 46px "Cormorant Garamond", serif'; wrapEn(x, note.enB, W / 2, y, cw - 170, 62);
    } else {
      x.fillStyle = "#1E1E1E"; x.font = '400 58px "Noto Serif SC", serif'; y = wrapZh(x, note.zhT, W / 2, y, cw - 160, 80) + 66;
      x.fillStyle = "#3D3A35"; x.font = 'italic 400 46px "Cormorant Garamond", serif'; y = wrapEn(x, note.enT, W / 2, y, cw - 160, 58) + 30;
      x.strokeStyle = "#C9B79A"; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - 40, y); x.lineTo(W / 2 + 40, y); x.stroke(); y += 84;
      x.fillStyle = "#3D3A35"; x.font = '400 32px "Noto Serif SC", serif'; y = wrapZh(x, note.zhB, W / 2, y, cw - 190, 60) + 70;
      x.fillStyle = "#5C564C"; x.font = 'italic 400 36px "Cormorant Garamond", serif'; wrapEn(x, note.enB, W / 2, y, cw - 190, 48);
    }
    x.fillStyle = "#3D3A35"; x.font = '500 24px "Cormorant Garamond", serif'; x.fillText(spaced("THE ONEA"), W / 2, cy + ch - 150);
    x.fillStyle = "#A69F92"; x.font = 'italic 400 28px "Cormorant Garamond", serif'; x.fillText("Slow beauty, one ritual.", W / 2, cy + ch - 110);
    if (o.date) { x.font = '400 20px "Cormorant Garamond", serif'; x.fillText(en ? fmtDate(o.date).split(" · ")[1] : fmtDate(o.date), W / 2, cy + ch - 74); }
    if (en) { x.fillStyle = "#8A8478"; x.font = '400 28px "Cormorant Garamond", serif'; x.fillText("@theonea.ca  ·  Opening soon in London, ON", W / 2, cy + ch + 115); }
    let url; try { url = c.toDataURL("image/png"); } catch (e) { return; }
    const fname = `THE-ONEA-Note-${note.id}.png`;
    const blob = await new Promise(r => { try { c.toBlob(r, "image/png"); } catch (e) { r(null); } });
    const file = blob && typeof File === "function" ? new File([blob], fname, { type: "image/png" }) : null;
    const canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
    const sv = document.createElement("div"); sv.className = "rt-save";
    sv.innerHTML = `<img src="${url}" alt="${esc(en ? note.enT : note.zhT + " · " + note.enT)}">
      <p>${en ? "Press and hold the image to save it" : `长按图片，保存到相册<small>Press and hold the image to save it</small>`}</p>
      <div class="row">${canShare ? `<button type="button" data-s="share">${en ? "Share to Story" : "分享 · Share"}</button>` : ""}<a href="${url}" download="${fname}">${en ? "Download" : "下载 · Download"}</a><button type="button" data-s="close">${en ? "Close" : "关闭 · Close"}</button></div>`;
    sv.querySelector('[data-s="close"]').onclick = () => sv.remove();
    const sb = sv.querySelector('[data-s="share"]');
    if (sb) sb.onclick = () => navigator.share({ files: [file] }).catch(() => {});   // 手机上可直接选 Instagram → Story
    sv.onclick = e => { if (e.target === sv) sv.remove(); };
    document.body.appendChild(sv);
  }
  const spaced = s => s.split("").join(" ");
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  const NOSTART = "，。、；：！？）」』”’…—";
  function wrapZh(x, t, cx, y, max, lh) {
    let line = "";
    for (const ch of t) {
      if (line && x.measureText(line + ch).width > max && !NOSTART.includes(ch)) { x.fillText(line, cx, y); y += lh; line = ch; }
      else line += ch;
    }
    if (line) x.fillText(line, cx, y);
    return y;
  }
  function countEn(x, t, max) {
    let line = "", n = 1;
    t.split(" ").forEach(w => { const test = line ? line + " " + w : w; if (line && x.measureText(test).width > max) { n++; line = w; } else line = test; });
    return n;
  }
  function wrapEn(x, t, cx, y, max, lh) {
    let line = "";
    t.split(" ").forEach(w => { const test = line ? line + " " + w : w; if (line && x.measureText(test).width > max) { x.fillText(line, cx, y); y += lh; line = w; } else line = test; });
    if (line) x.fillText(line, cx, y);
    return y;
  }

  window.ONEA_RITUAL = {
    play: (note, opts = {}) => open(note, opts, true),
    show: (note, opts = {}) => open(note, opts, false),
    saveImage
  };
})();
