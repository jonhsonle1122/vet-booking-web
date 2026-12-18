"use client";
import { useState } from "react";
import { useAdmin } from "@/components/admin-data";
import type { Service } from "@/lib/types";
import { fmtVnd } from "@/lib/utils";

const EMPTY: Partial<Service> = { name: "", price: 200000, durationMin: 30, icon: "🩺", description: "", active: true };

export default function AdminServicesPage() {
  const { data, mutate } = useAdmin();
  const [form, setForm] = useState<Partial<Service>>(EMPTY);
  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;
  const set = (k: string, v: unknown) => setForm({ ...form, [k]: v });

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Dịch vụ</h1>
      <div className="grid xl:grid-cols-[1fr_340px] gap-5 mt-5 items-start">
        <div className="grid sm:grid-cols-2 gap-4">
          {data.services.map((s) => (
            <div key={s.id} className={`card p-5 ${!s.active ? "opacity-50" : ""}`}>
              <div className="flex justify-between items-start">
                <span className="text-3xl">{s.icon}</span>
                <span className="font-extrabold text-orange-600">{fmtVnd(s.price)}</span>
              </div>
              <div className="font-bold mt-2">{s.name}</div>
              <p className="text-sm text-slate-500 mt-1">{s.description}</p>
              <div className="flex gap-2 mt-4">
                <button className="btn-ghost !py-1.5 !px-3.5 text-sm" onClick={() => setForm(s)}>Sửa</button>
                <button className="btn-ghost !py-1.5 !px-3.5 text-sm" onClick={() => mutate("services", "upsert", { ...s, active: !s.active })}>
                  {s.active ? "Ẩn" : "Hiện"}
                </button>
                <button className="chip bg-red-50 text-red-500 border border-red-200 py-1.5 px-3.5" onClick={() => { if (confirm("Xóa dịch vụ " + s.name + "?")) mutate("services", "delete", { id: s.id }); }}>Xóa</button>
              </div>
            </div>
          ))}
        </div>
        <form className="card p-5 space-y-3 sticky top-6" onSubmit={async (e) => {
          e.preventDefault();
          if (await mutate("services", "upsert", { ...form, price: Number(form.price) || 0, durationMin: Number(form.durationMin) || 30 })) setForm(EMPTY);
        }}>
          <h2 className="font-extrabold text-teal-900">{form.id ? "Sửa dịch vụ" : "Thêm dịch vụ"}</h2>
          <div className="grid grid-cols-[70px_1fr] gap-3">
            <div><label className="label">Icon</label><input className="input text-center" value={form.icon ?? ""} onChange={(e) => set("icon", e.target.value)} /></div>
            <div><label className="label">Tên dịch vụ *</label><input className="input" required value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Giá (VNĐ)</label><input className="input" type="number" min="0" step="10000" value={form.price ?? 0} onChange={(e) => set("price", e.target.value)} /></div>
            <div><label className="label">Thời lượng (phút)</label><input className="input" type="number" min="5" step="5" value={form.durationMin ?? 30} onChange={(e) => set("durationMin", e.target.value)} /></div>
          </div>
          <div><label className="label">Mô tả</label><textarea className="input" rows={3} value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={!!form.active} onChange={(e) => set("active", e.target.checked)} /> Đang hiển thị cho khách đặt</label>
          <div className="flex gap-2">
            <button className="btn-primary flex-1">{form.id ? "Lưu thay đổi" : "Thêm dịch vụ"}</button>
            {form.id && <button type="button" className="btn-ghost" onClick={() => setForm(EMPTY)}>Hủy</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
