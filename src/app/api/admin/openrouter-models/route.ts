import { NextResponse } from "next/server";
import { requireAnyRole } from "@/lib/admin-auth";
import { getDb, aiKeys } from "@/lib/data";
import { fetchOpenRouterModels, pickDefaultFreeModel } from "@/lib/openrouter-models";

export const dynamic = "force-dynamic";

/** Danh sách model OpenRouter thật cho admin chọn (demo xem được, không chứa khóa). */
export async function GET() {
  const auth = await requireAnyRole();
  if ("error" in auth) return auth.error;
  try {
    const [models, db] = await Promise.all([fetchOpenRouterModels(), getDb()]);
    return NextResponse.json({
      models,
      defaultFree: pickDefaultFreeModel(models),
      selected: aiKeys(db.settings).model, // rỗng = tự động model miễn phí
      freeCount: models.filter((m) => m.free).length,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Không tải được danh sách model." },
      { status: 502 },
    );
  }
}
