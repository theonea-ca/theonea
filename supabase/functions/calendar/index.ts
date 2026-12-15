// THE ONEA — 预约日历订阅（iPhone / Google 日历）
// 日历 app 定时打开：https://<项目>.supabase.co/functions/v1/calendar?t=<私密密钥>
// 部署时请关闭「Verify JWT」（日历 app 不会带登录信息，靠链接里的私密密钥验证）。
// 用 Supabase 自带的 SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY，不需要另外设置 Secrets。
import { createClient } from "jsr:@supabase/supabase-js@2";

const ADDRESS = "171 Queens Ave, London, ON N6A 5J7";

const esc = (s: unknown) =>
  String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

// 每行不超过 75 字节（中文按 UTF-8 计算），超出部分换行 + 空格续写
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "", n = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; n = 0; }
    cur += ch; n += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}
const dt = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const money = (n: unknown) => "$" + Number(n ?? 0).toFixed(2).replace(/\.00$/, "");

function same(a: string, b: string) {   // 不泄露时间差的比较
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

Deno.serve(async (req) => {
  const token = new URL(req.url).searchParams.get("t") ?? "";
  if (token.length < 32) return new Response("Not found", { status: 404 });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
  const { data: tk } = await db.from("onea_private").select("value").eq("key", "cal_token").maybeSingle();
  if (!tk?.value || !same(token, tk.value)) return new Response("Not found", { status: 404 });

  const since = new Date(Date.now() - 120 * 864e5).toISOString();
  const { data: rows, error } = await db.from("bookings")
    .select("id, ref, status, name, phone, email, wechat, note, admin_note, items, total_min, total_price, start_at, end_at, completed_at, created_at, confirmed_at")
    .in("status", ["pending", "confirmed", "blocked"]).gte("start_at", since).order("start_at");
  if (error) return new Response("Error", { status: 500 });

  const now = dt(new Date().toISOString());
  const L: string[] = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//The ONEA//Bookings//ZH", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "X-WR-CALNAME:The ONEA 预约", "X-WR-TIMEZONE:America/Toronto",
    "REFRESH-INTERVAL;VALUE=DURATION:PT15M", "X-PUBLISHED-TTL:PT15M",
  ];
  for (const b of rows ?? []) {
    const items = (Array.isArray(b.items) ? b.items : []).map((i: { zh?: string }) => i?.zh).filter(Boolean).join(" + ");
    let title: string, desc: string[];
    if (b.status === "blocked") {
      title = "占用 · " + (b.name || "");
      desc = [b.admin_note || ""];
    } else {
      const tag = b.status === "pending" ? "⏳待付定金 · " : b.completed_at ? "✓ " : "";
      title = `${tag}${b.name || ""}${items ? " · " + items : ""}`;
      desc = [
        items && `护理：${items}（${b.total_min} 分钟 · ${money(b.total_price)}）`,
        b.phone && b.phone !== "-" && `电话：${b.phone}`,
        b.wechat && `微信：${b.wechat}`,
        b.email && `邮箱：${b.email}`,
        b.note && `客人备注：${b.note}`,
        b.admin_note && `我的备注：${b.admin_note}`,
        b.status === "pending" ? "状态：待付定金" : "状态：已确认",
        `编号：${b.ref}`,
      ].filter(Boolean) as string[];
    }
    L.push(
      "BEGIN:VEVENT",
      `UID:${b.id}@theonea.ca`,
      `DTSTAMP:${now}`,
      `LAST-MODIFIED:${dt(b.confirmed_at || b.created_at)}`,
      `DTSTART:${dt(b.start_at)}`,
      `DTEND:${dt(b.end_at)}`,
      `SUMMARY:${esc(title)}`,
      ...(desc.filter(Boolean).length ? [`DESCRIPTION:${esc(desc.filter(Boolean).join("\n"))}`] : []),
      ...(b.status === "blocked" ? [] : [`LOCATION:${esc(ADDRESS)}`]),
      `STATUS:${b.status === "pending" ? "TENTATIVE" : "CONFIRMED"}`,
      "TRANSP:OPAQUE",
      "END:VEVENT",
    );
  }
  L.push("END:VCALENDAR");
  return new Response(L.map(fold).join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="the-onea.ics"',
      "Cache-Control": "no-store",
    },
  });
});
