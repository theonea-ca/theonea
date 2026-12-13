// THE ONEA — 拍照识别护肤品（Claude）
// 客人在 app 里拍护肤柜或单件产品，这里把照片交给 Claude 识别品牌、产品名、类别和成分表文字。
// · 客人用「手机号 + 访问码」验证；本季开通了 Shelf Edit 才能用，每季每人最多 25 张照片（shelf-scan.sql）
// · Claude 的密钥保存在 Supabase Secrets（名字：ANTHROPIC_API_KEY），不会出现在网页里
// · 照片只用来识别，不保存
// 部署时请关闭「Verify JWT」（客人用的是 publishable key，验证在下面用手机号 + 访问码完成）。
import { createClient } from "jsr:@supabase/supabase-js@2";

const MODEL = "claude-sonnet-5-5";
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
  let takenId: string | null = null;
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, serverKey());
  try {
    const { phone, code, mode, images } = await req.json();
    if (!["shelf", "item"].includes(mode)) return json({ ok: false, error: "bad_request" }, 400);
    if (!Array.isArray(images) || images.length < 1 || images.length > (mode === "item" ? 2 : 3)) return json({ ok: false, error: "bad_request" }, 400);
    const imgs = [];
    for (const u of images) {
      const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(u || ""));
      if (!m || m[2].length > 900000) return json({ ok: false, error: "bad_photo" }, 400);
      imgs.push({ type: "image", source: { type: "base64", media_type: m[1], data: m[2] } });
    }
    const key = Deno.env.get("ANTHROPIC_API_KEY");
    if (!key) return json({ ok: false, error: "no_key" }, 500);

    // 1. 验证客人 + 扣本季次数
    const { data: q, error } = await admin.rpc("shelf_scan_take", { p_phone: String(phone || ""), p_code: String(code || ""), p_n: imgs.length, p_mode: mode });
    if (error) return json({ ok: false, error: "not_ready" }, 500);
    if (!q || !q.ok) return json({ ok: false, error: q?.error || "nomatch", left: q?.left });
    takenId = q.id;

    // 2. 交给 Claude 识别
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL, max_tokens: mode === "shelf" ? 1500 : 2500,
        messages: [{ role: "user", content: [...imgs, { type: "text", text: mode === "shelf" ? PROMPT_SHELF : PROMPT_ITEM }] }],
      }),
    });
    if (!r.ok) throw new Error("ai_" + r.status);
    const d = await r.json();
    const out = parseJson((d.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join(""));
    if (!out) throw new Error("ai_parse");

    // 3. 整理结果（只保留允许的字段）
    if (mode === "shelf") {
      const products = (Array.isArray(out.products) ? out.products : []).slice(0, 20)
        .map((p: Record<string, unknown>) => ({ brand: clip(p.brand, 120), name: clip(p.name, 120), category: cat(p.category), unsure: !!p.unsure }))
        .filter((p: { name: string; brand: string }) => p.name || p.brand);
      return json({ ok: true, left: q.left, products });
    }
    return json({ ok: true, left: q.left, item: {
      brand: clip(out.brand, 120), name: clip(out.name, 120), category: cat(out.category),
      ingredients: clip(out.ingredients, 8000), partial: !!out.partial, unsure: !!out.unsure } });
  } catch (_e) {
    // 识别失败：把这次扣掉的次数还回去
    if (takenId) await admin.from("shelf_scans").delete().eq("id", takenId);
    return json({ ok: false, error: "ai_error" }, 502);
  }
});
