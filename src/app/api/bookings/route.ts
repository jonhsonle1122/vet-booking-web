import { NextRequest, NextResponse } from "next/server";
import { getDb, upsert } from "@/lib/data";
import { genCode, genSlots, isPastSlot, todayStr, uid } from "@/lib/utils";
import type { Appointment, Customer, Pet, Species } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Đặt lịch: kiểm slot trống thật phía server, sinh mã PAW-XXXXXX, lưu khách/thú/lịch. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  const { serviceId, doctorId, date, time, ownerName, phone, pet, symptoms } = body as {
    serviceId: string; doctorId?: string; date: string; time: string;
    ownerName: string; phone: string; symptoms?: string;
    pet: { name: string; species: Species; breed?: string; ageYears?: number; weightKg?: number };
  };
  if (!serviceId || !date || !time || !ownerName?.trim() || !phone?.trim() || !pet?.name?.trim()) {
    return NextResponse.json({ error: "Thiếu thông tin bắt buộc (dịch vụ, ngày giờ, tên chủ, SĐT, tên thú cưng)." }, { status: 400 });
  }
  if (!/^0\d{8,10}$/.test(phone.replace(/\s/g, ""))) {
    return NextResponse.json({ error: "Số điện thoại không hợp lệ (bắt đầu bằng 0, 9-11 số)." }, { status: 400 });
  }
  const db = await getDb();
  const service = db.services.find((s) => s.id === serviceId && s.active);
  if (!service) return NextResponse.json({ error: "Dịch vụ không tồn tại." }, { status: 400 });
  const s = db.settings;
  if (!genSlots(s.openTime, s.closeTime, s.lunchStart, s.lunchEnd, s.slotMinutes).includes(time)) {
    return NextResponse.json({ error: "Giờ này ngoài giờ làm việc của phòng khám." }, { status: 400 });
  }
  if (isPastSlot(date, time)) return NextResponse.json({ error: "Giờ này đã qua, vui lòng chọn giờ khác." }, { status: 400 });

  const booked = db.appointments.filter((a) => a.date === date && a.time === time && a.status !== "da_huy");
  let assignedDoctor = doctorId ?? "";
  if (assignedDoctor) {
    if (!db.doctors.some((d) => d.id === assignedDoctor && d.active)) {
      return NextResponse.json({ error: "Bác sĩ không tồn tại." }, { status: 400 });
    }
    if (booked.some((a) => a.doctorId === assignedDoctor)) {
      return NextResponse.json({ error: "Khung giờ này bác sĩ đã có lịch. Vui lòng chọn giờ hoặc bác sĩ khác." }, { status: 409 });
    }
  } else {
    const free = db.doctors.filter((d) => d.active && !booked.some((a) => a.doctorId === d.id));
    if (!free.length) return NextResponse.json({ error: "Khung giờ này đã kín lịch, vui lòng chọn giờ khác." }, { status: 409 });
    assignedDoctor = free[0].id;
  }

  const cleanPhone = phone.replace(/\s/g, "");
  let customer = db.customers.find((c) => c.phone === cleanPhone);
  if (!customer) {
    customer = { id: uid("kh"), name: ownerName.trim(), phone: cleanPhone, createdAt: todayStr() } satisfies Customer;
    await upsert("customers", { ...customer });
  }
  let petRow = db.pets.find((p) => p.customerId === customer!.id && p.name.toLowerCase() === pet.name.trim().toLowerCase());
  if (!petRow) {
    petRow = {
      id: uid("pet"), customerId: customer.id, name: pet.name.trim(), species: pet.species ?? "khac",
      breed: pet.breed?.trim() ?? "", ageYears: Number(pet.ageYears) || 0, weightKg: Number(pet.weightKg) || 0,
    } satisfies Pet;
    await upsert("pets", { ...petRow });
  }
  let code = genCode();
  while (db.appointments.some((a) => a.code === code)) code = genCode();
  const appt: Appointment = {
    id: uid("ap"), code, customerId: customer.id, petId: petRow.id, serviceId,
    doctorId: assignedDoctor, date, time, status: "cho_duyet",
    symptoms: symptoms?.trim() ?? "", createdAt: todayStr(),
  };
  await upsert("appointments", { ...appt });
  const doctor = db.doctors.find((d) => d.id === assignedDoctor);
  return NextResponse.json({
    code, date, time, serviceName: service.name, price: service.price,
    doctorName: doctor?.name ?? "", petName: petRow.name, ownerName: customer.name, phone: cleanPhone,
  }, { status: 201 });
}
