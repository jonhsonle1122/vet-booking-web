import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";

/**
 * Xác thực hồ sơ thú cưng bằng mã 6 số gửi qua email (Resend).
 * - Mã băm SHA-256 khi lưu, hết hạn 10 phút, sai tối đa 5 lần, gửi lại chờ 30 giây.
 * - Xác thực xong cấp phiên 30 phút qua cookie httpOnly (token ngẫu nhiên phía server).
 * - Lưu trong bộ nhớ server (globalThis) như seed mode: đủ cho demo/một instance;
 *   chạy nhiều instance thật nên chuyển sang bảng database/Redis (ghi ở README).
 * - Chưa cấu hình RESEND_API_KEY: chế độ demo — API trả mã ngay để hiện trên màn hình
 *   kèm ghi chú, KHÔNG gửi email thật.
 */
export const PET_SESSION_COOKIE = "pawcare_pet_session";
const CODE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const MAX_ATTEMPTS = 5;

interface OtpEntry { hash: string; expiresAt: number; attempts: number; lastSentAt: number; }
interface SessionEntry { phone: string; expiresAt: number; }

const g = globalThis as unknown as { __pawOtp?: Map<string, OtpEntry>; __pawPetSessions?: Map<string, SessionEntry> };
function otpStore(): Map<string, OtpEntry> { if (!g.__pawOtp) g.__pawOtp = new Map(); return g.__pawOtp; }
function sessionStore(): Map<string, SessionEntry> { if (!g.__pawPetSessions) g.__pawPetSessions = new Map(); return g.__pawPetSessions; }

function hashCode(phone: string, code: string): string {
  return createHash("sha256").update(`pawcare-otp:${phone}:${code}`).digest("hex");
}

export function maskEmail(email?: string): string {
  if (!email || !email.includes("@")) return "";
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}•••@${domain}`;
}

export type IssueResult =
  | { ok: true; demoCode?: string; sentTo: string }
  | { ok: false; status: number; error: string };

export async function issueOtp(phone: string, email: string | undefined, customerName: string): Promise<IssueResult> {
  const store = otpStore();
  const prev = store.get(phone);
  if (prev && Date.now() - prev.lastSentAt < RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((RESEND_COOLDOWN_MS - (Date.now() - prev.lastSentAt)) / 1000);
    return { ok: false, status: 429, error: `Vui lòng chờ ${wait} giây rồi gửi lại mã.` };
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  store.set(phone, { hash: hashCode(phone, code), expiresAt: Date.now() + CODE_TTL_MS, attempts: 0, lastSentAt: Date.now() });

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey && email) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.RESEND_FROM?.trim() || "PawCare <onboarding@resend.dev>",
          to: [email],
          subject: `${code} là mã xác thực hồ sơ thú cưng PawCare`,
          text: `Xin chào ${customerName},\n\nMã xác thực để xem hồ sơ thú cưng của bạn tại PawCare là: ${code}\nMã hết hạn sau 10 phút. Không chia sẻ mã này cho người khác.\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.`,
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}`);
      return { ok: true, sentTo: maskEmail(email) };
    } catch {
      store.delete(phone);
      return { ok: false, status: 502, error: "Không gửi được email mã xác thực. Vui lòng thử lại sau hoặc liên hệ phòng khám." };
    }
  }
  // Chưa cấu hình Resend (hoặc khách chưa có email): hiện mã demo trên màn hình.
  return { ok: true, demoCode: code, sentTo: email ? maskEmail(email) : "" };
}

export type VerifyResult = { ok: true; token: string } | { ok: false; status: number; error: string };

export function verifyOtp(phone: string, code: string): VerifyResult {
  const store = otpStore();
  const entry = store.get(phone);
  if (!entry) return { ok: false, status: 400, error: "Chưa có mã nào được gửi cho số này. Hãy bấm gửi mã trước." };
  if (Date.now() > entry.expiresAt) {
    store.delete(phone);
    return { ok: false, status: 400, error: "Mã đã hết hạn (10 phút). Hãy gửi mã mới." };
  }
  if (entry.attempts >= MAX_ATTEMPTS) {
    store.delete(phone);
    return { ok: false, status: 429, error: "Nhập sai quá 5 lần, mã đã bị hủy. Hãy gửi mã mới." };
  }
  const given = Buffer.from(hashCode(phone, code.trim()));
  const expected = Buffer.from(entry.hash);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    entry.attempts += 1;
    const left = MAX_ATTEMPTS - entry.attempts;
    return { ok: false, status: 400, error: left > 0 ? `Mã không đúng. Còn ${left} lần thử.` : "Mã không đúng. Mã đã bị hủy, hãy gửi mã mới." };
  }
  store.delete(phone);
  const token = randomBytes(24).toString("hex");
  sessionStore().set(token, { phone, expiresAt: Date.now() + SESSION_TTL_MS });
  return { ok: true, token };
}

export function sessionPhone(token: string | undefined): string | null {
  if (!token) return null;
  const s = sessionStore().get(token);
  if (!s) return null;
  if (Date.now() > s.expiresAt) { sessionStore().delete(token); return null; }
  return s.phone;
}
export const PET_SESSION_MAX_AGE = SESSION_TTL_MS / 1000;
