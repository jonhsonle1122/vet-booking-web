import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { testAiKey } from "@/lib/ai";
import { getDb, aiKeys } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Test khóa AI thật trước khi lưu (chỉ admin đầy đủ; demo 403). */
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;
  const { provider, key, model } = await req.json().catch(() => ({}));
  if (!["gemini", "openrouter"].includes(provider) || !key?.trim()) {
    return NextResponse.json({ error: "Chọn nhà cung cấp và dán khóa trước khi test." }, { status: 400 });
  }
  const db = await getDb();
  try {
    await testAiKey(provider, String(key).trim(), model || aiKeys(db.settings).model);
    return NextResponse.json({ ok: true, message: "Khóa hoạt động tốt." });
  } catch (e) {
    return NextResponse.json({ error: "Khóa không dùng được: " + (e instanceof Error ? e.message : "lỗi không rõ") }, { status: 400 });
  }
}
