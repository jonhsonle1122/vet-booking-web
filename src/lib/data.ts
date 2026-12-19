import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Db, ClinicSettings } from "./types";
import { seedDb } from "./seed";

/**
 * Lớp dữ liệu trừu tượng duy nhất của web.
 * - Có NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY: đọc/ghi Supabase thật
 *   (service role phía server; anon chỉ đọc services/doctors theo RLS trong schema.sql).
 * - Không có: seed trong code, giữ trong bộ nhớ server (globalThis) — chạy demo/bán
 *   được ngay; dữ liệu phát sinh mất khi server khởi động lại (ghi rõ ở README).
 *   Phía khách, mã đặt lịch cũng được lưu localStorage để tra cứu lại trên cùng máy.
 */
export function isSupabase(): boolean {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

const g = globalThis as unknown as { __pawDb?: Db };
function seedStore(): Db {
  if (!g.__pawDb) g.__pawDb = seedDb();
  return g.__pawDb;
}

let sb: SupabaseClient | null = null;
/** Client service role phía server (chỉ gọi khi isSupabase()). */
export function supabaseAdmin(): SupabaseClient { return supabase(); }
function supabase(): SupabaseClient {
  if (!sb) sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  return sb;
}

export type Entity = "services" | "doctors" | "customers" | "pets" | "appointments" | "medicalRecords" | "vaccinations" | "payments";
const TABLE: Record<Entity, string> = {
  services: "services", doctors: "doctors", customers: "customers", pets: "pets",
  appointments: "appointments", medicalRecords: "medical_records", vaccinations: "vaccinations", payments: "payments",
};
// camelCase (code) -> snake_case (Supabase)
const FIELDS: Record<string, string> = {
  durationMin: "duration_min", experienceYears: "experience_years", customerId: "customer_id",
  petId: "pet_id", serviceId: "service_id", doctorId: "doctor_id", appointmentId: "appointment_id",
  ageYears: "age_years", weightKg: "weight_kg", careGuide: "care_guide", nextDate: "next_date",
  createdAt: "created_at", invoiceCode: "invoice_code", paidAt: "paid_at",
};
const REV: Record<string, string> = Object.fromEntries(Object.entries(FIELDS).map(([k, v]) => [v, k]));
function toRow(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[FIELDS[k] ?? k] = v;
  return out;
}
function fromRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) out[REV[k] ?? k] = v;
  return out;
}

const DEFAULT_SETTINGS: ClinicSettings = { openTime: "08:00", closeTime: "17:30", lunchStart: "11:30", lunchEnd: "13:30", slotMinutes: 30, openrouterModel: "" };

export async function getDb(): Promise<Db> {
  if (!isSupabase()) return seedStore();
  const client = supabase();
  const load = async (e: Entity) => {
    const { data, error } = await client.from(TABLE[e]).select("*");
    if (error) throw new Error(`Supabase ${TABLE[e]}: ${error.message}`);
    return (data ?? []).map((r) => fromRow(r as Record<string, unknown>));
  };
  const [services, doctors, customers, pets, appointments, medicalRecords, vaccinations, payments, settingsRes] = await Promise.all([
    load("services"), load("doctors"), load("customers"), load("pets"),
    load("appointments"), load("medicalRecords"), load("vaccinations"), load("payments"),
    client.from("settings").select("*").eq("key", "clinic").maybeSingle(),
  ]);
  const settings = { ...DEFAULT_SETTINGS, ...((settingsRes.data?.value as object) ?? {}) } as ClinicSettings;
  return { services, doctors, customers, pets, appointments, medicalRecords, vaccinations, payments, settings } as unknown as Db;
}

/** Thêm mới hoặc cập nhật một bản ghi (theo id). */
export async function upsert(entity: Entity, obj: Record<string, unknown>): Promise<void> {
  if (!isSupabase()) {
    const db = seedStore();
    const arr = db[entity] as unknown as Record<string, unknown>[];
    const i = arr.findIndex((x) => x.id === obj.id);
    if (i >= 0) arr[i] = { ...arr[i], ...obj }; else arr.push(obj);
    return;
  }
  const { error } = await supabase().from(TABLE[entity]).upsert(toRow(obj));
  if (error) throw new Error(error.message);
}

export async function remove(entity: Entity, id: string): Promise<void> {
  if (!isSupabase()) {
    const db = seedStore();
    const arr = db[entity] as unknown as Record<string, unknown>[];
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) arr.splice(i, 1);
    return;
  }
  const { error } = await supabase().from(TABLE[entity]).delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function saveSettings(partial: Partial<ClinicSettings>): Promise<ClinicSettings> {
  if (!isSupabase()) {
    const db = seedStore();
    db.settings = { ...db.settings, ...partial };
    return db.settings;
  }
  const db = await getDb();
  const next = { ...db.settings, ...partial };
  const { error } = await supabase().from("settings").upsert({ key: "clinic", value: next });
  if (error) throw new Error(error.message);
  return next;
}

/** Khóa AI hiệu lực: settings (admin dán) ưu tiên, fallback biến môi trường. */
export function aiKeys(settings: ClinicSettings): { gemini?: string; openrouter?: string; model: string } {
  return {
    gemini: settings.geminiKey || process.env.GEMINI_API_KEY || undefined,
    openrouter: settings.openrouterKey || process.env.OPENROUTER_API_KEY || undefined,
    model: settings.openrouterModel?.trim() || "", // rỗng = tự động chọn model :free (resolveOpenRouterModel)
  };
}
export function maskKey(k?: string): string | null {
  if (!k) return null;
  return "••••" + k.slice(-4);
}
