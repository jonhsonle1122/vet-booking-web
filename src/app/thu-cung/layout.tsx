import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hồ sơ thú cưng & lịch tiêm phòng",
  description: "Xem hồ sơ thú cưng, lịch sử khám, bệnh án và lịch tiêm phòng sau khi xác thực mã gửi về email — bảo vệ riêng tư bệnh án tại PawCare.",
  openGraph: {
    title: "Hồ sơ thú cưng & lịch tiêm phòng | PawCare — Phòng Khám Thú Y",
    description: "Xem hồ sơ thú cưng, lịch sử khám, bệnh án và lịch tiêm phòng sau khi xác thực mã gửi về email — bảo vệ riêng tư bệnh án tại PawCare.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
