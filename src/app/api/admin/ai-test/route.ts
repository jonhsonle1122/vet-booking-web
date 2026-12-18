import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { testAiKey } from "@/lib/ai";
import { getDb, aiKeys } from "@/lib/data";

export const dynamic = "force-dynamic";

/**
 * Test khóa + model AI thật (chỉ admin đầy đủ; demo 403).
 * - Dán khóa mới: test khóa đó trước khi lưu.
 * - Để trống khóa: test bằng khóa đã lưu/env — kiểm tra model đang chọn
 *   còn dùng được không (model trả phí hết tín dụng, model bị gỡ... báo rõ).
 * Model rỗng = tự động model :free; kết quả trả kèm model đã dùng thật.
 */
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;
  const { provider, key, model } = await req.json().catch(() => ({}));
  if (!["gemini", "openrouter"].includes(provider)) {
    return NextResponse.json({ error: "Chọn nhà cung cấp AI trước khi test." }, { status: 400 });
  }
  const db = await getDb();
  const saved = aiKeys(db.settings);
  const effectiveKey = String(key ?? "").trim() || (provider === "gemini" ? saved.gemini : saved.openrouter);
  if (!effectiveKey) {
    return NextResponse.json(
      { error: "Chưa có khóa để test: dán khóa vào ô rồi bấm Test, hoặc lưu khóa trước." },
      { status: 400 },
    );
  }
  const effectiveModel = typeof model === "string" ? model : saved.model;
  try {
    const { model: usedModel } = await testAiKey(provider, effectiveKey, effectiveModel);
    return NextResponse.json({
      ok: true,
      model: usedModel,
      message: provider === "openrouter"
        ? `Khóa + model "${usedModel}" hoạt động tốt.`
        : "Khóa Gemini hoạt động tốt.",
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Khóa/model không dùng được (lỗi không rõ)." },
      { status: 400 },
    );
  }
}
