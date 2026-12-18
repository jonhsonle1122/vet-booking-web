"use client";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import type { Doctor, Service, Species } from "@/lib/types";
import { fmtDate, fmtVnd, todayStr, weekdayLabel } from "@/lib/utils";

interface Slot { time: string; available: boolean; }
interface Done { code: string; date: string; time: string; serviceName: string; price: number; doctorName: string; petName: string; }
const STEPS = ["Dịch vụ", "Bác sĩ", "Ngày & giờ", "Thông tin"];

function Wizard() {
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [serviceId, setServiceId] = useState(params.get("service") ?? "");
  const [doctorId, setDoctorId] = useState(params.get("doctor") ?? "");
  const [date, setDate] = useState(params.get("date") ?? todayStr(1));
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({ ownerName: "", phone: "", petName: "", species: "cho" as Species, breed: "", ageYears: "", weightKg: "", symptoms: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  useEffect(() => {
    fetch("/api/public").then((r) => r.json()).then((j) => {
      setServices(j.services); setDoctors(j.doctors);
      if (!serviceId && j.services[0]) setServiceId(j.services[0].id);
    }).catch(() => toast.error("Không tải được danh sách dịch vụ."));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step !== 2) return;
    setLoadingSlots(true); setTime("");
    fetch(`/api/slots?date=${date}&doctorId=${doctorId}`)
      .then((r) => r.json()).then((j) => setSlots(j.slots ?? []))
      .catch(() => toast.error("Không tải được khung giờ."))
      .finally(() => setLoadingSlots(false));
  }, [step, date, doctorId]);

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => todayStr(i)), []);
  const service = services.find((s) => s.id === serviceId);
  const doctor = doctors.find((d) => d.id === doctorId);
  const set = (k: string, v: string) => setForm({ ...form, [k]: v });

  async function submit() {
    if (!form.ownerName.trim() || !form.phone.trim() || !form.petName.trim()) {
      toast.error("Điền đủ tên chủ, số điện thoại và tên thú cưng nhé."); return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId, doctorId: doctorId || undefined, date, time,
          ownerName: form.ownerName, phone: form.phone, symptoms: form.symptoms,
          pet: { name: form.petName, species: form.species, breed: form.breed, ageYears: Number(form.ageYears) || 0, weightKg: Number(form.weightKg) || 0 },
        }),
      });
      const j = await res.json();
      if (!res.ok) { toast.error(j.error ?? "Đặt lịch thất bại."); if (res.status === 409) setStep(2); return; }
      // Lưu bản sao phía khách (seed mode: tra cứu lại được trên cùng máy).
      try {
        const saved = JSON.parse(localStorage.getItem("pawcare-bookings") ?? "[]");
        saved.push({ ...j, phone: form.phone, savedAt: new Date().toISOString() });
        localStorage.setItem("pawcare-bookings", JSON.stringify(saved));
        localStorage.setItem("pawcare-phone", form.phone);
      } catch { /* bỏ qua */ }
      setDone(j);
      toast.success("Đặt lịch thành công!");
    } catch { toast.error("Mất kết nối, thử lại nhé."); }
    finally { setBusy(false); }
  }

  if (done) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="card p-8 text-center">
          <div className="text-6xl mb-3">🎉</div>
          <h1 className="text-2xl font-extrabold text-teal-900">Đặt lịch thành công!</h1>
          <p className="text-slate-500 mt-2">Phòng khám sẽ duyệt và liên hệ xác nhận. Lưu mã này để tra cứu:</p>
          <div className="my-5 inline-block bg-teal-50 border-2 border-dashed border-teal-300 rounded-2xl px-8 py-3 text-3xl font-extrabold tracking-widest text-teal-800">{done.code}</div>
          <div className="text-left bg-orange-50/60 rounded-2xl p-5 space-y-1.5 text-[15px]">
            <p>🐾 Bé: <b>{done.petName}</b> · {done.serviceName} ({fmtVnd(done.price)})</p>
            <p>👩‍⚕️ Bác sĩ: <b>{done.doctorName}</b></p>
            <p>📅 {weekdayLabel(done.date)}, {fmtDate(done.date)} lúc <b>{done.time}</b></p>
            <p>📍 123 Đường Hoa Sen, Ninh Kiều, Cần Thơ</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Link href="/tra-cuu" className="btn-primary">Tra cứu lịch</Link>
            <Link href="/" className="btn-ghost">Về trang chủ</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-teal-900 text-center">Đặt lịch khám 🐾</h1>
      <div className="flex items-center justify-center gap-1 sm:gap-2 mt-7 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-1 sm:gap-2">
            <button onClick={() => i < step && setStep(i)}
              className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-bold transition ${i === step ? "bg-teal-500 text-white shadow-md shadow-teal-200" : i < step ? "bg-teal-100 text-teal-800" : "bg-white text-slate-400 border border-orange-100"}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${i === step ? "bg-white/25" : "bg-orange-100 text-orange-600"}`}>{i < step ? "✓" : i + 1}</span>
              <span className="hidden sm:inline">{label}</span>
            </button>
            {i < STEPS.length - 1 && <span className="w-3 sm:w-6 h-0.5 bg-orange-200 rounded" />}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          {services.map((s) => (
            <button key={s.id} onClick={() => setServiceId(s.id)}
              className={`card p-5 text-left transition ${serviceId === s.id ? "!border-teal-400 ring-4 ring-teal-100" : "hover:border-teal-200"}`}>
              <div className="flex items-start justify-between">
                <span className="text-3xl">{s.icon}</span>
                <span className="font-extrabold text-orange-600">{s.id === "sv-phau-thuat" ? "từ " : ""}{fmtVnd(s.price)}</span>
              </div>
              <div className="font-bold text-slate-800 mt-2">{s.name}</div>
              <p className="text-sm text-slate-500 mt-1 leading-relaxed">{s.description}</p>
              <span className="chip bg-teal-50 text-teal-700 mt-3">⏱ {s.durationMin} phút</span>
            </button>
          ))}
        </div>
      )}

      {step === 1 && (
        <div className="grid sm:grid-cols-2 gap-4">
          <button onClick={() => setDoctorId("")}
            className={`card p-5 text-left transition ${doctorId === "" ? "!border-teal-400 ring-4 ring-teal-100" : "hover:border-teal-200"}`}>
            <span className="text-3xl">🤝</span>
            <div className="font-bold text-slate-800 mt-2">Bác sĩ bất kỳ</div>
            <p className="text-sm text-slate-500 mt-1">Phòng khám xếp bác sĩ trống lịch sớm nhất cho bé.</p>
          </button>
          {doctors.map((d) => (
            <button key={d.id} onClick={() => setDoctorId(d.id)}
              className={`card p-5 text-left transition ${doctorId === d.id ? "!border-teal-400 ring-4 ring-teal-100" : "hover:border-teal-200"}`}>
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-full flex items-center justify-center text-white font-extrabold text-lg" style={{ background: d.color }}>
                  {d.name.replace("BS. ", "").split(" ").slice(-1)[0][0]}
                </span>
                <span>
                  <span className="block font-bold text-slate-800">{d.name}</span>
                  <span className="block text-xs text-teal-700 font-semibold">{d.specialty} · {d.experienceYears} năm</span>
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-2.5">{d.bio}</p>
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="card p-5 sm:p-6">
          <label className="label">Chọn ngày (14 ngày tới)</label>
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            {days.map((d) => (
              <button key={d} onClick={() => setDate(d)}
                className={`shrink-0 w-[68px] py-2.5 rounded-2xl border-2 text-center transition ${date === d ? "bg-teal-500 border-teal-500 text-white shadow-md shadow-teal-200" : "bg-white border-orange-100 hover:border-teal-300"}`}>
                <span className={`block text-[11px] font-semibold ${date === d ? "text-teal-50" : "text-slate-400"}`}>{d === todayStr() ? "Hôm nay" : weekdayLabel(d).replace("Thứ ", "T")}</span>
                <span className="block font-extrabold">{d.slice(8)}/{d.slice(5, 7)}</span>
              </button>
            ))}
          </div>
          <label className="label mt-5">Khung giờ trống {doctor ? `của ${doctor.name}` : ""} — {weekdayLabel(date)}, {fmtDate(date)}</label>
          {loadingSlots ? <p className="text-slate-400 py-6 text-center">Đang tải khung giờ…</p> : (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {slots.map((s) => (
                <button key={s.time} disabled={!s.available} onClick={() => setTime(s.time)}
                  className={`py-2.5 rounded-xl font-bold text-sm transition ${time === s.time ? "bg-orange-500 text-white shadow-md shadow-orange-200" : s.available ? "bg-teal-50 text-teal-800 hover:bg-teal-100" : "bg-stone-100 text-stone-300 line-through cursor-not-allowed"}`}>
                  {s.time}
                </button>
              ))}
            </div>
          )}
          <p className="text-xs text-slate-400 mt-3">Giờ làm việc 8:00–11:30 &amp; 13:30–17:30. Khung giờ gạch ngang là đã có lịch hoặc đã qua.</p>
        </div>
      )}

      {step === 3 && (
        <div className="card p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="font-bold text-teal-800 mb-3">👤 Thông tin chủ nuôi</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="label">Họ tên *</label><input className="input" placeholder="VD: Nguyễn Văn A" value={form.ownerName} onChange={(e) => set("ownerName", e.target.value)} /></div>
              <div><label className="label">Số điện thoại *</label><input className="input" placeholder="09xxxxxxxx" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
            </div>
          </div>
          <div>
            <h3 className="font-bold text-teal-800 mb-3">🐾 Thông tin thú cưng</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><label className="label">Tên bé *</label><input className="input" placeholder="VD: Milo" value={form.petName} onChange={(e) => set("petName", e.target.value)} /></div>
              <div><label className="label">Loài</label>
                <select className="input" value={form.species} onChange={(e) => set("species", e.target.value)}>
                  <option value="cho">🐶 Chó</option><option value="meo">🐱 Mèo</option><option value="khac">🐰 Khác</option>
                </select></div>
              <div><label className="label">Giống</label><input className="input" placeholder="VD: Poodle" value={form.breed} onChange={(e) => set("breed", e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Tuổi (năm)</label><input className="input" type="number" min="0" step="0.5" value={form.ageYears} onChange={(e) => set("ageYears", e.target.value)} /></div>
                <div><label className="label">Cân nặng (kg)</label><input className="input" type="number" min="0" step="0.1" value={form.weightKg} onChange={(e) => set("weightKg", e.target.value)} /></div>
              </div>
            </div>
            <div className="mt-3"><label className="label">Triệu chứng / lý do khám</label>
              <textarea className="input" rows={3} placeholder="VD: Bé bỏ ăn 2 ngày, nôn 1 lần sáng nay…" value={form.symptoms} onChange={(e) => set("symptoms", e.target.value)} /></div>
          </div>
          <div className="bg-teal-50 rounded-2xl p-4 text-[15px] space-y-1">
            <p>📋 <b>{service?.name}</b> — {service ? fmtVnd(service.price) : ""} · {doctor ? doctor.name : "Bác sĩ bất kỳ"}</p>
            <p>📅 {weekdayLabel(date)}, {fmtDate(date)} lúc <b>{time}</b></p>
          </div>
        </div>
      )}

      <div className="flex justify-between mt-7">
        <button className="btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>← Quay lại</button>
        {step < 3 ? (
          <button className="btn-primary" disabled={(step === 0 && !serviceId) || (step === 2 && !time)} onClick={() => setStep(step + 1)}>
            Tiếp tục →
          </button>
        ) : (
          <button className="btn-peach" disabled={busy} onClick={submit}>{busy ? "Đang đặt…" : "✓ Xác nhận đặt lịch"}</button>
        )}
      </div>
    </div>
  );
}

export default function BookingPage() {
  return <Suspense fallback={<p className="text-center py-16 text-slate-400">Đang tải…</p>}><Wizard /></Suspense>;
}
