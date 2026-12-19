import { NextRequest, NextResponse } from "next/server";
import { PET_SESSION_COOKIE, PET_SESSION_MAX_AGE, verifyOtp } from "@/lib/otp";

export const dynamic = "force-dynamic";

/** Kiểm mã 6 số; đúng thì cấp cookie phiên xem hồ sơ 30 phút (httpOnly). */
export async function POST(req: NextRequest) {
  const { phone, code } = await req.json().catch(() => ({}));
  const clean = String(phone ?? "").replace(/\s/g, "");
  if (!clean || !/^\d{6}$/.test(String(code ?? "").trim())) {
    return NextResponse.json({ error: "Nhập mã xác thực gồm 6 số." }, { status: 400 });
  }
  const result = verifyOtp(clean, String(code));
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(PET_SESSION_COOKIE, result.token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: PET_SESSION_MAX_AGE,
    secure: req.headers.get("x-forwarded-proto") === "https" || req.nextUrl.protocol === "https:",
  });
  return res;
}
