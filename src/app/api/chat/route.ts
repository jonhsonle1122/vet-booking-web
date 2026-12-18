import { NextRequest, NextResponse } from "next/server";
import { getDb, aiKeys } from "@/lib/data";
import { aiChat } from "@/lib/ai";
import { CHAT_SYSTEM, ruleBasedReply } from "@/lib/chat-rules";

export const dynamic = "force-dynamic";

// Rate limit cơ bản theo IP trong bộ nhớ: 20 tin / 10 phút.
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 20;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Bạn nhắn hơi nhanh, chờ một chút rồi thử lại nhé." }, { status: 429 });
  const { message, history } = await req.json().catch(() => ({}));
  if (!message?.trim()) return NextResponse.json({ error: "Nhập nội dung cần tư vấn." }, { status: 400 });
  const db = await getDb();
  const keys = aiKeys(db.settings);
  if (keys.gemini || keys.openrouter) {
    try {
      const ctx = Array.isArray(history)
        ? history.slice(-6).map((m: { role: string; text: string }) => `${m.role === "user" ? "Khách" : "Trợ lý"}: ${m.text}`).join("\n")
        : "";
      const reply = await aiChat(keys, CHAT_SYSTEM, (ctx ? ctx + "\n" : "") + "Khách: " + String(message).slice(0, 1000));
      if (reply) return NextResponse.json({ reply, source: "ai" });
    } catch {
      // AI lỗi -> rơi xuống rule-based, không để khách chờ trắng.
    }
  }
  return NextResponse.json({ reply: ruleBasedReply(String(message)), source: "rule" });
}
