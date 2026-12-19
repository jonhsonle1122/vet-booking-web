import { NextRequest, NextResponse } from "next/server";
import { getDb, upsert } from "@/lib/data";
import { genSlots, isPastSlot, todayStr } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function findAppt(code: string, phone: string) {
  const db = await getDb();
  const appt = db.appointments.find((a) => a.code.toUpperCase() === code.trim().toUpperCase());
  if (!appt) return { db, appt: null };
  const customer = db.customers.find((c) => c.id === appt.customerId);
  if (!customer || customer.phone !== phone.replace(/\s/g, "")) return { db, appt: null };
  return { db, appt };
}

function detail(db: Awaited<ReturnType<typeof getDb>>, appt: NonNullable<Awaited<ReturnType<typeof findAppt>>["appt"]>) {
  return {
    ...appt,
    serviceName: db.services.find((s) => s.id === appt.serviceId)?.name ?? "",
    price: db.services.find((s) => s.id === appt.serviceId)?.price ?? 0,
    doctorName: db.doctors.find((d) => d.id === appt.doctorId)?.name ?? "",
    petName: db.pets.find((p) => p.id === appt.petId)?.name ?? "",
    ownerName: db.customers.find((c) => c.id === appt.customerId)?.name ?? "",
    doctorId: appt.doctorId,
    history: (appt.history ?? []).map((h) => ({
      ...h,
      fromDoctorName: db.doctors.find((d) => d.id === h.fromDoctorId)?.name ?? "",
      toDoctorName: db.doctors.find((d) => d.id === h.toDoctorId)?.name ?? "",
    })),
  };
}

/** Tra cứu lịch bằng mã + SĐT. */
export async function POST(req: NextRequest) {
  const { code, phone } = await req.json().catch(() => ({}));
  if (!code || !phone) return NextResponse.json({ error: "Nhập mã đặt lịch và số điện thoại." }, { status: 400 });
  const { db, appt } = await findAppt(String(code), String(phone));
  if (!appt) return NextResponse.json({ error: "Không tìm thấy lịch với mã + SĐT này." }, { status: 404 });
  return NextResponse.json(detail(db, appt));
}

/** Hủy lịch (đổi trạng thái da_huy) — vẫn cần đúng mã + SĐT. */
export async function PATCH(req: NextRequest) {
  const { code, phone } = await req.json().catch(() => ({}));
  if (!code || !phone) return NextResponse.json({ error: "Nhập mã đặt lịch và số điện thoại." }, { status: 400 });
  const { db, appt } = await findAppt(String(code), String(phone));
  if (!appt) return NextResponse.json({ error: "Không tìm thấy lịch với mã + SĐT này." }, { status: 404 });
  if (appt.status === "hoan_thanh") return NextResponse.json({ error: "Lịch đã hoàn thành, không hủy được." }, { status: 400 });
  const updated = { ...appt, status: "da_huy" as const };
  await upsert("appointments", { ...updated });
  return NextResponse.json(detail(db, updated));
}

/**
 * Đổi lịch (reschedule): khách đổi ngày/giờ/bác sĩ cho lịch chưa khám.
 * Kiểm slot trống như đặt mới (bỏ qua chính lịch này), giữ nguyên mã,
 * ghi lịch sử đổi vào appointment.history.
 */
export async function PUT(req: NextRequest) {
  const { code, phone, date, time, doctorId } = await req.json().catch(() => ({}));
  if (!code || !phone || !date || !time) {
    return NextResponse.json({ error: "Thiếu mã, SĐT, ngày hoặc giờ mới." }, { status: 400 });
  }
  const { db, appt } = await findAppt(String(code), String(phone));
  if (!appt) return NextResponse.json({ error: "Không tìm thấy lịch với mã + SĐT này." }, { status: 404 });
  if (appt.status === "hoan_thanh" || appt.status === "da_huy") {
    return NextResponse.json({ error: "Lịch đã hoàn thành/đã hủy, không đổi được." }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    return NextResponse.json({ error: "Ngày không hợp lệ." }, { status: 400 });
  }
  const s = db.settings;
  if (!genSlots(s.openTime, s.closeTime, s.lunchStart, s.lunchEnd, s.slotMinutes).includes(String(time))) {
    return NextResponse.json({ error: "Giờ này ngoài giờ làm việc của phòng khám." }, { status: 400 });
  }
  if (isPastSlot(String(date), String(time))) {
    return NextResponse.json({ error: "Giờ này đã qua, vui lòng chọn giờ khác." }, { status: 400 });
  }
  const newDoctorId = doctorId ? String(doctorId) : appt.doctorId;
  if (!db.doctors.some((d) => d.id === newDoctorId && d.active)) {
    return NextResponse.json({ error: "Bác sĩ không tồn tại." }, { status: 400 });
  }
  if (date === appt.date && time === appt.time && newDoctorId === appt.doctorId) {
    return NextResponse.json({ error: "Lịch mới trùng lịch cũ, hãy chọn ngày/giờ/bác sĩ khác." }, { status: 400 });
  }
  const conflict = db.appointments.some((a) =>
    a.id !== appt.id && a.date === date && a.time === time && a.doctorId === newDoctorId && a.status !== "da_huy");
  if (conflict) {
    return NextResponse.json({ error: "Khung giờ này bác sĩ đã có lịch. Vui lòng chọn giờ hoặc bác sĩ khác." }, { status: 409 });
  }
  const updated = {
    ...appt, date: String(date), time: String(time), doctorId: newDoctorId,
    history: [...(appt.history ?? []), {
      at: todayStr(), fromDate: appt.date, fromTime: appt.time, fromDoctorId: appt.doctorId,
      toDate: String(date), toTime: String(time), toDoctorId: newDoctorId,
    }],
  };
  await upsert("appointments", { ...updated });
  return NextResponse.json(detail(db, updated));
}
