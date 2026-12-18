import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminDemoPassword, adminDemoToken, adminPassword, adminToken } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const { password } = await req.json().catch(() => ({}));
  let token: string | null = null; let role: string | null = null;
  if (password && password === adminPassword()) { token = await adminToken(); role = "admin"; }
  else if (password && adminDemoPassword() && password === adminDemoPassword()) { token = await adminDemoToken(); role = "demo"; }
  if (!token) return NextResponse.json({ error: "Mật khẩu không đúng." }, { status: 401 });
  const res = NextResponse.json({ ok: true, role });
  res.cookies.set(ADMIN_COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
