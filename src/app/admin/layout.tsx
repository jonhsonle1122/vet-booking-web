import type { Metadata } from "next";
import AdminShell from "./admin-shell";

export const metadata: Metadata = {
  title: "Quản trị phòng khám",
  description: "Khu quản trị PawCare: lịch hẹn, bệnh án, tiêm phòng, thanh toán và cài đặt.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
