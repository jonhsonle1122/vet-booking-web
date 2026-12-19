"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type { Appointment, ClinicSettings, Customer, Doctor, MedicalRecord, Payment, Pet, Service, Vaccination } from "@/lib/types";

export interface AdminData {
  role: "admin" | "demo"; supabase: boolean;
  services: Service[]; doctors: Doctor[]; customers: Customer[]; pets: Pet[];
  appointments: Appointment[]; medicalRecords: MedicalRecord[]; vaccinations: Vaccination[]; payments: Payment[];
  settings: Omit<ClinicSettings, "geminiKey" | "openrouterKey">;
  ai: { gemini: string | null; openrouter: string | null; model: string; fromEnv: { gemini: boolean; openrouter: boolean } };
}
interface Ctx { data: AdminData | null; refresh: () => Promise<void>; mutate: (entity: string, action: string, payload: unknown) => Promise<boolean>; }
const AdminCtx = createContext<Ctx>({ data: null, refresh: async () => {}, mutate: async () => false });
export const useAdmin = () => useContext(AdminCtx);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AdminData | null>(null);
  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/data");
    if (res.ok) setData(await res.json());
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const mutate = useCallback(async (entity: string, action: string, payload: unknown) => {
    const res = await fetch("/api/admin/mutate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, action, payload }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) { toast.error(j.error ?? "Thao tác thất bại."); return false; }
    toast.success("Đã lưu thay đổi.");
    await refresh();
    return true;
  }, [refresh]);

  return <AdminCtx.Provider value={{ data, refresh, mutate }}>{children}</AdminCtx.Provider>;
}
