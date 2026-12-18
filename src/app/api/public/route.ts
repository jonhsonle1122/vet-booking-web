import { NextResponse } from "next/server";
import { getDb, isSupabase } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Dữ liệu công khai cho trang khách: dịch vụ, bác sĩ, giờ làm việc (không khóa AI). */
export async function GET() {
  const db = await getDb();
  const { openTime, closeTime, lunchStart, lunchEnd, slotMinutes } = db.settings;
  return NextResponse.json({
    services: db.services.filter((s) => s.active),
    doctors: db.doctors.filter((d) => d.active),
    hours: { openTime, closeTime, lunchStart, lunchEnd, slotMinutes },
    supabase: isSupabase(),
  });
}
