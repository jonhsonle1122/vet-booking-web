import { NextResponse } from "next/server";
import { requireAnyRole } from "@/lib/admin-auth";
import { getDb, isSupabase, maskKey, aiKeys } from "@/lib/data";
import { maskPhone } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Toàn bộ dữ liệu cho admin. Demo: che SĐT khách, khóa AI chỉ hiện ••••4 ký tự cuối. */
export async function GET() {
  const auth = await requireAnyRole();
  if ("error" in auth) return auth.error;
  const db = await getDb();
  const keys = aiKeys(db.settings);
  const { geminiKey, openrouterKey, ...hours } = db.settings;
  return NextResponse.json({
    role: auth.role, supabase: isSupabase(),
    services: db.services, doctors: db.doctors,
    customers: auth.role === "demo" ? db.customers.map((c) => ({ ...c, phone: maskPhone(c.phone) })) : db.customers,
    pets: db.pets, appointments: db.appointments,
    medicalRecords: db.medicalRecords, vaccinations: db.vaccinations, payments: db.payments,
    settings: hours,
    ai: {
      gemini: maskKey(keys.gemini), openrouter: maskKey(keys.openrouter),
      model: keys.model,
      fromEnv: { gemini: !geminiKey && !!process.env.GEMINI_API_KEY, openrouter: !openrouterKey && !!process.env.OPENROUTER_API_KEY },
    },
  });
}
