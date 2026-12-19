import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/data";
import { issueOtp } from "@/lib/otp";

export const dynamic = "force-dynamic";

/**
 * Gửi mã xác thực 6 số về email của khách theo SĐT (Resend khi cấu hình
 * RESEND_API_KEY; chưa cấu hình thì trả demoCode để hiện trên màn hình).
 * Không tiết lộ SĐT có tồn tại hay không qua thông điệp khác biệt ở luồng thật:
 * SĐT không có hồ sơ vẫn trả ok nhưng không gửi gì (trừ demo mode ghi rõ).
 */
export async function POST(req: NextRequest) {
  const { phone } = await req.json().catch(() => ({}));
  const clean = String(phone ?? "").replace(/\s/g, "");
  if (!/^0\d{8,10}$/.test(clean)) {
    return NextResponse.json({ error: "Số điện thoại không hợp lệ (bắt đầu bằng 0, 9-11 số)." }, { status: 400 });
  }
  const db = await getDb();
  const customer = db.customers.find((c) => c.phone === clean);
  const demoMode = !process.env.RESEND_API_KEY?.trim();
  if (!customer) {
    if (demoMode) {
      return NextResponse.json({ error: "Chưa có hồ sơ với số điện thoại này. Hãy đặt lịch lần đầu để tạo hồ sơ." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, sentTo: "", message: "Nếu số điện thoại có hồ sơ, mã xác thực đã được gửi về email đăng ký." });
  }
  const result = await issueOtp(clean, customer.email, customer.name);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({
    ok: true,
    sentTo: result.sentTo,
    demoCode: result.demoCode ?? null,
    message: result.demoCode
      ? "Chế độ demo (chưa cấu hình Resend): mã hiện ngay bên dưới, không gửi email thật."
      : `Đã gửi mã 6 số về email ${result.sentTo}. Mã hết hạn sau 10 phút.`,
  });
}
