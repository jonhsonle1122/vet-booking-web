"use client";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { STATUS_LABEL, type ApptStatus } from "@/lib/types";
import { fmtDate, fmtVnd, weekdayLabel } from "@/lib/utils";

interface Detail {
  code: string; date: string; time: string; status: ApptStatus; symptoms: string;
  serviceName: string; price: number; doctorName: string; petName: string; ownerName: string;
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
          {detail.status !== "da_huy" && detail.status !== "hoan_thanh" && (
            <button className="mt-5 w-full py-2.5 rounded-full border-2 border-red-200 text-red-500 font-bold hover:bg-red-50 transition"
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
