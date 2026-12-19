"use client";
import Link from "next/link";
import { useAdmin } from "@/components/admin-data";
import { STATUS_LABEL } from "@/lib/types";
import { fmtDate, fmtVnd, todayStr } from "@/lib/utils";

export default function AdminDashboard() {
  const { data } = useAdmin();
  if (!data) return <p className="text-slate-400 py-10">Đang tải dữ liệu…</p>;
  const priceOf = (id: string) => data.services.find((s) => s.id === id)?.price ?? 0;
  const today = todayStr();
  const weekStart = todayStr(-6);
  const active = data.appointments.filter((a) => a.status !== "da_huy");
  const todayAppts = active.filter((a) => a.date === today);
  const weekAppts = active.filter((a) => a.date >= weekStart && a.date <= todayStr(6));
  const estimated = active.filter((a) => a.status === "hoan_thanh").reduce((sum, a) => sum + priceOf(a.serviceId), 0);
  const collected = (data.payments ?? []).reduce((sum, p) => sum + p.amount, 0);
  const unpaidCount = active.filter((a) => a.status === "hoan_thanh" && !(data.payments ?? []).some((p) => p.appointmentId === a.id)).length;
  const pending = data.appointments.filter((a) => a.status === "cho_duyet").length;
  const days = Array.from({ length: 7 }, (_, i) => todayStr(i - 6));
  const counts = days.map((d) => active.filter((a) => a.date === d).length);
  const max = Math.max(...counts, 1);

  const stats = [
    { icon: "📅", label: "Lịch hôm nay", value: String(todayAppts.length), sub: `${pending} lịch chờ duyệt` },
    { icon: "🗓️", label: "Lịch 7 ngày qua + tới", value: String(weekAppts.length), sub: "không tính lịch đã hủy" },
    { icon: "💰", label: "Doanh thu đã thu thật", value: fmtVnd(collected), sub: `ước tính ${fmtVnd(estimated)} · ${unpaidCount} lịch chưa thu` },
    { icon: "🐾", label: "Thú cưng / khách", value: `${data.pets.length} / ${data.customers.length}`, sub: data.supabase ? "dữ liệu Supabase" : "chế độ seed demo" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Tổng quan phòng khám</h1>
      <p className="text-slate-500 text-sm mt-1">{fmtDate(today)} · {data.supabase ? "Đang dùng Supabase thật" : "Đang chạy dữ liệu seed (chưa cấu hình Supabase)"}</p>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="text-3xl">{s.icon}</div>
            <div className="font-extrabold text-2xl text-teal-800 mt-2">{s.value}</div>
            <div className="font-semibold text-slate-600 text-sm">{s.label}</div>
            <div className="text-xs text-slate-400">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="card p-6 mt-5">
        <h2 className="font-extrabold text-teal-900 mb-5">Lịch hẹn 7 ngày gần nhất</h2>
        <div className="flex items-end gap-2 sm:gap-4 h-40">
          {days.map((d, i) => (
            <div key={d} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="font-extrabold text-teal-700">{counts[i]}</span>
              <div className={`w-full max-w-14 rounded-t-2xl transition-all ${d === today ? "bg-gradient-to-t from-orange-400 to-orange-300" : "bg-gradient-to-t from-teal-500 to-teal-300"}`}
                style={{ height: `${Math.max(6, (counts[i] / max) * 100)}%` }} />
              <span className={`text-xs ${d === today ? "font-extrabold text-orange-600" : "text-slate-400"}`}>{d === today ? "Hôm nay" : `${d.slice(8)}/${d.slice(5, 7)}`}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6 mt-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-extrabold text-teal-900">Lịch hẹn hôm nay</h2>
          <Link href="/admin/lich-hen" className="text-sm font-bold text-teal-700">Xem tất cả →</Link>
        </div>
        {todayAppts.length === 0 ? <p className="text-slate-400">Hôm nay chưa có lịch nào.</p> : (
          <div className="divide-y divide-orange-50">
            {todayAppts.sort((a, b) => a.time.localeCompare(b.time)).map((a) => (
              <div key={a.id} className="py-3 flex items-center justify-between gap-3 flex-wrap">
                <span className="font-bold text-teal-800 w-14">{a.time}</span>
                <span className="flex-1 min-w-40">
                  <b>{data.pets.find((p) => p.id === a.petId)?.name}</b> · {data.services.find((s) => s.id === a.serviceId)?.name}
                  <span className="block text-sm text-slate-400">{data.doctors.find((d) => d.id === a.doctorId)?.name} · {data.customers.find((c) => c.id === a.customerId)?.name}</span>
                </span>
                <span className="chip bg-teal-50 text-teal-700">{STATUS_LABEL[a.status]}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
