import type { Metadata } from "next";
import { Toaster } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import "./globals.css";

export const metadata: Metadata = {
  title: "PawCare — Phòng Khám Thú Y | Đặt lịch khám cho chó mèo",
  description: "Đặt lịch khám, tiêm phòng, phẫu thuật, spa và cấp cứu 24/7 cho thú cưng tại PawCare. Tra cứu lịch hẹn, hồ sơ thú cưng và tư vấn triệu chứng.",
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
