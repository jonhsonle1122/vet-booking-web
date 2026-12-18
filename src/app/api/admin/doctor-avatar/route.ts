import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { isSupabase, supabaseAdmin } from "@/lib/data";

export const dynamic = "force-dynamic";

const BUCKET = "doctor-avatars";
const MAX_SUPABASE_BYTES = 2 * 1024 * 1024; // 2MB khi lưu Storage
const MAX_SEED_BYTES = 512 * 1024; // 512KB khi lưu data URL trong bộ nhớ seed
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
};

/**
 * Tải ảnh đại diện bác sĩ (chỉ admin đầy đủ; demo 403).
 * - Có Supabase: lưu vào bucket Storage công khai "doctor-avatars" (tự tạo nếu chưa có),
 *   trả URL công khai bền.
 * - Seed mode: trả data URL để lưu thẳng vào hồ sơ bác sĩ (giới hạn 512KB,
 *   mất khi server khởi động lại như mọi dữ liệu seed).
 * FormData: file=<ảnh>
 */
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Chưa chọn file ảnh." }, { status: 400 });
  }
  const ext = TYPES[file.type];
  if (!ext) {
    return NextResponse.json({ error: "Chỉ nhận ảnh JPG, PNG, WebP hoặc GIF." }, { status: 400 });
  }
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length === 0) return NextResponse.json({ error: "File ảnh rỗng." }, { status: 400 });

  if (!isSupabase()) {
    if (buf.length > MAX_SEED_BYTES) {
      return NextResponse.json(
        { error: `Ảnh ${(buf.length / 1024).toFixed(0)}KB vượt giới hạn 512KB của chế độ seed — nén ảnh nhỏ lại, hoặc cấu hình Supabase để lưu Storage (tối đa 2MB).` },
        { status: 413 },
      );
    }
    return NextResponse.json({
      ok: true, storage: "seed",
      avatar: `data:${file.type};base64,${buf.toString("base64")}`,
      message: "Đã nhận ảnh (chế độ seed: lưu trong bộ nhớ server, mất khi khởi động lại). Bấm Lưu bác sĩ để áp dụng.",
    });
  }

  if (buf.length > MAX_SUPABASE_BYTES) {
    return NextResponse.json({ error: "Ảnh vượt quá 2MB — nén nhỏ lại rồi tải lên." }, { status: 413 });
  }
  const sb = supabaseAdmin();
  // Tạo bucket công khai nếu chưa có (đã có thì bỏ qua lỗi trùng).
  await sb.storage.createBucket(BUCKET, { public: true, fileSizeLimit: MAX_SUPABASE_BYTES }).catch(() => null);
  const path = `doctor-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, buf, { contentType: file.type, upsert: false });
  if (error) {
    return NextResponse.json({ error: `Tải ảnh lên Supabase Storage thất bại: ${error.message}` }, { status: 502 });
  }
  const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
  return NextResponse.json({
    ok: true, storage: "supabase", avatar: data.publicUrl,
    message: "Đã tải ảnh lên Supabase Storage. Bấm Lưu bác sĩ để áp dụng.",
  });
}
