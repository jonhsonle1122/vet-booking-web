import type { Metadata } from "next";
import { Toaster } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://vet-booking-web.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "PawCare — Phòng Khám Thú Y | Đặt lịch khám cho chó mèo",
    template: "%s | PawCare — Phòng Khám Thú Y",
  },
  description: "Đặt lịch khám, tiêm phòng, phẫu thuật, spa và cấp cứu 24/7 cho thú cưng tại PawCare. Tra cứu lịch hẹn, hồ sơ thú cưng và tư vấn triệu chứng.",
  keywords: ["phòng khám thú y", "đặt lịch khám thú cưng", "tiêm phòng chó mèo", "spa thú cưng", "cấp cứu thú y 24/7"],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "PawCare — Phòng Khám Thú Y",
    title: "PawCare — Phòng Khám Thú Y | Đặt lịch khám cho chó mèo",
    description: "Bé khỏe, sen yên tâm — đặt lịch khám trong 1 phút. Khám tổng quát, tiêm phòng, phẫu thuật, spa và cấp cứu 24/7.",
  },
  twitter: {
    card: "summary",
    title: "PawCare — Phòng Khám Thú Y",
    description: "Đặt lịch khám thú cưng trong 1 phút: khám, tiêm phòng, phẫu thuật, spa, cấp cứu 24/7.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <Header />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
        <Chatbot />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
