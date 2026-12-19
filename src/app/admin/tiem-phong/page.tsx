"use client";
import { useMemo, useState } from "react";
import { useAdmin } from "@/components/admin-data";
import { SPECIES_LABEL, type Vaccination } from "@/lib/types";
import { fmtDate, todayStr } from "@/lib/utils";

type Filter = "tat_ca" | "sap_den_han" | "qua_han" | "da_tiem";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "tat_ca", label: "Tất cả" },
  { key: "sap_den_han", label: "⏳ Sắp đến hạn (30 ngày)" },
  { key: "qua_han", label: "⚠️ Quá hạn" },
  { key: "da_tiem", label: "✅ Đã tiêm" },
];

const emptyForm = { id: "", petId: "", vaccine: "", date: todayStr(), nextDate: todayStr(365), done: false };

export default function AdminVaccinationsPage() {
  const { data, mutate } = useAdmin();
  const [filter, setFilter] = useState<Filter>("tat_ca");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);

  const rows = useMemo(() => {
    if (!data) return [];
    const today = todayStr();
    const in30 = todayStr(30);
    return data.vaccinations
      .filter((v) => {
        if (filter === "da_tiem") return v.done;
        if (filter === "qua_han") return !v.done && v.nextDate < today;
        if (filter === "sap_den_han") return !v.done && v.nextDate >= today && v.nextDate <= in30;
        return true;
      })
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  }, [data, filter]);

  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;
  const today = todayStr();
  const petOf = (id: string) => data.pets.find((p) => p.id === id);
  const ownerOf = (petId: string) => data.customers.find((c) => c.id === petOf(petId)?.customerId);
  const counts = {
    qua_han: data.vaccinations.filter((v) => !v.done && v.nextDate < today).length,
    sap_den_han: data.vaccinations.filter((v) => !v.done && v.nextDate >= today && v.nextDate <= todayStr(30)).length,
  };

  function statusChip(v: Vaccination) {
    if (v.done) return <span className="chip bg-emerald-100 text-emerald-700">Đã tiêm</span>;
    if (v.nextDate < today) return <span className="chip bg-red-100 text-red-600">Quá hạn</span>;
    if (v.nextDate <= todayStr(30)) return <span className="chip bg-amber-100 text-amber-700">Sắp đến hạn</span>;
    return <span className="chip bg-teal-50 text-teal-700">Còn xa</span>;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, id: form.id || undefined };
    if (await mutate("vaccinations", "upsert", payload)) {
      setForm(emptyForm);
      setEditing(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Lịch tiêm phòng 💉</h1>
      <p className="text-slate-500 text-sm mt-1">
        Quản lý mũi tiêm theo thú cưng — dữ liệu này hiện ở mục lịch tiêm phía khách (/thu-cung).
        {counts.qua_han > 0 && <> Có <b className="text-red-500">{counts.qua_han} mũi quá hạn</b></>}
        {counts.sap_den_han > 0 && <> · <b className="text-amber-600">{counts.sap_den_han} mũi sắp đến hạn</b></>}.
      </p>

      <form className="card p-5 mt-5" onSubmit={submit}>
        <h2 className="font-extrabold text-teal-900 mb-3">{editing ? "Sửa mũi tiêm" : "Thêm mũi tiêm"}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div><label className="label">Thú cưng</label>
            <select className="input" required value={form.petId} onChange={(e) => setForm({ ...form, petId: e.target.value })}>
              <option value="">— Chọn bé —</option>
              {data.pets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({SPECIES_LABEL[p.species]}{p.breed ? ` · ${p.breed}` : ""}) — {data.customers.find((c) => c.id === p.customerId)?.name}
                </option>
              ))}
            </select></div>
          <div><label className="label">Tên vaccine</label>
            <input className="input" required placeholder="VD: Dại, 7 bệnh chó, 4 bệnh mèo" value={form.vaccine}
              onChange={(e) => setForm({ ...form, vaccine: e.target.value })} /></div>
          <div><label className="label">Trạng thái</label>
            <select className="input" value={form.done ? "1" : "0"} onChange={(e) => setForm({ ...form, done: e.target.value === "1" })}>
              <option value="0">Chưa tiêm / chờ nhắc</option>
              <option value="1">Đã tiêm</option>
            </select></div>
          <div><label className="label">Ngày tiêm</label>
            <input type="date" className="input" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          <div><label className="label">Ngày nhắc lại</label>
            <input type="date" className="input" required value={form.nextDate} onChange={(e) => setForm({ ...form, nextDate: e.target.value })} /></div>
          <div className="flex items-end gap-2">
            <button className="btn-primary flex-1">{editing ? "Lưu thay đổi" : "Thêm mũi tiêm"}</button>
            {editing && (
              <button type="button" className="btn-ghost" onClick={() => { setForm(emptyForm); setEditing(false); }}>Hủy</button>
            )}
          </div>
        </div>
      </form>

      <div className="flex flex-wrap gap-2 mt-5">
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`chip py-2 px-4 text-sm transition ${filter === f.key ? "bg-teal-500 text-white" : "bg-white border border-teal-100 text-slate-600 hover:bg-teal-50"}`}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="card mt-4 overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead><tr className="text-left text-slate-400 border-b border-orange-100">
            <th className="p-4">Thú cưng · Chủ</th><th className="p-4">Vaccine</th>
            <th className="p-4">Ngày tiêm</th><th className="p-4">Nhắc lại</th>
            <th className="p-4">Trạng thái</th><th className="p-4">Thao tác</th>
          </tr></thead>
          <tbody className="divide-y divide-orange-50">
            {rows.map((v) => (
              <tr key={v.id} className="hover:bg-orange-50/40">
                <td className="p-4"><b>{petOf(v.petId)?.name ?? "—"}</b>
                  <span className="block text-slate-500">{ownerOf(v.petId)?.name} · {ownerOf(v.petId)?.phone}</span></td>
                <td className="p-4 font-semibold">💉 {v.vaccine}</td>
                <td className="p-4">{fmtDate(v.date)}</td>
                <td className="p-4"><b>{fmtDate(v.nextDate)}</b></td>
                <td className="p-4">{statusChip(v)}</td>
                <td className="p-4">
                  <div className="flex gap-1.5 flex-wrap">
                    {!v.done && (
                      <button className="chip bg-emerald-500 text-white py-1.5 px-3 hover:bg-emerald-600"
                        onClick={() => mutate("vaccinations", "upsert", { ...v, done: true, date: today })}>
                        ✓ Đã tiêm
                      </button>
                    )}
                    <button className="chip bg-teal-50 text-teal-700 py-1.5 px-3"
                      onClick={() => { setForm({ ...v }); setEditing(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                      Sửa
                    </button>
                    <button className="chip bg-red-50 text-red-500 border border-red-200 py-1.5 px-3"
                      onClick={() => { if (confirm(`Xóa mũi ${v.vaccine} của ${petOf(v.petId)?.name}?`)) mutate("vaccinations", "delete", { id: v.id }); }}>
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-400">Không có mũi tiêm nào ở mục này.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
