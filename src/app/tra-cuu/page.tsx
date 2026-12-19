"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { STATUS_LABEL, type ApptStatus } from "@/lib/types";
import { fmtDate, fmtVnd, todayStr, weekdayLabel } from "@/lib/utils";

interface HistoryEntry {
  at: string; fromDate: string; fromTime: string; fromDoctorName: string;
  toDate: string; toTime: string; toDoctorName: string;
}
interface Detail {
  code: string; date: string; time: string; status: ApptStatus; symptoms: string;
  serviceName: string; price: number; doctorName: string; doctorId: string;
  petName: string; ownerName: string; history: HistoryEntry[];
}
const STATUS_STYLE: Record<ApptStatus, string> = {
  cho_duyet: "bg-amber-100 text-amber-700", da_duyet: "bg-teal-100 text-teal-800",
  hoan_thanh: "bg-emerald-100 text-emerald-700", da_huy: "bg-stone-200 text-stone-500",
};

export default function LookupPage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [busy, setBusy] = useState(false);
  // Đổi lịch
  const [rescheduling, setRescheduling] = useState(false);
  const [doctors, setDoctors] = useState<{ id: string; name: string }[]>([]);
  const [newDate, setNewDate] = useState("");
  const [newDoctorId, setNewDoctorId] = useState("");
  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [newTime, setNewTime] = useState("");

  useEffect(() => {
    fetch("/api/public").then((r) => r.json()).then((j) => setDoctors(j.doctors ?? [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!rescheduling || !newDate) return;
    setNewTime("");
    const q = new URLSearchParams({ date: newDate, doctorId: newDoctorId });
    fetch(`/api/slots?${q}`).then((r) => r.json()).then((j) => setSlots(j.slots ?? [])).catch(() => setSlots([]));
  }, [rescheduling, newDate, newDoctorId]);

  function openReschedule() {
    if (!detail) return;
    setNewDate(detail.date >= todayStr() ? detail.date : todayStr(1));
    setNewDoctorId(detail.doctorId);
    setRescheduling(true);
  }

  async function submitReschedule() {
    if (!newDate || !newTime) { toast.error("Chọn ngày và giờ mới trước nhé."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/lookup", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, phone, date: newDate, time: newTime, doctorId: newDoctorId }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { toast.error(j.error ?? "Đổi lịch thất bại."); return; }
      setDetail(j);
      setRescheduling(false);
      toast.success("Đã đổi lịch, mã đặt lịch giữ nguyên.");
    } catch { toast.error("Mất kết nối, thử lại nhé."); }
    finally { setBusy(false); }
  }

  async function call(method: "POST" | "PATCH") {
    setBusy(true);
    try {
      const res = await fetch("/api/lookup", {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, phone }),
      });
      const j = await res.json();
      if (!res.ok) { toast.error(j.error ?? "Không tìm thấy lịch."); return; }
      setDetail(j);
      if (method === "PATCH") toast.success("Đã hủy lịch hẹn.");
    } catch { toast.error("Mất kết nối, thử lại nhé."); }
    finally { setBusy(false); }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold text-teal-900 text-center">Tra cứu lịch hẹn 🔎</h1>
      <p className="text-center text-slate-500 mt-2">Nhập mã đặt lịch (PAW-XXXXXX) và số điện thoại đã đăng ký.</p>
      <form className="card p-6 mt-7 space-y-3" onSubmit={(e) => { e.preventDefault(); call("POST"); }}>
        <div><label className="label">Mã đặt lịch</label>
          <input className="input uppercase tracking-wider font-bold" placeholder="PAW-XXXXXX" value={code} onChange={(e) => setCode(e.target.value)} /></div>
        <div><label className="label">Số điện thoại</label>
          <input className="input" placeholder="09xxxxxxxx" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? "Đang tra…" : "Tra cứu"}</button>
        <p className="text-xs text-slate-400 text-center">Thử bản demo: mã <b>PAW-DEMO05</b> · SĐT <b>0985678901</b></p>
      </form>

      {detail && (
        <div className="card p-6 mt-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xl font-extrabold tracking-wider text-teal-800">{detail.code}</span>
            <span className={`chip ${STATUS_STYLE[detail.status]}`}>{STATUS_LABEL[detail.status]}</span>
          </div>
          <div className="mt-4 space-y-1.5 text-[15px]">
            <p>🐾 Bé <b>{detail.petName}</b> · {detail.serviceName} ({fmtVnd(detail.price)})</p>
            <p>👩‍⚕️ {detail.doctorName} · Chủ: {detail.ownerName}</p>
            <p>📅 {weekdayLabel(detail.date)}, {fmtDate(detail.date)} lúc <b>{detail.time}</b></p>
            {detail.symptoms && <p>📝 Triệu chứng: {detail.symptoms}</p>}
          </div>
          {detail.history?.length > 0 && (
            <div className="mt-4 bg-orange-50/70 rounded-xl p-4 text-sm space-y-1.5">
              <p className="font-bold text-orange-800">🕘 Lịch sử đổi lịch</p>
              {detail.history.map((h, i) => (
                <p key={i} className="text-slate-600">
                  {fmtDate(h.at)}: {fmtDate(h.fromDate)} {h.fromTime} ({h.fromDoctorName}) → <b>{fmtDate(h.toDate)} {h.toTime}</b> ({h.toDoctorName})
                </p>
              ))}
            </div>
          )}
          {detail.status !== "da_huy" && detail.status !== "hoan_thanh" && !rescheduling && (
            <button className="btn-primary w-full mt-5" disabled={busy} onClick={openReschedule}>
              🔄 Đổi ngày / giờ / bác sĩ
            </button>
          )}
          {rescheduling && (
            <div className="mt-5 border-2 border-teal-100 rounded-2xl p-4 space-y-3">
              <p className="font-extrabold text-teal-900">Đổi lịch hẹn <span className="text-slate-400 font-semibold text-sm">(mã {detail.code} giữ nguyên)</span></p>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Ngày mới</label>
                  <input type="date" className="input" min={todayStr()} value={newDate} onChange={(e) => setNewDate(e.target.value)} /></div>
                <div><label className="label">Bác sĩ</label>
                  <select className="input" value={newDoctorId} onChange={(e) => setNewDoctorId(e.target.value)}>
                    {doctors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select></div>
              </div>
              <div>
                <label className="label">Giờ trống {newDate && `· ${weekdayLabel(newDate)}, ${fmtDate(newDate)}`}</label>
                <div className="grid grid-cols-4 gap-2">
                  {slots.map((sl) => (
                    <button key={sl.time} type="button" disabled={!sl.available}
                      onClick={() => setNewTime(sl.time)}
                      className={`py-2 rounded-xl text-sm font-bold transition ${newTime === sl.time ? "bg-teal-500 text-white" : sl.available ? "bg-teal-50 text-teal-800 hover:bg-teal-100" : "bg-stone-100 text-stone-300 line-through"}`}>
                      {sl.time}
                    </button>
                  ))}
                  {slots.length === 0 && <p className="col-span-4 text-sm text-slate-400">Đang tải khung giờ…</p>}
                </div>
              </div>
              <div className="flex gap-2">
                <button className="btn-primary flex-1" disabled={busy || !newTime} onClick={submitReschedule}>
                  {busy ? "Đang đổi…" : "Xác nhận đổi lịch"}
                </button>
                <button className="btn-ghost" disabled={busy} onClick={() => setRescheduling(false)}>Thôi</button>
              </div>
            </div>
          )}
          {detail.status !== "da_huy" && detail.status !== "hoan_thanh" && (
            <button className="mt-3 w-full py-2.5 rounded-full border-2 border-red-200 text-red-500 font-bold hover:bg-red-50 transition"
              disabled={busy} onClick={() => { if (confirm("Hủy lịch hẹn này?")) call("PATCH"); }}>
              Hủy lịch hẹn
            </button>
          )}
          <Link href="/dat-lich" className="btn-ghost w-full mt-3">Đặt lịch mới</Link>
        </div>
      )}
    </div>
  );
}
