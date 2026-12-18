import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/**
 * Bảo vệ admin bằng mật khẩu qua biến môi trường (cùng cơ chế web truyện):
 * - ADMIN_PASSWORD: toàn quyền ghi.
 * - ADMIN_DEMO_PASSWORD (tùy chọn): demo CHỈ XEM — server chặn mọi ghi (403),
 *   SĐT khách bị che một phần. Để trống = tắt demo.
 * Cookie chứa SHA-256 băm kèm vai trò + mật khẩu (không chứa mật khẩu gốc,
 * sửa cookie không giả được vai trò vì token demo khác hẳn token admin).
 */
export const ADMIN_COOKIE = "pawcare_admin_session";
export type AdminRole = "admin" | "demo";

export function adminPassword(): string { return process.env.ADMIN_PASSWORD || "admin123"; }
export function adminDemoPassword(): string | null {
  const pw = process.env.ADMIN_DEMO_PASSWORD?.trim();
  return pw ? pw : null;
}
async function sha256Hex(text: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function adminToken(): Promise<string> { return sha256Hex(`pawcare-admin:${adminPassword()}`); }
export async function adminDemoToken(): Promise<string | null> {
  const pw = adminDemoPassword();
  return pw ? sha256Hex(`pawcare-admin-demo:${pw}`) : null;
}
export async function currentRole(): Promise<AdminRole | null> {
  const value = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!value) return null;
  if (value === (await adminToken())) return "admin";
  const demo = await adminDemoToken();
  if (demo && value === demo) return "demo";
  return null;
}
/** Guard cho API ghi: trả NextResponse lỗi nếu không phải admin đầy đủ, null nếu qua. */
export async function requireAdmin(): Promise<NextResponse | null> {
  const role = await currentRole();
  if (!role) return NextResponse.json({ error: "Chưa đăng nhập admin." }, { status: 401 });
  if (role === "demo") return NextResponse.json({ error: "Tài khoản demo chỉ xem — không thể thay đổi dữ liệu." }, { status: 403 });
  return null;
}
export async function requireAnyRole(): Promise<{ role: AdminRole } | { error: NextResponse }> {
  const role = await currentRole();
  if (!role) return { error: NextResponse.json({ error: "Chưa đăng nhập admin." }, { status: 401 }) };
  return { role };
}
