import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { upsert, remove, saveSettings, type Entity } from "@/lib/data";
import { uid } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ENTITIES: Entity[] = ["services", "doctors", "customers", "pets", "appointments", "medicalRecords", "vaccinations", "payments"];
const PREFIX: Record<string, string> = { services: "sv", doctors: "bs", customers: "kh", pets: "pet", appointments: "ap", medicalRecords: "mr", vaccinations: "vc", payments: "pay" };

/**
 * Mọi thao tác ghi của admin đi qua đây và bị guard phía server:
 * chưa đăng nhập 401, demo chỉ xem 403.
 * Body: { entity, action: "upsert"|"delete"|"settings", payload }
 */
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;
  const { entity, action, payload } = await req.json().catch(() => ({}));
  try {
    if (action === "settings") {
      const clean = { ...payload };
      // Khóa rỗng = giữ nguyên khóa cũ, không xóa mất.
      if (!clean.geminiKey) delete clean.geminiKey;
      if (!clean.openrouterKey) delete clean.openrouterKey;
      await saveSettings(clean);
      return NextResponse.json({ ok: true });
    }
    if (!ENTITIES.includes(entity)) return NextResponse.json({ error: "Entity không hợp lệ." }, { status: 400 });
    if (action === "delete") {
      if (!payload?.id) return NextResponse.json({ error: "Thiếu id." }, { status: 400 });
      await remove(entity, String(payload.id));
      return NextResponse.json({ ok: true });
    }
    if (action === "upsert") {
      if (entity === "doctors" && payload?.avatar) {
        const avatar = String(payload.avatar);
        const okUrl = /^https?:\/\//.test(avatar);
        const okData = /^data:image\/(jpeg|png|webp|gif);base64,/.test(avatar) && avatar.length <= 720_000;
        if (!okUrl && !okData) {
          return NextResponse.json({ error: "Avatar bác sĩ phải là URL http(s) hoặc ảnh tải lên (data URL tối đa ~512KB ở chế độ seed)." }, { status: 400 });
        }
      }
      if (entity === "payments") {
        const amount = Number(payload?.amount);
        if (!payload?.appointmentId || !Number.isFinite(amount) || amount <= 0) {
          return NextResponse.json({ error: "Thanh toán cần lịch hẹn và số tiền lớn hơn 0." }, { status: 400 });
        }
        if (!["tien_mat", "chuyen_khoan", "vietqr"].includes(payload?.method)) {
          return NextResponse.json({ error: "Phương thức thanh toán không hợp lệ." }, { status: 400 });
        }
        payload.amount = Math.round(amount);
        payload.invoiceCode = payload.invoiceCode || ("HD-" + uid("").slice(1).toUpperCase());
        payload.paidAt = payload.paidAt || new Date().toISOString().slice(0, 10);
      }
      if (entity === "vaccinations" && (!payload?.petId || !payload?.vaccine?.trim() || !payload?.date || !payload?.nextDate)) {
        return NextResponse.json({ error: "Mũi tiêm cần thú cưng, tên vaccine, ngày tiêm và ngày nhắc lại." }, { status: 400 });
      }
      const row = { ...payload, id: payload?.id || uid(PREFIX[entity] ?? "id") };
      await upsert(entity, row);
      return NextResponse.json({ ok: true, id: row.id });
    }
    return NextResponse.json({ error: "Action không hợp lệ." }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Lỗi server." }, { status: 500 });
  }
}
