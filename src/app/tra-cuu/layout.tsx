import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tra cứu & đổi lịch hẹn",
  description: "Nhập mã đặt lịch PAW-XXXXXX và số điện thoại để xem chi tiết, đổi ngày/giờ/bác sĩ hoặc hủy lịch hẹn tại PawCare.",
  openGraph: {
    title: "Tra cứu & đổi lịch hẹn | PawCare — Phòng Khám Thú Y",
    description: "Nhập mã đặt lịch PAW-XXXXXX và số điện thoại để xem chi tiết, đổi ngày/giờ/bác sĩ hoặc hủy lịch hẹn tại PawCare.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
