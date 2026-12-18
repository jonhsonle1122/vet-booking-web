"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin-data";
import DoctorAvatar from "@/components/DoctorAvatar";
import type { Doctor } from "@/lib/types";

const EMPTY: Partial<Doctor> = { name: "", specialty: "", experienceYears: 3, bio: "", color: "#0d9488", active: true, avatar: "", gender: "nu" };
const COLORS = ["#0d9488", "#ea7c4f", "#059669", "#0891b2", "#d97706", "#65a30d"];

export default function AdminDoctorsPage() {
  const { data, mutate } = useAdmin();
  const [form, setForm] = useState<Partial<Doctor>>(EMPTY);
  const [uploading, setUploading] = useState(false);
  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;
  const set = (k: string, v: unknown) => setForm({ ...form, [k]: v });

  async function uploadAvatar(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/doctor-avatar", { method: "POST", body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { toast.error(j.error ?? "Tải ảnh thất bại."); return; }
      set("avatar", j.avatar);
      toast.success(j.message ?? "Đã nhận ảnh đại diện.");
    } catch {
      toast.error("Không gọi được server để tải ảnh.");
    } finally {
      setUploading(false);
    }
  }

  const preview: Pick<Doctor, "name" | "color" | "avatar" | "gender"> = {
    name: form.name || "Bác sĩ", color: form.color || "#0d9488",
    avatar: form.avatar || "", gender: form.gender || "nu",
  };

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-teal-900">Bác sĩ</h1>
      <div className="grid xl:grid-cols-[1fr_340px] gap-5 mt-5 items-start">
        <div className="grid sm:grid-cols-2 gap-4">
          {data.doctors.map((d) => (
            <div key={d.id} className={`card p-5 ${!d.active ? "opacity-50" : ""}`}>
              <div className="flex items-center gap-3">
                <DoctorAvatar doctor={d} size={56} />
                <div>
                  <div className="font-bold">{d.name}</div>
                  <div className="text-xs font-semibold text-teal-700">{d.specialty} · {d.experienceYears} năm</div>
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-3">{d.bio}</p>
              <div className="flex gap-2 mt-4">
                <button className="btn-ghost !py-1.5 !px-3.5 text-sm" onClick={() => setForm({ ...EMPTY, ...d })}>Sửa</button>
                <button className="btn-ghost !py-1.5 !px-3.5 text-sm" onClick={() => mutate("doctors", "upsert", { ...d, active: !d.active })}>{d.active ? "Tạm nghỉ" : "Đang làm"}</button>
                <button className="chip bg-red-50 text-red-500 border border-red-200 py-1.5 px-3.5" onClick={() => { if (confirm("Xóa bác sĩ " + d.name + "?")) mutate("doctors", "delete", { id: d.id }); }}>Xóa</button>
              </div>
            </div>
          ))}
        </div>
        <form className="card p-5 space-y-3 sticky top-6" onSubmit={async (e) => {
          e.preventDefault();
          if (await mutate("doctors", "upsert", { ...form, experienceYears: Number(form.experienceYears) || 0 })) setForm(EMPTY);
        }}>
          <h2 className="font-extrabold text-teal-900">{form.id ? "Sửa bác sĩ" : "Thêm bác sĩ"}</h2>
          <div className="flex items-center gap-3">
            <DoctorAvatar doctor={preview} size={64} />
            <div className="text-xs text-slate-500 leading-relaxed">
              {form.avatar
                ? "Đang dùng ảnh thật. Xóa ảnh sẽ quay về avatar minh họa."
                : "Chưa có ảnh — hiện avatar minh họa theo giới tính."}
            </div>
          </div>
          <div>
            <label className="label">Ảnh đại diện</label>
            <input
              type="file" accept="image/jpeg,image/png,image/webp,image/gif"
              className="input !py-2 text-sm" disabled={uploading}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadAvatar(f); e.target.value = ""; }}
            />
            <p className="text-xs text-slate-400 mt-1">
              {uploading ? "Đang tải ảnh…" : data.supabase
                ? "Ảnh lưu vào Supabase Storage (tối đa 2MB)."
                : "Chế độ seed: ảnh tối đa 512KB, lưu trong bộ nhớ server — cấu hình Supabase để lưu bền."}
            </p>
            <div className="flex gap-2 mt-2">
              <input
                className="input flex-1" placeholder="…hoặc dán URL ảnh https://"
                value={form.avatar?.startsWith("data:") ? "" : form.avatar ?? ""}
                onChange={(e) => set("avatar", e.target.value)}
              />
              {form.avatar && (
                <button type="button" className="btn-ghost whitespace-nowrap" onClick={() => set("avatar", "")}>Xóa ảnh</button>
              )}
            </div>
          </div>
          <div><label className="label">Họ tên *</label><input className="input" required placeholder="BS. Nguyễn Văn A" value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} /></div>
          <div><label className="label">Chuyên môn</label><input className="input" value={form.specialty ?? ""} onChange={(e) => set("specialty", e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Kinh nghiệm (năm)</label><input className="input" type="number" min="0" value={form.experienceYears ?? 0} onChange={(e) => set("experienceYears", e.target.value)} /></div>
            <div><label className="label">Giới tính (avatar minh họa)</label>
              <select className="input" value={form.gender ?? "nu"} onChange={(e) => set("gender", e.target.value)}>
                <option value="nu">Nữ</option>
                <option value="nam">Nam</option>
              </select></div>
          </div>
          <div><label className="label">Màu nền avatar</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button type="button" key={c} onClick={() => set("color", c)}
                  className={`w-9 h-9 rounded-full transition ${form.color === c ? "ring-4 ring-teal-200 scale-110" : ""}`} style={{ background: c }} />
              ))}
            </div></div>
          <div><label className="label">Giới thiệu</label><textarea className="input" rows={3} value={form.bio ?? ""} onChange={(e) => set("bio", e.target.value)} /></div>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={!!form.active} onChange={(e) => set("active", e.target.checked)} /> Đang nhận lịch</label>
          <div className="flex gap-2">
            <button className="btn-primary flex-1">{form.id ? "Lưu thay đổi" : "Thêm bác sĩ"}</button>
            {form.id && <button type="button" className="btn-ghost" onClick={() => setForm(EMPTY)}>Hủy</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
