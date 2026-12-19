"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminProvider } from "@/components/admin-data";

const NAV = [
  { href: "/admin", label: "📊 Tổng quan" },
  { href: "/admin/lich-hen", label: "📅 Lịch hẹn" },
  { href: "/admin/dich-vu", label: "🩺 Dịch vụ" },
  { href: "/admin/bac-si", label: "👩‍⚕️ Bác sĩ" },
  { href: "/admin/khach-hang", label: "👥 Khách & thú cưng" },
  { href: "/admin/benh-an", label: "📋 Bệnh án" },
  { href: "/admin/tiem-phong", label: "💉 Tiêm phòng" },
  { href: "/admin/thanh-toan", label: "🧾 Thanh toán" },
  { href: "/admin/cai-dat", label: "⚙️ Cài đặt" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    fetch("/api/admin/me").then((r) => r.json()).then((j) => {
      setRole(j.role); setChecked(true);
      if (!j.role && path !== "/admin/dang-nhap") router.replace("/admin/dang-nhap");
    });
  }, [path, router]);

  if (path === "/admin/dang-nhap") return <>{children}</>;
  if (!checked || !role) return <p className="text-center py-20 text-slate-400">Đang kiểm tra đăng nhập…</p>;

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/dang-nhap");
  }

  return (
    <AdminProvider>
      <div className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-[220px_1fr] gap-6">
        <aside className="lg:sticky lg:top-6 self-start">
          <div className="card p-4">
            <Link href="/" className="flex items-center gap-2 mb-1">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">🐾</span>
              <span className="font-extrabold text-teal-900">PawCare Admin</span>
            </Link>
            <p className="text-xs text-slate-400 mb-4">{role === "demo" ? "Phiên demo chỉ xem" : "Quản trị phòng khám"}</p>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href}
                  className={`px-3 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition ${path === n.href ? "bg-teal-500 text-white shadow-md shadow-teal-200" : "text-slate-600 hover:bg-teal-50"}`}>
                  {n.label}
                </Link>
              ))}
              <button onClick={logout} className="px-3 py-2.5 rounded-xl font-semibold text-sm text-left text-red-500 hover:bg-red-50 whitespace-nowrap">🚪 Đăng xuất</button>
            </nav>
          </div>
        </aside>
        <div className="min-w-0">
          {role === "demo" && (
            <div className="mb-5 rounded-2xl bg-amber-100 border border-amber-300 text-amber-800 px-5 py-3.5 font-semibold text-sm">
              👀 Bạn đang xem bằng tài khoản <b>demo chỉ xem</b> — mọi thao tác thay đổi dữ liệu bị server chặn (403), số điện thoại khách được che một phần.
            </div>
          )}
          {children}
        </div>
      </div>
    </AdminProvider>
  );
}
