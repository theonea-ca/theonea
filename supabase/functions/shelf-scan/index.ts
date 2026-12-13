// THE ONEA — 拍照识别护肤品 + 自动查找成分表（Claude）
// 客人在 app 里拍护肤柜或单件产品，这里把照片交给 Claude 识别品牌、产品名、类别和成分表文字。
// · 客人用「手机号 + 访问码」验证；本季开通了 Shelf Edit 才能用，每季每人最多 25 张照片（shelf-scan.sql）
// · Claude 的密钥保存在 Supabase Secrets（名字：ANTHROPIC_API_KEY），不会出现在网页里
// · 照片只用来识别，不保存
// · mode: shelf（护肤柜照片 → 产品清单）/ item（正面 + 成分表 → 自动填写）/ ingr（只读成分表照片）
//         lookup（没有成分表照片时：先查共享成分表库，再上网查官网或零售网站；每季每人 20 次，shelf-lookup.sql）
// 部署时请关闭「Verify JWT」（客人用的是 publishable key，验证在下面用手机号 + 访问码完成）。
import { createClient } from "jsr:@supabase/supabase-js@2";

const MODEL = "claude-sonnet-5-5";          // 读照片
const LOOKUP_MODEL = "claude-haiku-5-5";    // 上网查成分表（搜网页、照抄，便宜的模型就够）
const BLOCKED = ["incidecoder.com", "inkeedecoder.com", "reddit.com", "xiaohongshu.com", "youtube.com", "tiktok.com"];
const CATS = ["remover", "cleanser", "exfoliant", "toner", "serum", "moisturizer", "eye", "sunscreen", "mask", "oil", "tool", "other"];

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const PROMPT_SHELF = `These photos show someone's skincare products (a shelf, drawer or several products together).
List each distinct skincare product you can see. For each one give:
- "brand": the brand exactly as printed (keep the original language and script)
- "name": the product name exactly as printed (keep the original language; include the product type if printed, e.g. "Hydrating Toner")
- "category": one of ${CATS.join(", ")} (remover = makeup remover; exfoliant = acid or scrub products; moisturizer = lotion or cream; tool = device or tool)
- "unsure": true if any part of the brand or name was hard to read
Rules: only list products whose brand or name you can actually read. Never guess or invent text. Skip non-skincare items (makeup, perfume, hair or body products). List each product once even if it appears in several photos. At most 20 products.
Reply with JSON only, no other text: {"products":[{"brand":"","name":"","category":"","unsure":false}]}`;

const PROMPT_ITEM = `Photo 1 shows the front of one skincare product. Photo 2, if present, shows its ingredient list.
Return:
- "brand": the brand exactly as printed (keep the original language and script)
- "name": the product name exactly as printed (keep the original language)
- "category": one of ${CATS.join(", ")} (remover = makeup remover; exfoliant = acid or scrub products; moisturizer = lotion or cream; tool = device or tool)
- "ingredients": the full ingredient list transcribed exactly as printed, comma separated, in the language printed (prefer the English/INCI list if several languages are printed). Empty string if there is no ingredient photo or it isn't legible.
- "partial": true if the ingredient list is cut off or partly illegible
- "unsure": true if the brand or name was hard to read
Rules: never guess or invent text, especially ingredients. Leave a field empty rather than guess.
Reply with JSON only, no other text: {"brand":"","name":"","category":"","ingredients":"","partial":false,"unsure":false}`;

const PROMPT_INGR = `This photo shows the ingredient list of one skincare product.
Transcribe the full ingredient list exactly as printed, comma separated, in the language printed (prefer the English/INCI list if several languages are printed).
Rules: never guess or invent ingredients. If part of the list is cut off or illegible, transcribe only what is legible and set "partial": true.
Reply with JSON only, no other text: {"ingredients":"","partial":false}`;

const promptLookup = (brand: string, name: string, category: string) => `Find the full official ingredient list (INCI) for this skincare product.
Brand: ${brand || "(unknown)"}
Product: ${name}
${category ? "Type: " + category : ""}
Steps: search the web, then open the product page with web_fetch to read the full list.
Only use the brand's official website or a major retailer's product page (for example Sephora, Olive Young, YesStyle, Ulta, Shoppers Drug Mart, Watsons, Lookfantastic, Stylevana). Do not use blogs, forums, social media or ingredient-analysis websites.
Rules:
- Copy the ingredient list exactly as written on a page you actually opened. Never write ingredients from memory and never fill gaps.
- Make sure the page is for the same product (same brand and the same product name). If you are not sure it is the same product, answer not found.
- If the page shows different formulas for different countries or versions, use the one that matches and describe it briefly in "note".
- If you can't find a reliable page with the full list, answer not found.
Reply with JSON only, no other text: {"found":true,"ingredients":"","source_url":"","source_title":"","note":""}`;

const libKey = (brand: string, name: string) => (brand + " " + name).toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, "");
const countIngr = (t: string) => t.split(/[,，、;；\n]+/).filter((x) => x.trim()).length;

async function callClaude(key: string, body: Record<string, unknown>) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("ai_" + r.status);
  return await r.json();
}

// 上网查找：Claude 自带的网页搜索 + 打开网页；只接受真的打开过 / 搜到过的网址
async function lookupWeb(key: string, brand: string, name: string, category: string) {
  const messages: Array<Record<string, unknown>> = [{ role: "user", content: promptLookup(brand, name, category) }];
  const tools = [
    { type: "web_search_20250305", name: "web_search", max_uses: 3, blocked_domains: BLOCKED },
    { type: "web_fetch_20250910", name: "web_fetch", max_uses: 3, blocked_domains: BLOCKED, max_content_tokens: 20000 },
  ];
  const seen = new Set<string>(), all: Array<Record<string, unknown>> = [];
  for (let turn = 0; turn < 3; turn++) {
    const d = await callClaude(key, { model: LOOKUP_MODEL, max_tokens: 3000, tools, messages });
    const content = d.content || [];
    all.push(...content);
    if (d.stop_reason === "pause_turn") { messages.push({ role: "assistant", content }); continue; }
    break;
  }
  for (const b of all) {
    const c = (b as { type: string; content?: unknown }).content;
    if (b.type === "web_fetch_tool_result" && c && typeof c === "object" && (c as { url?: string }).url) seen.add(String((c as { url: string }).url));
    if (b.type === "web_search_tool_result" && Array.isArray(c)) c.forEach((x: { url?: string }) => x && x.url && seen.add(String(x.url)));
  }
  const text = all.filter((b) => b.type === "text").map((b) => String((b as { text: string }).text)).join("");
  const out = parseJson(text.slice(text.lastIndexOf("{\"found\"") >= 0 ? text.lastIndexOf("{\"found\"") : 0));
  if (!out || !out.found) return { found: false };
  const ingredients = clip(out.ingredients, 8000), url = clip(out.source_url, 500);
  const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
  const okUrl = !!url && [...seen].some((u) => u === url || host(u) === host(url));
  if (!okUrl || countIngr(ingredients) < 5 || BLOCKED.some((b) => host(url).endsWith(b))) return { found: false };
  return { found: true, ingredients, url, title: clip(out.source_title, 200), note: clip(out.note, 200) };
}

function parseJson(text: string) {
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s < 0 || e <= s) return null;
  try { return JSON.parse(text.slice(s, e + 1)); } catch { return null; }
}
// 服务器密钥：旧项目叫 SUPABASE_SERVICE_ROLE_KEY；新的 API 密钥体系里是 SUPABASE_SECRET_KEYS（JSON）
function serverKey(): string {
  try { const m = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); const k = m.default || Object.values(m)[0]; if (k) return String(k); } catch { /* 用旧的 */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const cat = (v: unknown) => CATS.includes(String(v)) ? String(v) : "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let takenId: string | null = null, takenLookup: string | null = null;
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, serverKey());
  try {
    const body = await req.json();
    const { phone, code, mode, images } = body;
    if (!["shelf", "item", "ingr", "lookup"].includes(mode)) return json({ ok: false, error: "bad_request" }, 400);
    const key = Deno.env.get("ANTHROPIC_API_KEY");
    if (!key) return json({ ok: false, error: "no_key" }, 500);

    // ---------- 自动查找成分表 ----------
    if (mode === "lookup") {
      const brand = clip(body.brand, 120), name = clip(body.name, 120), category = cat(body.category), itemId = body.item_id ? String(body.item_id) : null;
      if (!name) return json({ ok: false, error: "bad_request" }, 400);
      const { data: au, error: ae } = await admin.rpc("shelf_lookup_auth", { p_phone: String(phone || ""), p_code: String(code || "") });
      if (ae) return json({ ok: false, error: "not_ready" }, 500);
      if (!au || !au.ok) return json({ ok: false, error: au?.error || "nomatch" });
      const cid = au.cid, k = libKey(brand, name);
      let res: { found: boolean; ingredients?: string; url?: string; title?: string; note?: string; kind?: string } = { found: false }, left: number | null = null;
      const { data: lib } = await admin.from("ingr_library").select("*").eq("key", k).maybeSingle();
      if (lib) {
        res = { found: true, ingredients: lib.ingredients, url: lib.source_url, title: lib.source_title, note: lib.note, kind: "library" };
        await admin.from("ingr_library").update({ hits: (lib.hits || 0) + 1 }).eq("key", k);
      } else {
        const { data: tk } = await admin.rpc("shelf_lookup_take", { p_cid: cid });
        if (!tk || !tk.ok) return json({ ok: false, error: tk?.error || "lookup_limit", left: 0 });
        takenLookup = tk.id; left = tk.left;
        const w = await lookupWeb(key, brand, name, category);
        if (w.found) {
          res = { ...w, kind: "web" };
          await admin.from("ingr_library").upsert({ key: k, brand, name, ingredients: w.ingredients, source_url: w.url, source_title: w.title, note: w.note }, { onConflict: "key", ignoreDuplicates: true });
        }
      }
      if (itemId) {   // 直接写进客人的这件产品（只填空的成分表）
        const { data: it } = await admin.from("shelf_items").select("id,ingr_text").eq("id", itemId).eq("client_id", cid).maybeSingle();
        if (it) {
          if (res.found && !String(it.ingr_text || "").trim()) await admin.from("shelf_items").update({ ingr_text: res.ingredients, updated_at: new Date().toISOString() }).eq("id", itemId);
          await admin.from("shelf_ingr_src").upsert({ item_id: itemId, kind: res.found ? res.kind : "notfound", url: res.url || null, title: res.title || null, note: res.note || null });
        }
      }
      return json({ ok: true, left, ...res });
    }

    if (!Array.isArray(images) || images.length < 1 || images.length > (mode === "item" ? 2 : mode === "ingr" ? 1 : 3)) return json({ ok: false, error: "bad_request" }, 400);
    const imgs = [];
    for (const u of images) {
      const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(u || ""));
      if (!m || m[2].length > 900000) return json({ ok: false, error: "bad_photo" }, 400);
      imgs.push({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
    }
    // 1. 验证客人 + 扣本季次数
    const { data: q, error } = await admin.rpc("shelf_scan_take", { p_phone: String(phone || ""), p_code: String(code || ""), p_n: imgs.length, p_mode: mode === "shelf" ? "shelf" : "item" });
    if (error) return json({ ok: false, error: "not_ready" }, 500);
    if (!q || !q.ok) return json({ ok: false, error: q?.error || "nomatch", left: q?.left });
    takenId = q.id;

    // 2. 交给 Claude 识别
    const d = await callClaude(key, {
      model: MODEL, max_tokens: mode === "shelf" ? 1500 : 2500,
      messages: [{ role: "user", content: [...imgs, { type: "text", text: mode === "shelf" ? PROMPT_SHELF : mode === "ingr" ? PROMPT_INGR : PROMPT_ITEM }] }],
    });
    const out = parseJson((d.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join(""));
    if (!out) throw new Error("ai_parse");

    // 3. 整理结果（只保留允许的字段）
    if (mode === "shelf") {
      const products = (Array.isArray(out.products) ? out.products : []).slice(0, 20)
        .map((p: Record<string, unknown>) => ({ brand: clip(p.brand, 120), name: clip(p.name, 120), category: cat(p.category), unsure: !!p.unsure }))
        .filter((p: { name: string; brand: string }) => p.name || p.brand);
      return json({ ok: true, left: q.left, products });
    }
    if (mode === "ingr") return json({ ok: true, left: q.left, item: { ingredients: clip(out.ingredients, 8000), partial: !!out.partial } });
    return json({ ok: true, left: q.left, item: {
      brand: clip(out.brand, 120), name: clip(out.name, 120), category: cat(out.category),
      ingredients: clip(out.ingredients, 8000), partial: !!out.partial, unsure: !!out.unsure } });
  } catch (_e) {
    // 识别失败：把这次扣掉的次数还回去
    if (takenId) await admin.from("shelf_scans").delete().eq("id", takenId);
    if (takenLookup) await admin.from("shelf_lookups").delete().eq("id", takenLookup);
    return json({ ok: false, error: "ai_error" }, 502);
  }
});
