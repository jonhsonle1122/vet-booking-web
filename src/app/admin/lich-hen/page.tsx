"use client";
import { useState } from "react";
import { useAdmin } from "@/components/admin-data";
import { STATUS_LABEL, type ApptStatus } from "@/lib/types";
import { fmtDate, todayStr } from "@/lib/utils";

const STATUS_STYLE: Record<ApptStatus, string> = {
  cho_duyet: "bg-amber-100 text-amber-700", da_duyet: "bg-teal-100 text-teal-800",
  hoan_thanh: "bg-emerald-100 text-emerald-700", da_huy: "bg-stone-200 text-stone-500",
};

export default function AdminAppointmentsPage() {
  const { data, mutate } = useAdmin();
  const [dateFilter, setDateFilter] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;

  const rows = data.appointments
    .filter((a) => (!dateFilter || a.date === dateFilter) && (!doctorFilter || a.doctorId === doctorFilter) && (!statusFilter || a.status === statusFilter))
    .sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time));

  const setStatus = (id: string, status: ApptStatus) => {
    const a = data.appointments.find((x) => x.id === id);
    if (a) mutate("appointments", "upsert", { ...a, status });
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Lịch hẹn</h1>
      <div className="card p-4 mt-5 flex flex-wrap gap-3 items-end">
        <div><label className="label">Ngày</label>
          <input type="date" className="input" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} /></div>
        <div><label className="label">Bác sĩ</label>
          <select className="input" value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}>
            <option value="">Tất cả</option>
            {data.doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select></div>
        <div><label className="label">Trạng thái</label>
          <select className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></div>
        <button className="btn-ghost" onClick={() => setDateFilter(todayStr())}>Hôm nay</button>
        <button className="btn-ghost" onClick={() => { setDateFilter(""); setDoctorFilter(""); setStatusFilter(""); }}>Xóa lọc</button>
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="w-full text-sm min-w-[820px]">
          <thead><tr className="text-left text-slate-400 border-b border-orange-100">
            <th className="p-4">Mã / Ngày giờ</th><th className="p-4">Khách · Thú cưng</th><th className="p-4">Dịch vụ · Bác sĩ</th>
            <th className="p-4">Triệu chứng</th><th className="p-4">Trạng thái</th><th className="p-4">Thao tác</th>
          </tr></thead>
          <tbody className="divide-y divide-orange-50">
            {rows.map((a) => (
              <tr key={a.id} className="hover:bg-orange-50/40">
                <td className="p-4"><b className="text-teal-800">{a.code}</b><span className="block text-slate-500">{fmtDate(a.date)} · {a.time}</span></td>
                <td className="p-4"><b>{data.pets.find((p) => p.id === a.petId)?.name}</b>
                  <span className="block text-slate-500">{data.customers.find((c) => c.id === a.customerId)?.name} · {data.customers.find((c) => c.id === a.customerId)?.phone}</span></td>
                <td className="p-4">{data.services.find((s) => s.id === a.serviceId)?.name}
                  <span className="block text-slate-500">{data.doctors.find((d) => d.id === a.doctorId)?.name}</span></td>
                <td className="p-4 text-slate-500 max-w-44">{a.symptoms || "—"}</td>
                <td className="p-4"><span className={`chip ${STATUS_STYLE[a.status]}`}>{STATUS_LABEL[a.status]}</span></td>
                <td className="p-4">
                  <div className="flex gap-1.5 flex-wrap">
                    {a.status === "cho_duyet" && <button className="chip bg-teal-500 text-white py-1.5 px-3 hover:bg-teal-600" onClick={() => setStatus(a.id, "da_duyet")}>✓ Duyệt</button>}
                    {a.status === "da_duyet" && <button className="chip bg-emerald-500 text-white py-1.5 px-3 hover:bg-emerald-600" onClick={() => setStatus(a.id, "hoan_thanh")}>Hoàn thành</button>}
                    {a.status !== "da_huy" && a.status !== "hoan_thanh" && (
                      <button className="chip bg-red-50 text-red-500 border border-red-200 py-1.5 px-3" onClick={() => { if (confirm("Hủy lịch " + a.code + "?")) setStatus(a.id, "da_huy"); }}>Hủy</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-400">Không có lịch nào khớp bộ lọc.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
