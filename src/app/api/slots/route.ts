import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/data";
import { genSlots, isPastSlot } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Slot trống thật cho một ngày (+ bác sĩ nếu chọn). Slot đã có lịch / quá khứ bị khóa. */
export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date") ?? "";
  const doctorId = req.nextUrl.searchParams.get("doctorId") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "Ngày không hợp lệ." }, { status: 400 });
  const db = await getDb();
  const s = db.settings;
  const all = genSlots(s.openTime, s.closeTime, s.lunchStart, s.lunchEnd, s.slotMinutes);
  const activeDoctors = db.doctors.filter((d) => d.active);
  const booked = db.appointments.filter((a) => a.date === date && a.status !== "da_huy");
  const slots = all.map((time) => {
    let full: boolean;
    if (doctorId) full = booked.some((a) => a.time === time && a.doctorId === doctorId);
    else full = activeDoctors.every((d) => booked.some((a) => a.time === time && a.doctorId === d.id));
    return { time, available: !full && !isPastSlot(date, time) };
  });
  return NextResponse.json({ date, slots });
}
