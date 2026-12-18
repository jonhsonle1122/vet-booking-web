"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/#dich-vu", label: "Dịch vụ" },
  { href: "/#bac-si", label: "Bác sĩ" },
  { href: "/dat-lich", label: "Đặt lịch" },
  { href: "/tra-cuu", label: "Tra cứu" },
  { href: "/thu-cung", label: "Hồ sơ thú cưng" },
  { href: "/admin", label: "Admin" },
];

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (path.startsWith("/admin")) return null;
  return (
    <header className="sticky top-0 z-40 bg-[#fff9f2]/90 backdrop-blur border-b border-orange-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-xl shadow-md shadow-teal-200">🐾</span>
          <span className="leading-tight">
            <span className="block font-extrabold text-teal-800 text-lg">PawCare</span>
            <span className="block text-[11px] text-orange-500 font-semibold -mt-0.5">Phòng Khám Thú Y</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`px-3 py-2 rounded-full text-sm font-semibold transition ${path === n.href ? "bg-teal-100 text-teal-800" : "text-slate-600 hover:bg-orange-50 hover:text-teal-700"}`}>
              {n.label}
            </Link>
          ))}
          <a href="tel:0900123456" className="ml-2 chip bg-orange-100 text-orange-700 py-2 px-3">📞 0900 123 456</a>
        </nav>
        <button className="md:hidden text-2xl text-teal-700 px-2" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
      </div>
      {open && (
        <nav className="md:hidden px-4 pb-4 flex flex-col gap-1">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-xl font-semibold text-slate-700 hover:bg-teal-50">{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
