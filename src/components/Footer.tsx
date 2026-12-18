"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return (
    <footer className="mt-16 bg-teal-800 text-teal-50">
      <div className="max-w-6xl mx-auto px-4 py-12 grid gap-8 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center text-xl">🐾</span>
            <span className="font-extrabold text-lg text-white">PawCare</span>
          </div>
          <p className="text-sm text-teal-100/90">Phòng khám thú y tận tâm — khám, tiêm phòng, phẫu thuật, spa và cấp cứu 24/7 cho chó mèo và thú cưng nhỏ.</p>
        </div>
        <div>
          <h4 className="font-bold text-white mb-3">Dịch vụ</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/#dich-vu" className="hover:text-orange-300">Khám tổng quát</Link></li>
            <li><Link href="/#dich-vu" className="hover:text-orange-300">Tiêm phòng</Link></li>
            <li><Link href="/#dich-vu" className="hover:text-orange-300">Phẫu thuật</Link></li>
            <li><Link href="/#dich-vu" className="hover:text-orange-300">Spa &amp; Grooming</Link></li>
            <li><Link href="/#dich-vu" className="hover:text-orange-300">Cấp cứu 24/7</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-3">Tiện ích</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/dat-lich" className="hover:text-orange-300">Đặt lịch khám</Link></li>
            <li><Link href="/tra-cuu" className="hover:text-orange-300">Tra cứu lịch hẹn</Link></li>
            <li><Link href="/thu-cung" className="hover:text-orange-300">Hồ sơ thú cưng</Link></li>
            <li><Link href="/admin" className="hover:text-orange-300">Quản trị phòng khám</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-3">Liên hệ</h4>
          <ul className="space-y-2 text-sm text-teal-100/90">
            <li>📍 123 Đường Hoa Sen, Quận Ninh Kiều, Cần Thơ</li>
            <li>📞 Hotline: 0900 123 456 (cấp cứu 24/7)</li>
            <li>✉️ hello@pawcare.example</li>
            <li>🕗 8:00–11:30 &amp; 13:30–17:30, mọi ngày</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-teal-200/70">
        © {new Date().getFullYear()} PawCare — Phòng Khám Thú Y. Dữ liệu trên trang demo là hư cấu.
      </div>
    </footer>
  );
}
