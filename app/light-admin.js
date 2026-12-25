/* THE ONEA 后台：光子 / 脱毛参数记录（表 client_light_records，见 light-records.sql）
   只记录和提醒，不推荐能量：参数由护理师按厂家资料和当天皮肤决定。 */
const LT_REACT = { none:["没有明显反应"], warm:["微热"], red:["轻微发红"], foll:["毛囊小红点"], dark:["斑点变深"], swell:["明显红肿",1], pain:["剧痛",1], white:["发白 / 发灰",1], blister:["水疱",1] };
const LT_FU = { ok:["已恢复正常"], red:["还在发红"], crust:["斑点变深 / 结小痂"], piglight:["色斑变淡"], redlight:["红区变淡"], swell:["明显肿",1], pain:["越来越痛",1], pih:["周围变深（色沉）",1], hypo:["变浅 / 发白",1], blister:["水疱 / 破皮",1] };
const LT_AT = { h24:"24 小时", h48:"48 小时", h72:"72 小时", later:"之后 / 复购前" };
const LT_KIND = { patch:"光斑测试", session:"正式护理" }, LT_SVC = { ipl:"超光子", dpl:"脱毛" };
const LT_MODE = { ipl:"IPL 单发", shr:"快速 / SHR 滑动" };
const LT_ROMAN = ["","I","II","III","IV","V","VI"];
let ltRows = [], ltState = "ready", ltForm = null, ltFu = null, ltOpen = null, ltBusy = false, ltDueRows = [], ltDueErr = false;

const ltNum = v => { const s = String(v ?? "").trim(); return s === "" || !isFinite(Number(s)) ? null : Number(s); };
const ltKey = r => `${r.service}|${r.data?.mode || ""}|${String(r.area || "").trim().toLowerCase()}`;
const ltBadR = r => (r.reactions || []).filter(k => LT_REACT[k]?.[1]).map(k => LT_REACT[k][0]);
const ltBadF = r => (r.followups || []).flatMap(f => (f.status || []).filter(k => LT_FU[k]?.[1]).map(k => LT_FU[k][0]));
const ltBad = r => [...new Set([...ltBadR(r), ...ltBadF(r)])];
const ltSorted = rows => [...rows].sort((a, b) => a.treated_on === b.treated_on ? String(b.created_at || "").localeCompare(String(a.created_at || "")) : b.treated_on.localeCompare(a.treated_on));

async function loadLight(id){
  ltRows = []; ltForm = null; ltFu = null; ltOpen = null; ltBusy = false;
  if (!id) { ltState = "ready"; return renderLight(); }
  ltState = "loading"; renderLight();
  try { const r = await DB.lightList(id); if (!cur || cur.id !== id) return; ltRows = ltSorted(r); ltState = "ready"; }
  catch (e) { if (!cur || cur.id !== id) return; ltState = "error:" + (e.message || ""); }
  renderLight();
}
function ltParams(r){
  const d = r.data || {}, x = [];
  if (r.fluence != null) x.push(`${Number(r.fluence)} J/cm²`);
  if (d.pulse_width) x.push(`脉宽 ${esc(d.pulse_width)} ms`);
  if (d.pulse_count) x.push(`${esc(d.pulse_count)} 个脉冲`);
  if (d.pulse_gap) x.push(`脉冲间隔 ${esc(d.pulse_gap)} ms`);
  if (d.shot_gap) x.push(`出光间隔 ${esc(d.shot_gap)} s`);
  if (d.cooling !== undefined && d.cooling !== "") x.push(`冷却 ${esc(d.cooling)} 档`);
  if (d.passes) x.push(`${esc(d.passes)} 遍`);
  if (d.shots) x.push(`${esc(d.shots)} 发`);
  return x.join(" · ") || "没有填参数";
}
/* 同一项目 + 模式 + 部位的历史（能量只有在这三样相同时才能比较） */
function ltHist(rec){ return ltRows.filter(r => r.id !== rec.id && ltKey(r) === ltKey(rec) && r.treated_on <= (rec.treated_on || "9999")); }
function ltWarn(f){
  const w = [], red = t => w.push([1, t]), amb = t => w.push([0, t]), e = ltNum(f.fluence), type = Number(f.phototype) || 0;
  if (!type) amb("还没填 Fitzpatrick 肤型。"); else if (type >= 5) red(`${LT_ROMAN[type]} 型：烫伤和色沉风险高，建议不做。`);
  const ans = (typeof cForms !== "undefined" && cForms[0]?.answers) || {};
  if (ans.sun4?.v === "yes") red("最近一次同意书：4 周内暴晒 / 美黑，先不要做。");
  if (ans.melasma?.v === "yes") amb("最近一次同意书：黄褐斑 / 易色沉，要特别保守。");
  if (!String(f.area || "").trim() || !f.data.mode) { amb("填好部位和模式后，才能和以前的记录比较。"); return w; }
  const same = ltHist(f), other = ltRows.filter(r => r.id !== f.id && r.service === f.service && !same.includes(r));
  if (!same.length) {
    if (f.kind === "session") amb("这个部位和模式还没有光斑测试记录。");
    if (other.some(r => ltBad(r).length)) red("这位客人在其他部位或模式出现过异常反应，请先看下面的历史。");
    return w;
  }
  const last = same[0], bad = same.filter(r => ltBad(r).length);
  if (bad.length) red(`这个部位以前出现过：${[...new Set(bad.flatMap(ltBad))].join("、")}（${bad.map(r => `${fmtDay(r.treated_on)} ${r.fluence != null ? Number(r.fluence) + " J" : ""}`.trim()).join("；")}）。先评估，再决定要不要做。`);
  const badE = bad.map(r => ltNum(r.fluence)).filter(x => x != null);
  if (e != null && badE.length && e >= Math.min(...badE)) red(`${e} J 达到或超过了曾经出现异常的能量（${Math.min(...badE)} J）。`);
  const le = ltNum(last.fluence); if (e != null && le != null && e > le) amb(`比上次高 ${Math.round((e - le) * 10) / 10} J（上次 ${le} J）。`);
  if (!(last.followups || []).length) amb(`上次（${fmtDay(last.treated_on)}）还没有 24–72 小时反馈，先问清楚再做。`);
  if (type && Number(last.phototype) && type !== Number(last.phototype)) amb(`肤型和上次不同（上次 ${LT_ROMAN[last.phototype]} 型）。`);
  if (last.data?.handpiece && f.data.handpiece && last.data.handpiece.trim() !== f.data.handpiece.trim()) amb("手柄 / 滤光片和上次不同，能量不能直接比较。");
  if ((last.data?.pulse_width || "") !== (f.data.pulse_width || "") || (last.data?.pulse_count || "") !== (f.data.pulse_count || "")) amb("脉宽或脉冲数和上次不同，同样的能量，皮肤反应可能不一样。");
  return w;
}
const ltWarnHtml = f => ltWarn(f).map(([r, t]) => `<p class="sub" style="${r ? "color:var(--warn);font-weight:500" : ""}">${r ? "⚠ " : "· "}${esc(t)}</p>`).join("");
function ltLastHtml(f){
  if (!String(f.area || "").trim() || !f.data.mode) return "";
  const l = ltHist(f)[0]; if (!l) return "";
  const rx = (l.reactions || []).map(k => LT_REACT[k]?.[0]).filter(Boolean).join("、");
  return `<p class="sub" style="background:var(--sand-soft);border-radius:10px;padding:8px 12px;margin:8px 0">上次 ${fmtDay(l.treated_on)}（${LT_KIND[l.kind]}）：${ltParams(l)}${rx ? `<br>当时反应：${rx}` : ""}</p>`;
}
/* 每组历史：上次、反应正常的最高能量、出现异常的最低能量 */
function ltSummary(){
  const g = {}; ltRows.forEach(r => (g[ltKey(r)] = g[ltKey(r)] || []).push(r));
  return Object.values(g).map(rs => {
    const l = rs[0], bad = rs.filter(r => ltBad(r).length), good = rs.filter(r => !ltBad(r).length && (r.followups || []).length && r.fluence != null), badE = bad.filter(r => r.fluence != null);
    return `<div class="bal-row"><div><div>${LT_SVC[l.service]} · ${esc(l.area || "未填部位")} <span class="sub">${esc(LT_MODE[l.data?.mode] || "未填模式")} · ${rs.length} 次</span></div>
      <div class="meta">上次：${ltParams(l)}<br>有回访、没有异常的最高能量：${good.length ? Math.max(...good.map(r => Number(r.fluence))) + " J/cm²" : "还没有"}
      ${bad.length ? `<br><span style="color:var(--warn)">出现过异常：${[...new Set(bad.flatMap(ltBad))].join("、")}${badE.length ? `，最低 ${Math.min(...badE.map(r => Number(r.fluence)))} J/cm²` : ""}</span>` : ""}</div></div></div>`;
  }).join("");
}
function ltTrend(){
  const pts = { pig: [], red: [] };
  ltRows.forEach(r => { ["pig", "red"].forEach(k => { if (r.data?.[k]) pts[k].push([r.treated_on, r.data[k]]); (r.followups || []).forEach(f => { if (f[k]) pts[k].push([f.on || r.treated_on, f[k]]); }); }); });
  const line = (k, n) => { const a = pts[k].sort((x, y) => x[0].localeCompare(y[0])); return a.length ? `<p class="sub">${n}：${a.map(([d, v]) => `<b style="font-weight:500;color:var(--ink)">${esc(v)}</b> <span style="font-size:11.5px">${fmtDay(d).slice(5)}</span>`).join(" → ")}</p>` : ""; };
  const h = line("pig", "色素") + line("red", "红区");
  return h ? `<div style="margin-top:12px"><label class="l">肤色与红区变化</label>${h}<p class="sub" style="font-size:12px">同一台检测仪、同样光线下的数值才好比较。</p></div>` : "";
}
const ltChips = (map, on, attr) => `<div class="chips">${Object.entries(map).map(([k, [t, bad]]) => `<button type="button" class="chip ${on.includes(k) ? "on" : ""}" ${attr}="${k}" aria-pressed="${on.includes(k)}"${bad ? ` style="border-color:var(--warn)${on.includes(k) ? ";background:var(--warn)" : ";color:var(--warn)"}"` : ""}>${t}</button>`).join("")}</div>`;
const ltSel = (k, v, map) => `<select data-lt="${k}">${Object.entries(map).map(([a, b]) => `<option value="${a}" ${String(v ?? "") === a ? "selected" : ""}>${b}</option>`).join("")}</select>`;
const ltIn = (k, v, label, ph = "", num = true) => `<div class="field"><label class="l">${label}</label><input data-lt="${k}" ${num ? `inputmode="decimal"` : ""} value="${esc(v ?? "")}" placeholder="${ph}"></div>`;
function ltFormHtml(){
  const f = ltForm, d = f.data;
  return `<div class="bal-form" id="lt-form"><h3 style="font:500 16px var(--serif-zh);margin:0 0 10px">${f.id ? "修改记录" : "新记录"}</h3>
    <div class="grid2">
      <div class="field"><label class="l">类型</label>${ltSel("kind", f.kind, LT_KIND)}</div>
      <div class="field"><label class="l">日期</label><input type="date" data-lt="treated_on" value="${esc(f.treated_on)}"></div>
      <div class="field"><label class="l">项目</label>${ltSel("service", f.service, LT_SVC)}</div>
      ${ltIn("area", f.area, "部位", "例：全脸 / 双颊 / 比基尼线", false)}
      <div class="field"><label class="l">Fitzpatrick 肤型（当天）</label>${ltSel("phototype", f.phototype || "", { "": "— 请选择 —", 1: "I 型", 2: "II 型", 3: "III 型", 4: "IV 型", 5: "V 型", 6: "VI 型" })}</div>
      ${ltIn("d.purpose", d.purpose, "目的", "例：嫩肤 / 泛红 / 晒斑", false)}
      ${ltIn("d.pig", d.pig, "护理前 · 色素（检测仪数值）", "例：62", false)}
      ${ltIn("d.red", d.red, "护理前 · 红区（检测仪数值）", "例：48", false)}
    </div>
    <div id="lt-last">${ltLastHtml(f)}</div>
    <label class="l" style="margin-top:8px">参数 <span class="sub" style="font-size:12px">· 机器上没有显示的就留空</span></label>
    <div class="grid2">
      <div class="field"><label class="l">模式</label>${ltSel("d.mode", d.mode, { "": "— 请选择 —", ...LT_MODE })}</div>
      ${ltIn("d.handpiece", d.handpiece, "手柄 / 滤光片", "例：530 nm", false)}
      ${ltIn("fluence", f.fluence, "能量密度（J/cm²）")}
      ${ltIn("d.pulse_width", d.pulse_width, "脉宽（ms）")}
      ${ltIn("d.pulse_count", d.pulse_count, "脉冲数量")}
      ${ltIn("d.pulse_gap", d.pulse_gap, "脉冲间隔（ms）")}
      ${ltIn("d.shot_gap", d.shot_gap, "出光间隔（s，屏幕 Discharge Interval）")}
      <div class="field"><label class="l">冷却档位（屏幕雪花数）</label>${ltSel("d.cooling", d.cooling, { "": "— 请选择 —", 0: "0 · 没开", 1: "1", 2: "2", 3: "3", 4: "4", 5: "5" })}</div>
      ${ltIn("d.passes", d.passes, "遍数")}
      ${ltIn("d.shots", d.shots, "发数")}
    </div>
    <div id="lt-warn">${ltWarnHtml(f)}</div>
    <label class="l" style="margin-top:12px">即时皮肤反应 <span class="sub" style="font-size:12px">· 可多选，红色是异常</span></label>
    <div id="lt-react">${ltChips(LT_REACT, f.reactions, "data-lt-react")}</div>
    <div class="grid2" style="margin-top:12px">${ltIn("d.pain", d.pain, "痛感（0–10）")}${ltIn("d.note", d.note, "备注", "例：右颊更红，10 分钟后消退", false)}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn solid sm" data-lt-act="save">保存这条记录</button><button type="button" class="btn ghost sm" data-lt-act="cancel">取消</button></div>
    <p class="sub" style="margin-top:6px;font-size:12.5px">这里单独保存，底部的「保存」不会存这条记录。</p></div>`;
}
function ltFuHtml(){
  const f = ltFu;
  return `<div class="bal-form"><label class="l">添加反馈</label>
    <div class="grid2"><div class="field"><label class="l">什么时候</label>${ltSel("fu.at", f.at, LT_AT)}</div><div class="field"><label class="l">日期</label><input type="date" data-lt="fu.on" value="${esc(f.on)}"></div></div>
    <div id="lt-fu-st">${ltChips(LT_FU, f.status, "data-lt-fust")}</div>
    <div class="grid2" style="margin-top:12px">${ltIn("fu.pig", f.pig, "色素数值（有复测才填）", "", false)}${ltIn("fu.red", f.red, "红区数值（有复测才填）", "", false)}</div>
    ${ltIn("fu.note", f.note, "备注", "例：客人微信说第二天就不红了", false)}
    <div style="display:flex;gap:8px"><button type="button" class="btn solid sm" data-lt-act="fusave">保存反馈</button><button type="button" class="btn ghost sm" data-lt-act="fucancel">取消</button></div></div>`;
}
function ltRowHtml(r){
  const open = ltOpen === r.id, bad = ltBad(r), fu = [...(r.followups || [])].map((f, i) => ({ ...f, i })).sort((a, b) => String(a.on).localeCompare(String(b.on))), d = r.data || {};
  const head = `<div class="bal-row" data-lt-row="${esc(r.id)}" style="cursor:pointer"><div><div>${fmtDay(r.treated_on)} · ${LT_KIND[r.kind]} · ${LT_SVC[r.service]}${r.area ? ` · ${esc(r.area)}` : ""}</div>
    <div class="meta">${ltParams(r)}${bad.length ? `<br><span style="color:var(--warn)">异常：${bad.join("、")}</span>` : ""}${!fu.length ? `<br><span style="color:var(--warn)">还没有反馈</span>` : ""}</div></div><div class="amt">${open ? "收起" : "查看"}</div></div>`;
  if (!open) return head;
  const ln = (k, v) => v ? `<div style="display:flex;justify-content:space-between;gap:12px;font-size:13px;padding:3px 0"><span class="sub">${k}</span><span style="text-align:right">${v}</span></div>` : "";
  return head + `<div style="padding:8px 2px 14px;border-bottom:1px solid var(--line)">
    ${ln("肤型", r.phototype ? LT_ROMAN[r.phototype] + " 型" : "")}${ln("目的", esc(d.purpose || ""))}${ln("护理前色素 / 红区", d.pig || d.red ? `${esc(d.pig || "—")} / ${esc(d.red || "—")}` : "")}
    ${ln("模式 / 手柄", [LT_MODE[d.mode], esc(d.handpiece || "")].filter(Boolean).join(" · "))}${ln("即时反应", (r.reactions || []).map(k => LT_REACT[k]?.[0]).filter(Boolean).join("、"))}${ln("痛感", d.pain !== undefined && d.pain !== "" ? esc(d.pain) + " / 10" : "")}${ln("备注", esc(d.note || ""))}
    <label class="l" style="margin-top:12px">后续反馈</label>
    ${fu.map(f => `<div style="display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:5px 0"><span>${LT_AT[f.at] || ""} · ${fmtDay(f.on)}：${(f.status || []).map(k => LT_FU[k]?.[1] ? `<span style="color:var(--warn)">${LT_FU[k][0]}</span>` : LT_FU[k]?.[0] || "").join("、") || "—"}${f.pig || f.red ? ` · 色素 ${esc(f.pig || "—")} / 红区 ${esc(f.red || "—")}` : ""}${f.note ? `<br><span class="sub">${esc(f.note)}</span>` : ""}</span><button type="button" class="icon" data-lt-act="fudel" data-i="${f.i}" title="删除这条反馈">✕</button></div>`).join("") || `<p class="sub">还没有。做完 24–72 小时内问一下客人。</p>`}
    ${ltBadF(r).some(t => /水疱|痛|肿/.test(t)) || ltBadR(r).some(t => /水疱/.test(t)) ? `<p class="sub" style="color:var(--warn);font-weight:500">有水疱、破皮或越来越肿痛：请客人尽快看医生，先不要安排下一次。</p>` : ""}
    ${ltFu && ltFu.rid === r.id ? ltFuHtml() : `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn solid sm" data-lt-act="fuadd">＋ 添加反馈</button><button type="button" class="btn ghost sm" data-lt-act="msg">复制回访消息</button><button type="button" class="btn ghost sm" data-lt-act="edit">修改</button><button type="button" class="btn ghost sm" data-lt-act="del">删除</button></div>`}</div>`;
}
function renderLight(){
  const box = $("#light-box"); if (!box) return;
  if (!cur?.id) { box.innerHTML = `<p class="sub">先保存客人档案，才能记录参数。</p>`; return; }
  if (ltState === "loading") { box.innerHTML = `<p class="sub">读取中…</p>`; return; }
  if (ltState.startsWith("error")) { box.innerHTML = `<p class="sub" style="color:var(--warn)">${esc(ltState.slice(6) || "读取失败，请刷新再试。")}</p>`; return; }
  box.innerHTML = `<div class="sh-sum"><span class="sub">共 <b style="font-weight:500;color:var(--ink)">${ltRows.length}</b> 条${ltRows[0] ? ` · 最近 ${fmtDay(ltRows[0].treated_on)}` : ""}</span>${ltForm ? "" : `<button type="button" class="btn solid sm" data-lt-act="new">＋ 新记录</button>`}</div>
    ${ltForm ? ltFormHtml() : ""}
    ${ltRows.length ? `<div style="margin-top:12px"><label class="l">这位客人的历史反应</label>${ltSummary()}<p class="sub" style="font-size:12px;margin-top:6px">只整理以前的记录，不是推荐能量。每次都要按当天的皮肤重新评估。</p></div>${ltTrend()}
    <div style="margin-top:14px"><label class="l">全部记录</label>${ltRows.map(ltRowHtml).join("")}</div>` : ltForm ? "" : `<p class="sub">还没有记录。每次光斑测试和正式护理后记一条，下次就能对照她自己的反应。</p>`}`;
}
function ltFollowMsg(name, r){
  const zh = r.kind === "patch" ? "光斑测试" : LT_SVC[r.service] + "护理", en = (r.service === "ipl" ? "IPL" : "DPL") + (r.kind === "patch" ? " patch test" : " treatment");
  return `${name || ""}您好，${fmtDay(r.treated_on)} 做的${zh}，现在皮肤感觉怎么样？\n1. 泛红和发热退了吗？\n2. 有没有变深、变浅、起水疱或疼痛？\n方便的话，在自然光下拍一张照片发给我。如果有水疱、破皮，或越来越肿痛，请马上告诉我，并尽快看医生。\n\nHi ${name || "there"}, how is your skin feeling after your ${en} on ${r.treated_on}?\n1. Have the redness and warmth settled?\n2. Any darker or lighter patches, blisters or pain?\nIf you can, please send me a photo taken in natural light. If you have blisters, broken skin, or worsening swelling or pain, tell me right away and see a doctor promptly.`;
}
function ltTouch(){ const w = $("#lt-warn"), l = $("#lt-last"); if (w && ltForm) w.innerHTML = ltWarnHtml(ltForm); if (l && ltForm) l.innerHTML = ltLastHtml(ltForm); }
function onLightField(e){
  const k = e.target.dataset?.lt; if (!k) return; const v = e.target.value;
  if (k.startsWith("fu.")) { if (ltFu) ltFu[k.slice(3)] = v; return; }
  if (!ltForm) return;
  if (k.startsWith("d.")) ltForm.data[k.slice(2)] = v; else ltForm[k] = v;
  ltTouch();
}
async function onLightClick(e){
  const rb = e.target.closest("[data-lt-react]"), fb = e.target.closest("[data-lt-fust]"), ab = e.target.closest("[data-lt-act]");
  const tog = (a, k) => { const i = a.indexOf(k); if (i > -1) a.splice(i, 1); else { if (k === "none" || k === "ok") a.length = 0; else ["none", "ok"].forEach(x => { const j = a.indexOf(x); if (j > -1) a.splice(j, 1); }); a.push(k); } };
  if (rb && ltForm) { tog(ltForm.reactions, rb.dataset.ltReact); $("#lt-react").innerHTML = ltChips(LT_REACT, ltForm.reactions, "data-lt-react"); return; }
  if (fb && ltFu) { tog(ltFu.status, fb.dataset.ltFust); $("#lt-fu-st").innerHTML = ltChips(LT_FU, ltFu.status, "data-lt-fust"); return; }
  if (!ab) { const row = e.target.closest("[data-lt-row]"); if (row) { ltOpen = ltOpen === row.dataset.ltRow ? null : row.dataset.ltRow; ltFu = null; renderLight(); } return; }
  const act = ab.dataset.ltAct, r = ltRows.find(x => x.id === ltOpen), id = cur?.id;
  if (act === "new") { const l = ltRows[0]; ltForm = { id: null, kind: ltRows.length ? "session" : "patch", treated_on: todayStr(), service: l?.service || "ipl", area: l?.area || "", phototype: Number(comfort?.phototype) || "", fluence: "", reactions: [], followups: [], data: { mode: l?.data?.mode || "", handpiece: l?.data?.handpiece || "" } }; renderLight(); $("#lt-form")?.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
  if (act === "edit" && r) { ltForm = clone(r); ltForm.fluence = r.fluence ?? ""; ltForm.data = ltForm.data || {}; ltForm.reactions = ltForm.reactions || []; renderLight(); $("#lt-form")?.scrollIntoView({ block: "start", behavior: "smooth" }); return; }
  if (act === "cancel") { if (await ask("放弃这条记录？", "刚才填的内容不会保存。", "放弃")) { ltForm = null; renderLight(); } return; }
  if (act === "fuadd" && r) { const n = Math.round((Date.parse(todayStr()) - Date.parse(r.treated_on)) / 864e5); ltFu = { rid: r.id, at: n <= 1 ? "h24" : n === 2 ? "h48" : n === 3 ? "h72" : "later", on: todayStr(), status: [], pig: "", red: "", note: "" }; renderLight(); return; }
  if (act === "fucancel") { ltFu = null; renderLight(); return; }
  if (act === "msg" && r) { copyText(ltFollowMsg(cur.name, r)); return; }
  if (ltBusy) return;
  const put = async (rec, okMsg) => { ltBusy = true; ab.disabled = true;
    try { const s = await DB.lightSave(id, rec); if (!cur || cur.id !== id) return false; ltRows = ltSorted([...ltRows.filter(x => x.id !== s.id), s]); toast(okMsg); loadLightDue(); return s; }
    catch (err) { toast("保存失败：" + (err.message || "网络问题")); return false; }
    finally { ltBusy = false; ab.disabled = false; } };
  if (act === "save" && ltForm) {
    const f = ltForm, rawE = String(f.fluence ?? "").trim(), en = ltNum(rawE);
    if (!f.treated_on || f.treated_on > todayStr()) { toast("请检查日期"); return; }
    if (!String(f.area || "").trim()) { toast("请填部位"); return; }
    if (!f.data.mode) { toast("请选择模式"); return; }
    if (rawE && (en == null || en < 0 || en > 60)) { toast("能量密度请填 0–60 的数字"); return; }
    const reds = ltWarn(f).filter(x => x[0]).map(x => x[1]);
    if (!f.id && reds.length && !(await ask("保存前再看一眼", reds.join(" "), "照实保存"))) return;
    const s = await put({ ...f, fluence: en, phototype: Number(f.phototype) || null }, "已保存这条记录"); if (s) { ltForm = null; ltOpen = s.id; renderLight(); }
    return;
  }
  if (act === "fusave" && ltFu) { const t = ltRows.find(x => x.id === ltFu.rid); if (!t) return;
    if (!ltFu.status.length && !ltFu.note.trim() && !ltFu.pig && !ltFu.red) { toast("请选一个状态，或写一句备注"); return; }
    if (!ltFu.on || ltFu.on < t.treated_on || ltFu.on > todayStr()) { toast("请检查反馈日期"); return; }
    const { rid, ...fu } = ltFu; const s = await put({ ...t, followups: [...(t.followups || []), fu] }, "已保存反馈"); if (s) { ltFu = null; renderLight(); } return; }
  if (act === "fudel" && r) { if (!(await ask("删除这条反馈？", "删除后不能恢复。", "删除"))) return; const s = await put({ ...r, followups: r.followups.filter((_, i) => i !== +ab.dataset.i) }, "已删除"); if (s) renderLight(); return; }
  if (act === "del" && r) { if (!(await ask("删除这条参数记录？", `${fmtDay(r.treated_on)} 的参数和反馈都会删除，不能恢复。`, "删除"))) return;
    try { await DB.lightDelete(r.id); ltRows = ltRows.filter(x => x.id !== r.id); ltOpen = null; renderLight(); toast("已删除"); loadLightDue(); } catch (err) { toast("删除失败：" + (err.message || "")); } }
}
/* 首页：做完 1–10 天、还没有任何反馈的客人 */
async function loadLightDue(){
  try { ltDueRows = await DB.lightDue(addDays(todayStr(), -10), addDays(todayStr(), -1)); ltDueErr = false; } catch (e) { ltDueRows = []; ltDueErr = true; }
  renderLightDue(); renderDash();
}
function renderLightDue(){
  const box = $("#lightdue"); if (!box) return;
  box.innerHTML = `<div class="card" style="margin:0 0 14px"><div class="sec-head"><h2>光子 / 脱毛回访 <span class="sub">· ${ltDueRows.length} 位待问</span></h2></div><p class="sub" style="margin-top:6px">做完 24–72 小时内问一下皮肤反应，再到客人档案里记反馈。</p>
    ${ltDueRows.map(r => { const c = clients.find(x => x.id === r.client_id); return `<div class="bal-row" style="flex-wrap:wrap"><div><div>${esc(c?.name || "客人")}</div><div class="meta">${fmtDay(r.treated_on)} · ${LT_KIND[r.kind]} · ${LT_SVC[r.service]}${r.area ? ` · ${esc(r.area)}` : ""}</div></div><div style="display:flex;gap:6px"><button type="button" class="btn ghost sm" data-ltd="msg" data-id="${esc(r.id)}">复制消息</button><button type="button" class="btn solid sm" data-ltd="open" data-id="${esc(r.id)}">打开档案</button></div></div>`; }).join("") || `<p class="sub">都问过了 ✓</p>`}</div>`;
}
function initLight(){
  const ed = $("#editor"); ed.addEventListener("input", onLightField); ed.addEventListener("change", onLightField); ed.addEventListener("click", onLightClick);
  $("#lightdue").addEventListener("click", e => { const b = e.target.closest("[data-ltd]"); if (!b) return; const r = ltDueRows.find(x => x.id === b.dataset.id), c = r && clients.find(x => x.id === r.client_id); if (!c) return;
    if (b.dataset.ltd === "msg") copyText(ltFollowMsg(c.name, r)); else openEdit(c); });
}
