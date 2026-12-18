"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SPECIES_LABEL, STATUS_LABEL, type Appointment, type MedicalRecord, type Pet, type Vaccination } from "@/lib/types";
import { fmtDate, todayStr } from "@/lib/utils";

interface Data {
  customer: { name: string; phone: string }; pets: Pet[];
  appointments: (Appointment & { serviceName: string; doctorName: string; petName: string })[];
  medicalRecords: MedicalRecord[]; vaccinations: Vaccination[];
}

/** Gợi ý nhắc tiêm rule-based theo loài/tuổi (ghi rõ khi không dùng AI). */
function vaccineAdvice(pet: Pet, vacs: Vaccination[]): string {
  const upcoming = vacs.filter((v) => v.petId === pet.id && !v.done && v.nextDate >= todayStr());
  const overdue = vacs.filter((v) => v.petId === pet.id && !v.done && v.nextDate < todayStr());
  if (overdue.length) return `⚠️ ${pet.name} đã quá hạn ${overdue.map((v) => v.vaccine).join(", ")} — đặt lịch tiêm sớm để giữ miễn dịch.`;
  if (upcoming.length) {
    const v = upcoming.sort((a, b) => a.nextDate.localeCompare(b.nextDate))[0];
    return `💉 ${pet.name} sắp đến hạn tiêm ${v.vaccine} vào ${fmtDate(v.nextDate)} — đặt lịch trước vài ngày là đẹp.`;
  }
  if (pet.species === "cho") return pet.ageYears < 1
    ? `💉 ${pet.name} còn nhỏ: hoàn thành đủ mũi 5/7 bệnh theo lịch 6-8-12-16 tuần và dại từ 3 tháng tuổi.`
    : `💉 ${pet.name} nên nhắc 7 bệnh + dại mỗi 12 tháng. Chưa có lịch tiêm trong hồ sơ — hỏi bác sĩ ở lần khám tới.`;
  if (pet.species === "meo") return pet.ageYears < 1
    ? `💉 ${pet.name} còn nhỏ: tiêm 4 bệnh theo lịch 8-12-16 tuần, dại từ 3 tháng tuổi.`
    : `💉 ${pet.name} nên nhắc 4 bệnh + dại mỗi 12 tháng, nhất là mèo hay ra ngoài.`;
  return `🐰 ${pet.name} thuộc loài đặc biệt — bác sĩ sẽ tư vấn lịch phòng bệnh riêng khi khám.`;
}

export default function PetsPage() {
  const [phone, setPhone] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);

  async function load(p: string) {
    if (!p.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/pets?phone=${encodeURIComponent(p)}`);
      const j = await res.json();
      if (!res.ok) { toast.error(j.error ?? "Không tìm thấy hồ sơ."); setData(null); return; }
      setData(j);
      try { localStorage.setItem("pawcare-phone", p); } catch { /* bỏ qua */ }
    } catch { toast.error("Mất kết nối, thử lại nhé."); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    try { const p = localStorage.getItem("pawcare-phone"); if (p) { setPhone(p); load(p); } } catch { /* bỏ qua */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-extrabold text-teal-900 text-center">Hồ sơ thú cưng 🐾</h1>
      <p className="text-center text-slate-500 mt-2">Nhập số điện thoại của chủ để xem thú cưng, lịch sử khám, bệnh án và lịch tiêm.</p>
      <form className="card p-4 mt-7 flex flex-col sm:flex-row gap-3" onSubmit={(e) => { e.preventDefault(); load(phone); }}>
        <input className="input flex-1" placeholder="Số điện thoại của bạn (VD demo: 0901234567)" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button className="btn-primary" disabled={busy}>{busy ? "Đang tải…" : "Xem hồ sơ"}</button>
      </form>

      {data && (
        <div className="mt-8 space-y-8">
          <p className="text-lg">Xin chào <b className="text-teal-800">{data.customer.name}</b> 👋</p>
          <section>
            <h2 className="font-extrabold text-xl text-teal-900 mb-3">Thú cưng của bạn</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {data.pets.map((p) => (
                <div key={p.id} className="card p-5">
                  <div className="flex items-center gap-3">
                    <span className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-3xl">
                      {p.species === "cho" ? "🐶" : p.species === "meo" ? "🐱" : "🐰"}
                    </span>
                    <div>
                      <div className="font-extrabold text-lg text-slate-800">{p.name}</div>
                      <div className="text-sm text-slate-500">{SPECIES_LABEL[p.species]} · {p.breed || "—"} · {p.ageYears} tuổi · {p.weightKg} kg</div>
                    </div>
                  </div>
                  <p className="text-sm bg-teal-50 text-teal-800 rounded-xl px-3.5 py-2.5 mt-4 leading-relaxed">{vaccineAdvice(p, data.vaccinations)}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">Gợi ý nhắc tiêm ở trên là rule-based theo loài/tuổi và lịch tiêm trong hồ sơ (không dùng AI) — bác sĩ sẽ xác nhận lại khi khám.</p>
          </section>

          <section>
            <h2 className="font-extrabold text-xl text-teal-900 mb-3">Lịch tiêm phòng</h2>
            {data.vaccinations.length === 0 ? <p className="text-slate-400">Chưa có lịch tiêm nào trong hồ sơ.</p> : (
              <div className="card divide-y divide-orange-50">
                {data.vaccinations.map((v) => (
                  <div key={v.id} className="flex items-center justify-between px-5 py-3.5 flex-wrap gap-2">
                    <span className="font-semibold">💉 {v.vaccine} — {data.pets.find((p) => p.id === v.petId)?.name}</span>
                    <span className="text-sm text-slate-500">Tiêm: {fmtDate(v.date)} · Nhắc lại: <b>{fmtDate(v.nextDate)}</b></span>
                    <span className={`chip ${v.done ? "bg-emerald-100 text-emerald-700" : v.nextDate < todayStr() ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700"}`}>
                      {v.done ? "Đã tiêm" : v.nextDate < todayStr() ? "Quá hạn" : "Sắp tới"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="font-extrabold text-xl text-teal-900 mb-3">Lịch sử khám &amp; bệnh án</h2>
            {data.appointments.length === 0 ? <p className="text-slate-400">Chưa có lịch hẹn nào.</p> : (
              <div className="space-y-3">
                {data.appointments.map((a) => {
                  const rec = data.medicalRecords.find((r) => r.appointmentId === a.id);
                  return (
                    <div key={a.id} className="card p-5">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="font-bold">{a.petName} · {a.serviceName}</span>
                        <span className="chip bg-teal-50 text-teal-700">{STATUS_LABEL[a.status]}</span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">📅 {fmtDate(a.date)} {a.time} · {a.doctorName} · Mã {a.code}</p>
                      {a.symptoms && <p className="text-sm mt-1.5">📝 {a.symptoms}</p>}
                      {rec && (
                        <div className="bg-orange-50/70 rounded-xl p-4 mt-3 text-sm space-y-1.5">
                          <p><b>Chẩn đoán:</b> {rec.diagnosis}</p>
                          {rec.prescription && <p><b>Đơn thuốc:</b> {rec.prescription}</p>}
                          {rec.careGuide && <p><b>Hướng dẫn chăm sóc:</b> {rec.careGuide}</p>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <Link href="/dat-lich" className="btn-peach mt-6">📅 Đặt lịch khám mới</Link>
          </section>
        </div>
      )}
    </div>
  );
}
