import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đặt lịch khám thú cưng",
  description: "Chọn dịch vụ, bác sĩ và khung giờ trống thật để đặt lịch khám, tiêm phòng, phẫu thuật hoặc spa cho chó mèo tại PawCare — nhận mã đặt lịch ngay.",
  openGraph: {
    title: "Đặt lịch khám thú cưng | PawCare — Phòng Khám Thú Y",
    description: "Chọn dịch vụ, bác sĩ và khung giờ trống thật để đặt lịch khám, tiêm phòng, phẫu thuật hoặc spa cho chó mèo tại PawCare — nhận mã đặt lịch ngay.",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
