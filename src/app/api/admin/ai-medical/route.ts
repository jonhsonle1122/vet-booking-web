import { NextRequest, NextResponse } from "next/server";
import { requireAnyRole } from "@/lib/admin-auth";
import { getDb, aiKeys } from "@/lib/data";
import { aiChat } from "@/lib/ai";

export const dynamic = "force-dynamic";

const SYSTEM = `Bạn là trợ lý của bác sĩ thú y tại phòng khám PawCare. Từ thông tin bệnh án bác sĩ cung cấp, hãy viết:
1) TÓM TẮT BỆNH ÁN (2-3 câu, cho hồ sơ nội bộ)
2) HƯỚNG DẪN SAU KHÁM cho chủ nuôi (thân thiện, gạch đầu dòng: chăm sóc tại nhà, dấu hiệu cần quay lại ngay, lịch tái khám/tiêm nhắc nếu có)
Chỉ dựa trên thông tin được cấp, không tự thêm chẩn đoán hay thuốc mới. Tiếng Việt.`;

/** AI tóm tắt bệnh án + viết hướng dẫn sau khám — chỉ là NHÁP, bác sĩ sửa rồi mới lưu. */
export async function POST(req: NextRequest) {
  const auth = await requireAnyRole();
  if ("error" in auth) return auth.error;
  const { petName, species, diagnosis, prescription } = await req.json().catch(() => ({}));
  if (!diagnosis?.trim()) return NextResponse.json({ error: "Nhập chẩn đoán trước khi nhờ AI viết nháp." }, { status: 400 });
  const db = await getDb();
  const keys = aiKeys(db.settings);
  const input = `Thú cưng: ${petName ?? "?"} (${species ?? "?"})\nChẩn đoán: ${diagnosis}\nĐơn thuốc: ${prescription ?? "(chưa ghi)"}`;
  if (keys.gemini || keys.openrouter) {
    try {
      const text = await aiChat(keys, SYSTEM, input);
      if (text) {
        const [summaryPart, ...rest] = text.split(/HƯỚNG DẪN SAU KHÁM/i);
        return NextResponse.json({
          source: "ai",
          summary: summaryPart.replace(/TÓM TẮT BỆNH ÁN/i, "").replace(/^[:\s#*-]+/, "").trim(),
          careGuide: rest.join(" ").replace(/^[:\s#*-]+/, "").trim() || text,
        });
      }
    } catch { /* rơi xuống mẫu rule-based */ }
  }
  return NextResponse.json({
    source: "rule",
    note: "Chưa cấu hình khóa AI (Admin > Cài đặt) — đây là mẫu rule-based, bác sĩ sửa lại trước khi lưu.",
    summary: `${petName ?? "Bé"}: ${diagnosis}.${prescription ? " Đơn: " + prescription + "." : ""}`,
    careGuide: [
      `Chăm sóc tại nhà cho ${petName ?? "bé"}: cho uống thuốc đúng liều theo đơn (${prescription || "theo hướng dẫn của bác sĩ"}), ăn nhẹ, uống đủ nước, nghỉ ngơi nơi thoáng mát.`,
      "Đưa bé quay lại ngay nếu: bỏ ăn kéo dài, nôn/tiêu chảy liên tục, khó thở, lờ đờ hoặc triệu chứng nặng hơn.",
      "Tái khám theo lịch hẹn của bác sĩ để kiểm tra tiến triển.",
    ].join("\n"),
  });
}
