"use client";
import { useState } from "react";
import { useAdmin } from "@/components/admin-data";
import { SPECIES_LABEL, type Customer, type Pet, type Species } from "@/lib/types";
import { todayStr } from "@/lib/utils";

export default function AdminCustomersPage() {
  const { data, mutate } = useAdmin();
  const [search, setSearch] = useState("");
  const [custForm, setCustForm] = useState<Partial<Customer>>({ name: "", phone: "" });
  const [petForm, setPetForm] = useState<Partial<Pet>>({ name: "", species: "cho", breed: "", ageYears: 1, weightKg: 3, customerId: "" });
  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;

  const customers = data.customers.filter((c) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search) ||
    data.pets.some((p) => p.customerId === c.id && p.name.toLowerCase().includes(search.toLowerCase())));

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Khách hàng &amp; thú cưng</h1>
      <input className="input mt-5 max-w-md" placeholder="🔎 Tìm theo tên khách, SĐT hoặc tên bé…" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="grid xl:grid-cols-[1fr_320px] gap-5 mt-5 items-start">
        <div className="space-y-4">
          {customers.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="font-extrabold text-slate-800">{c.name}</span>
                  <span className="text-slate-500 text-sm"> · 📞 {c.phone}</span>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost !py-1.5 !px-3.5 text-sm" onClick={() => setCustForm(c)}>Sửa khách</button>
                  <button className="chip bg-red-50 text-red-500 border border-red-200 py-1.5 px-3.5"
                    onClick={() => { if (confirm("Xóa khách " + c.name + "?")) mutate("customers", "delete", { id: c.id }); }}>Xóa</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {data.pets.filter((p) => p.customerId === c.id).map((p) => (
                  <span key={p.id} className="chip bg-orange-50 border border-orange-100 text-slate-700 py-1.5 px-3">
                    {p.species === "cho" ? "🐶" : p.species === "meo" ? "🐱" : "🐰"} <b>{p.name}</b> · {SPECIES_LABEL[p.species]} {p.breed} · {p.ageYears} tuổi · {p.weightKg}kg
                    <button className="text-teal-700 font-bold ml-1" onClick={() => setPetForm(p)}>Sửa</button>
                    <button className="text-red-400 font-bold" onClick={() => { if (confirm("Xóa bé " + p.name + "?")) mutate("pets", "delete", { id: p.id }); }}>✕</button>
                  </span>
                ))}
                {data.pets.every((p) => p.customerId !== c.id) && <span className="text-sm text-slate-400">Chưa có thú cưng</span>}
              </div>
            </div>
          ))}
          {customers.length === 0 && <p className="text-slate-400">Không tìm thấy khách nào.</p>}
        </div>

        <div className="space-y-5 sticky top-6">
          <form className="card p-5 space-y-3" onSubmit={async (e) => {
            e.preventDefault();
            if (await mutate("customers", "upsert", { ...custForm, createdAt: custForm.createdAt ?? todayStr() })) setCustForm({ name: "", phone: "" });
          }}>
            <h2 className="font-extrabold text-teal-900">{custForm.id ? "Sửa khách" : "Thêm khách"}</h2>
            <div><label className="label">Họ tên *</label><input className="input" required value={custForm.name ?? ""} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} /></div>
            <div><label className="label">Số điện thoại *</label><input className="input" required value={custForm.phone ?? ""} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} /></div>
            <div className="flex gap-2">
              <button className="btn-primary flex-1">{custForm.id ? "Lưu" : "Thêm khách"}</button>
              {custForm.id && <button type="button" className="btn-ghost" onClick={() => setCustForm({ name: "", phone: "" })}>Hủy</button>}
            </div>
          </form>
          <form className="card p-5 space-y-3" onSubmit={async (e) => {
            e.preventDefault();
            const payload = { ...petForm, ageYears: Number(petForm.ageYears) || 0, weightKg: Number(petForm.weightKg) || 0 };
            if (await mutate("pets", "upsert", payload)) setPetForm({ name: "", species: "cho", breed: "", ageYears: 1, weightKg: 3, customerId: "" });
          }}>
            <h2 className="font-extrabold text-teal-900">{petForm.id ? "Sửa thú cưng" : "Thêm thú cưng"}</h2>
            <div><label className="label">Chủ nuôi *</label>
              <select className="input" required value={petForm.customerId ?? ""} onChange={(e) => setPetForm({ ...petForm, customerId: e.target.value })}>
                <option value="">— Chọn khách —</option>
                {data.customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
              </select></div>
            <div><label className="label">Tên bé *</label><input className="input" required value={petForm.name ?? ""} onChange={(e) => setPetForm({ ...petForm, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Loài</label>
                <select className="input" value={petForm.species} onChange={(e) => setPetForm({ ...petForm, species: e.target.value as Species })}>
                  <option value="cho">🐶 Chó</option><option value="meo">🐱 Mèo</option><option value="khac">🐰 Khác</option>
                </select></div>
              <div><label className="label">Giống</label><input className="input" value={petForm.breed ?? ""} onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })} /></div>
              <div><label className="label">Tuổi (năm)</label><input className="input" type="number" min="0" step="0.5" value={petForm.ageYears ?? 0} onChange={(e) => setPetForm({ ...petForm, ageYears: Number(e.target.value) })} /></div>
              <div><label className="label">Cân nặng (kg)</label><input className="input" type="number" min="0" step="0.1" value={petForm.weightKg ?? 0} onChange={(e) => setPetForm({ ...petForm, weightKg: Number(e.target.value) })} /></div>
            </div>
            <div className="flex gap-2">
              <button className="btn-peach flex-1">{petForm.id ? "Lưu" : "Thêm bé"}</button>
              {petForm.id && <button type="button" className="btn-ghost" onClick={() => setPetForm({ name: "", species: "cho", breed: "", ageYears: 1, weightKg: 3, customerId: "" })}>Hủy</button>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
