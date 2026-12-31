/* THE ONEA — 礼品卡的节日图案。app、gift.html、gift-open.html、giftcard-maker.html 共用。
   只换底色和图案，礼卡的尺寸、文字和排版不变；不在节日日期内就是原来的礼卡。
   加新节日：在 THEMES 里加一项（from / to = 自动换上和换回的日期，含当天），再在 ART 里画图案（240×300 的格子，放在卡面右侧）。
   id 会写进礼卡链接里，已送出的礼卡一直保持当时的图案，所以用过的 id 不要删。 */
(function () {
  const THEMES = [
    { id: "cny-2027", zh: "春节版", from: "2027-01-09", to: "2027-02-20",   // 2027 春节 2 月 6 日，元宵 2 月 20 日
      bg: ["#B23E35", "#8F2B27"], ink: "#FBEBCB", soft: "#EFCF9F", line: "rgba(233,199,143,.45)" }
  ];
  const petal = (x, y, r, s, k, f) => ({ d: "M0 0C-24-18-20-56 0-72C20-56 24-18 0 0Z", t: [x, y, r + k[0], s * k[1]], f });
  const magnolia = (x, y, s, r) => [
    [[-62, .9], "#E8C6BA"], [[62, .9], "#E8C6BA"], [[-34, 1], "#F5DFD5"], [[34, 1], "#F5DFD5"], [[0, 1.08], "#FFF6EE"]
  ].map(([k, f]) => petal(x, y, r, s, k, f)).concat([
    { d: "M0 0C-7-14-5-34 0-50M0 0C6-12 6-26 4-38", t: [x, y, r, s], s: "#D9A797", w: 1 },
    { d: "M-9-3Q0 12 9-3Q0-10-9-3Z", t: [x, y, r, s], f: "#5F3226" }]);
  const bud = (x, y, r) => [petal(x, y, r, .5, [-9, 1], "#E8C6BA"), petal(x, y, r, .5, [9, 1], "#FFF6EE"), { d: "M-6-2Q0 9 6-2Q0-9-6-2Z", t: [x, y, r, .9], f: "#5F3226" }];
  const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const ART = {
    "cny-2027": [   // 暖月 + 玉兰
      { d: ring(146, 162, 76), f: "#C2503F" }, { d: ring(146, 162, 83), s: "#E3BD7E", w: 1 },
      { d: "M262 276C206 268 160 240 124 206S66 160 54 112", s: "#54291F", w: 5.5 },
      { d: "M170 248C172 212 178 180 188 150", s: "#54291F", w: 4 },
      { d: "M206 263C214 246 218 234 222 222", s: "#54291F", w: 3 },
      ...magnolia(188, 152, .92, 10), ...magnolia(54, 114, .7, -14), ...magnolia(120, 204, .7, -6), ...bud(222, 222, 22)]
  };
  const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
  const byId = id => THEMES.find(c => c.id === id) || null;
  const now = iso => { const d = iso || today(); return THEMES.find(c => c.from <= d && d <= c.to) || null; };
  // 横版 480×300，竖版 380×502
  const box = tall => tall ? { w: 380, h: 502, x: 140, y: 104, k: 1 } : { w: 480, h: 300, x: 266, y: 8, k: .86 };
  function svg(c, tall) {
    const b = box(tall), p = o => `<path d="${o.d}" fill="${o.f || "none"}"${o.s ? ` stroke="${o.s}" stroke-width="${o.w}" stroke-linecap="round"` : ""}${o.t ? ` transform="translate(${o.t[0]} ${o.t[1]}) rotate(${o.t[2]}) scale(${o.t[3]})"` : ""}/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.w} ${b.h}" preserveAspectRatio="xMaxYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c.bg[0]}"/><stop offset="1" stop-color="${c.bg[1]}"/></linearGradient></defs><rect width="${b.w}" height="${b.h}" fill="url(#g)"/><g transform="translate(${b.x} ${b.y}) scale(${b.k})">${ART[c.id].map(p).join("")}</g></svg>`;
  }
  // 给页面上的礼卡换图案；c 为空就恢复原样
  function dress(el, c, tall) {
    if (!el) return;
    el.classList.toggle("fest", !!c);
    el.style.background = c ? `center/cover no-repeat url("data:image/svg+xml,${encodeURIComponent(svg(c, tall))}")` : "";
    for (const k of ["ink", "soft", "line"]) c ? el.style.setProperty("--g-" + k, c[k]) : el.style.removeProperty("--g-" + k);
  }
  // 画到高清图片上（横版卡面，x/y/w = 卡片位置）
  function paint(ctx, c, x, y, w) {
    const b = box(false), k = w / b.w; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const g = ctx.createLinearGradient(0, 0, b.w, b.h); g.addColorStop(0, c.bg[0]); g.addColorStop(1, c.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, b.w, b.h + 2);
    ctx.translate(b.x, b.y); ctx.scale(b.k, b.k); ctx.lineCap = "round";
    for (const o of ART[c.id]) {
      ctx.save(); if (o.t) { ctx.translate(o.t[0], o.t[1]); ctx.rotate(o.t[2] * Math.PI / 180); ctx.scale(o.t[3], o.t[3]); }
      const p = new Path2D(o.d); if (o.f) { ctx.fillStyle = o.f; ctx.fill(p); } if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.w; ctx.stroke(p); } ctx.restore();
    }
    ctx.restore();
  }
  const st = document.createElement("style");
  st.textContent = ".fest,.fest .amt,.fest .code{color:var(--g-ink)!important}.fest .kind,.fest .line,.fest .ln,.fest .top small,.fest .f-bot{color:var(--g-soft)!important}.front.fest::after{border-color:var(--g-line)!important}.gc.fest::after,.gcv.fest::after,.front.fest::before{display:none}";
  document.head.appendChild(st);
  window.GiftArt = { THEMES, byId, now, dress, paint };
})();
