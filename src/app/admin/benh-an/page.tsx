"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin-data";
import { SPECIES_LABEL } from "@/lib/types";
import { fmtDate, todayStr } from "@/lib/utils";

export default function AdminMedicalPage() {
  const { data, mutate } = useAdmin();
  const [appointmentId, setAppointmentId] = useState("");
  const [petId, setPetId] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [prescription, setPrescription] = useState("");
  const [careGuide, setCareGuide] = useState("");
  const [summary, setSummary] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState("");
  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;

  const pet = data.pets.find((p) => p.id === petId);
  const appts = [...data.appointments].sort((x, y) => (y.date + y.time).localeCompare(x.date + x.time));

  function pickAppt(id: string) {
    setAppointmentId(id);
    const a = data!.appointments.find((x) => x.id === id);
    if (a) { setPetId(a.petId); if (!diagnosis && a.symptoms) setDiagnosis(""); }
  }

  async function aiDraft() {
    if (!diagnosis.trim()) { toast.error("Nhập chẩn đoán trước đã nhé."); return; }
    setAiBusy(true); setAiNote("");
    try {
      const res = await fetch("/api/admin/ai-medical", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ petName: pet?.name, species: pet ? SPECIES_LABEL[pet.species] : "", diagnosis, prescription }),
      });
      const j = await res.json();
      if (!res.ok) { toast.error(j.error ?? "AI không trả lời được."); return; }
      setSummary(j.summary ?? ""); setCareGuide(j.careGuide ?? "");
      setAiNote(j.source === "ai"
        ? "✨ Nháp do AI viết — bác sĩ đọc sửa lại rồi mới bấm Lưu (hệ thống không tự lưu)."
        : "📝 " + (j.note ?? "Mẫu rule-based — sửa lại trước khi lưu."));
    } catch { toast.error("Mất kết nối."); }
    finally { setAiBusy(false); }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!petId) { toast.error("Chọn thú cưng (hoặc lịch hẹn) trước."); return; }
    const appt = data!.appointments.find((a) => a.id === appointmentId);
    const ok = await mutate("medicalRecords", "upsert", {
      appointmentId: appointmentId || undefined, petId,
      doctorId: appt?.doctorId, date: todayStr(),
      diagnosis, prescription, careGuide, summary,
    });
    if (ok) { setDiagnosis(""); setPrescription(""); setCareGuide(""); setSummary(""); setAiNote(""); }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Bệnh án</h1>
      <div className="grid xl:grid-cols-[1fr_380px] gap-5 mt-5 items-start">
        <form onSubmit={save} className="card p-6 space-y-4">
          <h2 className="font-extrabold text-teal-900">Ghi bệnh án mới</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div><label className="label">Lịch hẹn (tùy chọn)</label>
              <select className="input" value={appointmentId} onChange={(e) => pickAppt(e.target.value)}>
                <option value="">— Không gắn lịch —</option>
                {appts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code} · {data.pets.find((p) => p.id === a.petId)?.name} · {fmtDate(a.date)} {a.time}
                  </option>
                ))}
              </select></div>
            <div><label className="label">Thú cưng *</label>
              <select className="input" required value={petId} onChange={(e) => setPetId(e.target.value)}>
                <option value="">— Chọn bé —</option>
                {data.pets.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({SPECIES_LABEL[p.species]}) — {data.customers.find((c) => c.id === p.customerId)?.name}</option>
                ))}
              </select></div>
          </div>
          <div><label className="label">Chẩn đoán *</label>
            <textarea className="input" rows={2} required placeholder="VD: Viêm dạ dày nhẹ do đổi thức ăn" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} /></div>
          <div><label className="label">Đơn thuốc</label>
            <textarea className="input" rows={2} placeholder="VD: Men tiêu hóa 1 gói/ngày x 5 ngày" value={prescription} onChange={(e) => setPrescription(e.target.value)} /></div>
          <button type="button" className="btn-peach" disabled={aiBusy} onClick={aiDraft}>
            {aiBusy ? "AI đang viết…" : "✨ AI tóm tắt + viết hướng dẫn sau khám"}
          </button>
          {aiNote && <p className="text-sm bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-2.5">{aiNote}</p>}
          <div><label className="label">Tóm tắt bệnh án (nháp sửa được)</label>
            <textarea className="input" rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
          <div><label className="label">Hướng dẫn chăm sóc sau khám (nháp sửa được)</label>
            <textarea className="input" rows={4} value={careGuide} onChange={(e) => setCareGuide(e.target.value)} /></div>
          <button className="btn-primary w-full">💾 Lưu bệnh án</button>
        </form>

        <div className="space-y-4">
          <h2 className="font-extrabold text-teal-900">Bệnh án gần đây</h2>
          {[...data.medicalRecords].sort((x, y) => y.date.localeCompare(x.date)).map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex justify-between gap-2 flex-wrap">
                <b>{data.pets.find((p) => p.id === r.petId)?.name}</b>
                <span className="text-sm text-slate-400">{fmtDate(r.date)}</span>
              </div>
              <p className="text-sm mt-1.5"><b>Chẩn đoán:</b> {r.diagnosis}</p>
              {r.prescription && <p className="text-sm mt-1"><b>Đơn:</b> {r.prescription}</p>}
              {r.summary && <p className="text-sm text-slate-500 mt-1 italic">{r.summary}</p>}
              <button className="chip bg-red-50 text-red-500 border border-red-200 py-1 px-3 mt-3"
                onClick={() => { if (confirm("Xóa bệnh án này?")) mutate("medicalRecords", "delete", { id: r.id }); }}>Xóa</button>
            </div>
          ))}
          {data.medicalRecords.length === 0 && <p className="text-slate-400">Chưa có bệnh án nào.</p>}
        </div>
      </div>
    </div>
  );
}
