/* THE ONEA — 请柬封面（m1/m2 = 朋友圈版标题，gz/ge = 礼物叫法）。app 和 /invite/ 共用。
   加新节日：在 COVERS 里加一项（from / to = 客人可以选用的日期），再在 ART 里画图案。 */
(function () {
  const COVERS = [
    { id: "newyear-2027", from: "2026-12-27", to: "2027-02-28", home: ["2027-01-23", "2027-02-14"],   // home = 首页显示的日子（2027 春节是 2 月 6 日）
      zh: "新春请柬", en: "Lunar New Year Invitation", tint: "#9C4436", soft: "#F2E3DA", line: "#C9A36A",
      l1: "有些好地方，只想告诉重要的人。", l2: "Some places are only shared with the people who matter.",
      m1: "今年，一起好好照顾自己", m2: "Here's to taking better care of ourselves this year", gz: "新年礼", ge: "New Year gift" },
    { id: "classic", from: "2026-01-01", to: "2099-12-31", zh: "日常请柬", en: "An Invitation", tint: "#6E614F", soft: "#ECE6DA", line: "#B9A67F",
      l1: "有些好地方，只想告诉重要的人。", l2: "Some places are only shared with the people who matter.",
      m1: "把时间，留一点给自己", m2: "Keep a little time for yourself", gz: "小礼物", ge: "little gift" }
  ];
  const coverById = id => COVERS.find(c => c.id === id) || COVERS[COVERS.length - 1];
  const coversOn = iso => COVERS.filter(c => c.from <= iso && iso <= c.to);
  const W = 1080, H = 1440, EN = "'Cormorant Garamond', 'Noto Serif SC', serif", SC = "'Noto Serif SC', 'Songti SC', serif", INK = "#1E1E1E", MUTED = "#7D766A";

  function flower(x, cx, cy, r, rot, fill, core) {
    x.save(); x.translate(cx, cy); x.rotate(rot);
    for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * Math.PI * 2 / 5); x.beginPath(); x.moveTo(0, 0);
      x.bezierCurveTo(-r * .75, -r * .35, -r * .55, -r * 1.12, 0, -r); x.bezierCurveTo(r * .55, -r * 1.12, r * .75, -r * .35, 0, 0);
      x.fillStyle = fill; x.fill(); x.strokeStyle = "rgba(156,68,54,.28)"; x.lineWidth = 1.5; x.stroke(); x.restore(); }
    x.strokeStyle = core; x.fillStyle = core; x.lineWidth = 1.6;
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + .2, q = r * (i % 2 ? .5 : .38); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); x.stroke();
      x.beginPath(); x.arc(Math.cos(a) * q, Math.sin(a) * q, 2.6, 0, 7); x.fill(); }
    x.restore();
  }
  function bud(x, cx, cy, r, fill) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = fill; x.fill(); x.strokeStyle = "rgba(156,68,54,.3)"; x.lineWidth = 1.5; x.stroke(); }
  function limb(x, pts, w0, w1, color) {   // 由粗到细的枝条
    const N = 60, P = t => { const u = 1 - t, [a, b, c, d] = pts; return [0, 1].map(i => u*u*u*a[i] + 3*u*u*t*b[i] + 3*u*t*t*c[i] + t*t*t*d[i]); };
    const L = [], R = [];
    for (let i = 0; i <= N; i++) { const t = i / N, p = P(t), q = P(Math.min(1, t + .01)), o = P(Math.max(0, t - .01)), dx = q[0] - o[0], dy = q[1] - o[1], m = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2;
      L.push([p[0] - dy / m * w, p[1] + dx / m * w]); R.unshift([p[0] + dy / m * w, p[1] - dx / m * w]); }
    x.beginPath(); L.concat(R).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = color; x.fill();
  }
  const ART = {
    "newyear-2027"(x, c) {   // 红月 + 梅枝
      const g = x.createLinearGradient(0, 210, 0, 690); g.addColorStop(0, "#A94C3C"); g.addColorStop(1, "#8C3A2E");
      x.beginPath(); x.arc(540, 450, 238, 0, 7); x.fillStyle = g; x.fill();
      x.beginPath(); x.arc(540, 450, 254, 0, 7); x.strokeStyle = c.line; x.lineWidth = 2; x.stroke();
      const br = "#3E302A";
      limb(x, [[196, 706], [330, 610], [400, 590], [560, 470]], 17, 9, br);
      limb(x, [[560, 470], [660, 396], [720, 380], [846, 268]], 9, 3, br);
      limb(x, [[404, 584], [420, 500], [392, 440], [430, 344]], 8, 2.5, br);
      limb(x, [[618, 428], [700, 450], [742, 500], [826, 506]], 6, 2, br);
      limb(x, [[300, 636], [270, 590], [262, 548], [226, 512]], 6, 2, br);
      const w = "#FBF3EC", p = "#F1CFC4", k = "#C08A3E";
      flower(x, 412, 474, 43, .2, w, k); flower(x, 548, 474, 50, .7, w, k); flower(x, 690, 388, 45, 1.1, p, k); flower(x, 746, 494, 36, .4, w, k);
      flower(x, 330, 612, 40, .9, p, k); flower(x, 430, 350, 30, .1, p, k); flower(x, 798, 312, 30, .6, w, k);
      bud(x, 846, 266, 10, p); bud(x, 828, 508, 11, p); bud(x, 224, 510, 11, p); bud(x, 640, 402, 10, w); bud(x, 262, 552, 9, w); bud(x, 768, 336, 8, p);
    },
    classic(x, c) {   // 拱门 + 枝叶
      const arch = (l, t, r, b) => { const R = (r - l) / 2; x.beginPath(); x.moveTo(l, b); x.lineTo(l, t + R); x.arc(l + R, t + R, R, Math.PI, 0); x.lineTo(r, b); x.closePath(); };
      const g = x.createLinearGradient(0, 200, 0, 700); g.addColorStop(0, "#DED4C2"); g.addColorStop(1, "#C9BBA2");
      arch(350, 206, 730, 700); x.fillStyle = g; x.fill(); arch(334, 190, 746, 700); x.strokeStyle = c.line; x.lineWidth = 2; x.stroke();
      x.fillStyle = "#EFE7D8"; x.beginPath(); x.arc(622, 352, 46, 0, 7); x.fill();
      const leaf = (px, py, a, s, col) => { x.save(); x.translate(px, py); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * .3, -s * .32, s * .8, -s * .26, s, 0); x.bezierCurveTo(s * .8, s * .2, s * .3, s * .22, 0, 0); x.fillStyle = col; x.fill(); x.restore(); };
      limb(x, [[520, 700], [500, 590], [560, 480], [516, 318]], 7, 2, "#6B5F4B");
      [[514, 640, -.5, 104], [508, 606, -2.6, 96], [519, 560, -.45, 112], [527, 520, -2.65, 100], [535, 470, -.55, 98], [537, 430, -2.55, 86], [533, 388, -.7, 74], [524, 350, -2.4, 62], [516, 320, -1.5, 58]].forEach((l, i) => leaf(l[0], l[1], l[2], l[3], i % 2 ? "#8C8368" : "#75704F"));
    }
  };
  async function fonts(txt) {
    if (!document.fonts || !document.fonts.load) return;
    const all = ["500 30px 'Cormorant Garamond'", "400 30px 'Cormorant Garamond'", "italic 400 30px 'Cormorant Garamond'", "400 30px 'Noto Serif SC'"].map(f => document.fonts.load(f, txt).catch(() => {}));
    await Promise.race([Promise.all(all), new Promise(r => setTimeout(r, 4000))]);
  }
  const day = iso => { const [y, m, d] = String(iso).split("-").map(Number); return { zh: `${y}.${m}.${d}`, en: new Date(y, m - 1, d, 12).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" }) }; };

  /* o: { cover, kind: "guest" | "moments", from, guest, left, expires, qr（data URL，可不填） } */
  async function draw(o) {
    const c = coverById(o.cover), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
    const gift = ["首次到店的 First Visit，加赠 20 分钟 LED 光疗", "A complimentary 20-min LED session with your First Visit"];
    await fonts([c.zh, c.l1, gift[0], o.from, o.guest, "邀请你我手上有张想送给重要的人私信请柬扫码前预约在给朋友留了一份领取最先位", c.m1, c.gz, "ABCabc 0123"].join(""));
    const T = (s, font, col, px, py, al, max) => { let m = /(\d+)px/.exec(font), z = +m[1]; x.font = font; if (max) while (x.measureText(s).width > max && z > 18) { z -= 2; x.font = font.replace(m[0], z + "px"); } x.fillStyle = col; x.textAlign = al || "center"; x.fillText(s, px, py); };
    x.fillStyle = "#F8F5EF"; x.fillRect(0, 0, W, H);
    const bg = x.createLinearGradient(0, 0, 0, 800); bg.addColorStop(0, c.soft); bg.addColorStop(1, "rgba(248,245,239,0)"); x.fillStyle = bg; x.fillRect(0, 0, W, 800);
    x.strokeStyle = c.line; x.lineWidth = 2; x.strokeRect(38, 38, W - 76, H - 76); x.lineWidth = 1; x.strokeRect(50, 50, W - 100, H - 100);
    T("T H E   O N E A", `500 34px ${EN}`, INK, W / 2, 122);
    T(`${c.zh}  ·  ${c.en}`, `400 24px ${SC}`, c.tint, W / 2, 164);
    ART[c.id](x, c);
    const q = !!o.qr, foot = async cap => { const im = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = o.qr; });
      if (im) { x.imageSmoothingEnabled = false; x.fillStyle = "#fff"; x.fillRect(766, 1112, 214, 214); x.drawImage(im, 766, 1112, 214, 214); x.imageSmoothingEnabled = true; T(cap, `400 18px ${SC}`, MUTED, 873, 1352, "center", 214); } };
    if (o.kind === "moments" || o.kind === "claim") {   // moments = 发朋友圈的图；claim = 朋友扫码后看到的
      const n = Number(o.left) || 1, me = o.kind === "claim", d = day(o.expires), one = n === 1;
      T(c.m1, `400 60px ${SC}`, INK, W / 2, 836, "center", 880);
      T(c.m2, `italic 400 36px ${EN}`, MUTED, W / 2, 892, "center", 880);
      x.fillStyle = c.line; x.fillRect(W / 2 - 34, 928, 68, 2);
      T(me ? `${o.from} 在 The ONEA 给你留了一份${c.gz}` : `我在 The ONEA 给朋友留了 ${n} 份${c.gz}`, `400 36px ${SC}`, c.tint, W / 2, 996, "center", 880);
      T(me ? `${o.from} saved a ${c.ge} for you at The ONEA` : one ? `I've saved a ${c.ge} for a friend at The ONEA` : `I've saved ${n} ${c.ge}s for friends at The ONEA`, `italic 400 31px ${EN}`, MUTED, W / 2, 1042, "center", 880);
      const lx = q ? 100 : W / 2, al = q ? "left" : "center", mx = q ? 640 : 880;
      x.fillStyle = c.line; x.fillRect(100, 1086, W - 200, 1);
      T(gift[0], `400 27px ${SC}`, INK, lx, 1142, al, mx); T(gift[1], `italic 400 28px ${EN}`, MUTED, lx, 1180, al, mx);
      T(me ? `请在 ${d.zh} 前预约` : `扫码领取，留给最先预约的 ${n} 位朋友`, `400 27px ${SC}`, c.tint, lx, 1240, al, mx);
      T(me ? `Please book by ${d.en}` : `Scan to claim. For the first ${one ? "friend" : n + " friends"} to book`, `italic 400 28px ${EN}`, MUTED, lx, 1278, al, mx);
      if (!me) T(`— ${o.from}`, `400 28px ${SC}`, INK, lx, 1322, al, mx);
      if (q) await foot("扫码领取 · Scan to claim");
    } else {
      T(o.guest, `400 76px ${SC}`, INK, W / 2, 836, "center", 860);
      T(`${o.from} 邀请你`, `400 36px ${SC}`, c.tint, W / 2, 900, "center", 860); T(`With love, from ${o.from}`, `italic 400 32px ${EN}`, MUTED, W / 2, 944, "center", 860);
      T(c.l1, `400 30px ${SC}`, INK, W / 2, 1014, "center", 880); T(c.l2, `italic 400 29px ${EN}`, MUTED, W / 2, 1056, "center", 880);
      x.fillStyle = c.line; x.fillRect(100, 1094, W - 200, 1);
      const d = day(o.expires), lx = q ? 100 : W / 2, al = q ? "left" : "center", mx = q ? 640 : 880;
      T(gift[0], `400 27px ${SC}`, INK, lx, 1150, al, mx); T(gift[1], `italic 400 28px ${EN}`, MUTED, lx, 1190, al, mx);
      T(`请在 ${d.zh} 前预约`, `400 25px ${SC}`, c.tint, lx, 1246, al, mx); T(`Please book by ${d.en}`, `italic 400 27px ${EN}`, MUTED, lx, 1282, al, mx);
      if (q) await foot("扫码打开 · Scan to open");
    }
    T("171 Queens Avenue, London ON  ·  theonea.ca", `400 23px ${EN}`, MUTED, q ? 100 : W / 2, 1360, q ? "left" : "center");
    return cv;
  }
  window.ONEA_INVITE = { COVERS, coverById, coversOn, draw };
})();
