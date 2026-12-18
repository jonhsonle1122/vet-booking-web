import { NextRequest, NextResponse } from "next/server";
import { getDb, upsert } from "@/lib/data";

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
