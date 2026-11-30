// THE ONEA — 后台中文 → 英文翻译（DeepL）
// 只有登录后台的你能调用；DeepL 密钥保存在 Supabase 的 Secrets 里（名字：DEEPL_KEY），不会出现在网页里。
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    // 1. 只允许已登录的后台账号
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ error: "not_allowed" }, 401);

    // 2. 检查内容
    const { texts } = await req.json();
    if (!Array.isArray(texts) || texts.length === 0 || texts.length > 50) return json({ error: "bad_request" }, 400);
    const total = texts.reduce((n: number, t: unknown) => n + String(t ?? "").length, 0);
    if (total > 20000) return json({ error: "too_long" }, 400);

    // 3. 调用 DeepL（免费版密钥以 :fx 结尾）
    const key = Deno.env.get("DEEPL_KEY");
    if (!key) return json({ error: "no_key" }, 500);
    const host = key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
    const r = await fetch(host + "/v2/translate", {
      method: "POST",
      headers: { Authorization: "DeepL-Auth-Key " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        text: texts.map((t: unknown) => String(t ?? "")),
        source_lang: "ZH",
        target_lang: "EN-US",
        tag_handling: "xml",
        ignore_tags: ["x"],          // <x>…</x> 里的固定译名不翻译
        preserve_formatting: true,
      }),
    });
    if (!r.ok) return json({ error: "deepl_" + r.status }, 502);
    const d = await r.json();
    return json({ texts: d.translations.map((t: { text: string }) => t.text) });
  } catch (_e) {
    return json({ error: "server" }, 500);
  }
});
