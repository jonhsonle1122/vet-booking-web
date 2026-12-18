"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const res = await fetch("/api/admin/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }),
    });
    const j = await res.json();
    setBusy(false);
    if (!res.ok) { toast.error(j.error ?? "Đăng nhập thất bại."); return; }
    toast.success(j.role === "demo" ? "Vào chế độ demo chỉ xem." : "Chào mừng quản trị viên!");
    router.replace("/admin");
  }
  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <form onSubmit={submit} className="card p-8 text-center">
        <div className="text-5xl mb-3">🐾</div>
        <h1 className="text-2xl font-extrabold text-teal-900">PawCare Admin</h1>
        <p className="text-slate-500 text-sm mt-1.5">Nhập mật khẩu quản trị. Mật khẩu demo (nếu được cấp) chỉ xem, không sửa được dữ liệu.</p>
        <input type="password" className="input mt-6 text-center" placeholder="Mật khẩu" value={password}
          onChange={(e) => setPassword(e.target.value)} autoFocus />
        <button className="btn-primary w-full mt-4" disabled={busy}>{busy ? "Đang vào…" : "Đăng nhập"}</button>
        <Link href="/" className="block mt-4 text-sm text-teal-700 font-semibold">← Về trang khách</Link>
      </form>
    </div>
  );
}
