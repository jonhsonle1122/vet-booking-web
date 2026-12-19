import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/data";
import { PET_SESSION_COOKIE, sessionPhone } from "@/lib/otp";

export const dynamic = "force-dynamic";

/**
 * Hồ sơ thú cưng theo SĐT chủ — CHỈ khi đã xác thực mã 6 số qua email
 * (cookie phiên 30 phút khớp đúng SĐT). Nhập SĐT không thôi không xem được bệnh án.
 */
export async function GET(req: NextRequest) {
  const phone = (req.nextUrl.searchParams.get("phone") ?? "").replace(/\s/g, "");
  if (!phone) return NextResponse.json({ error: "Nhập số điện thoại của chủ." }, { status: 400 });
  const verifiedPhone = sessionPhone(req.cookies.get(PET_SESSION_COOKIE)?.value);
  if (verifiedPhone !== phone) {
    return NextResponse.json({ error: "Cần xác thực mã 6 số gửi về email trước khi xem hồ sơ.", needOtp: true }, { status: 401 });
  }
  const db = await getDb();
  const customer = db.customers.find((c) => c.phone === phone);
  if (!customer) return NextResponse.json({ error: "Chưa có hồ sơ với số điện thoại này. Hãy đặt lịch lần đầu để tạo hồ sơ." }, { status: 404 });
  const pets = db.pets.filter((p) => p.customerId === customer.id);
  const petIds = new Set(pets.map((p) => p.id));
  return NextResponse.json({
    customer: { name: customer.name, phone: customer.phone },
    pets,
    appointments: db.appointments.filter((a) => petIds.has(a.petId)).map((a) => ({
      ...a,
      serviceName: db.services.find((s) => s.id === a.serviceId)?.name ?? "",
      doctorName: db.doctors.find((d) => d.id === a.doctorId)?.name ?? "",
      petName: db.pets.find((p) => p.id === a.petId)?.name ?? "",
    })).sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time)),
    medicalRecords: db.medicalRecords.filter((r) => petIds.has(r.petId)),
    vaccinations: db.vaccinations.filter((v) => petIds.has(v.petId)),
  });
}
