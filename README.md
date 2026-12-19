# PawCare — Phòng Khám Thú Y (web đặt lịch)

Web đặt lịch khám thú y hoàn chỉnh: khách đặt lịch theo khung giờ trống thật, tra cứu/hủy bằng mã,
xem hồ sơ thú cưng + lịch tiêm, chatbot sàng lọc triệu chứng; admin quản lý lịch hẹn, dịch vụ,
bác sĩ, khách/thú cưng, bệnh án (AI viết nháp), cài đặt giờ làm việc + khóa AI.
Có chế độ **admin demo chỉ xem** để cho khách test mà không phá dữ liệu.

**Stack:** Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Supabase (tùy chọn) + Sonner toast.
Chưa cấu hình Supabase vẫn chạy đủ tính năng bằng dữ liệu seed trong code.

## Chạy nhanh

```bash
npm install
ADMIN_PASSWORD=mat-khau-cua-ban ADMIN_DEMO_PASSWORD=demo npm run dev
# mở http://localhost:3000  ·  admin tại /admin
```

Hướng dẫn cài đặt, biến môi trường, Supabase và deploy Vercel: xem **HUONG-DAN-CAI-DAT.md**.

## Tính năng

### Trang khách
- `/` Trang chủ: hero + đặt lịch nhanh, 6 dịch vụ kèm giá, 4 bác sĩ, đánh giá, FAQ.
- `/dat-lich` Wizard 4 bước: dịch vụ → bác sĩ (hoặc bất kỳ) → ngày (14 ngày tới) + giờ trống thật
  (slot theo giờ làm việc, chặn slot đã có lịch và slot quá khứ) → thông tin chủ + thú cưng.
  Sinh mã `PAW-XXXXXX`, lưu thật qua API (Supabase nếu cấu hình; seed mode lưu server + bản sao localStorage).
- `/tra-cuu` Nhập mã + SĐT để xem lịch, **đổi ngày/giờ/bác sĩ** (kiểm slot trống như đặt mới,
  giữ nguyên mã, ghi lịch sử đổi) hoặc hủy lịch.
- `/thu-cung` Hồ sơ thú cưng có **xác thực mã 6 số gửi về email** (Resend khi cấu hình
  `RESEND_API_KEY`; chưa cấu hình thì chế độ demo hiện mã ngay trên màn hình kèm ghi chú).
  Mã hết hạn 10 phút, sai tối đa 5 lần, phiên xem 30 phút — chỉ biết SĐT không xem được bệnh án.
  Sau xác thực: thú cưng, lịch sử khám + bệnh án, lịch tiêm + gợi ý nhắc tiêm rule-based (ghi rõ không dùng AI).
- Chatbot nổi mọi trang khách: sàng lọc triệu chứng 3 mức (theo dõi tại nhà / đặt lịch sớm / cấp cứu ngay),
  rào chắn không chẩn đoán thay bác sĩ. Có khóa AI (Gemini/OpenRouter) thì gọi AI thật; không có thì
  trả lời rule-based theo từ khóa với cùng phân mức. Rate limit 20 tin/10 phút/IP.

### Admin `/admin`
- Đăng nhập bằng `ADMIN_PASSWORD`; `ADMIN_DEMO_PASSWORD` = demo chỉ xem (banner vàng, server chặn
  mọi ghi bằng 403, SĐT khách che một phần). Cookie token băm SHA-256 kèm vai trò.
- Dashboard: lịch hôm nay/tuần, **doanh thu đã thu thật** (tách rõ ước tính + số lịch chưa thu), thú cưng/khách, biểu đồ 7 ngày.
- Bác sĩ: thêm/sửa/xóa, ảnh đại diện tải lên (Supabase Storage bucket `doctor-avatars`, tối đa 2MB; seed mode data URL tối đa 512KB) hoặc dán URL; chưa có ảnh thì hiện avatar minh họa SVG theo giới tính.
- Lịch hẹn: lọc ngày/bác sĩ/trạng thái, duyệt/hủy/hoàn thành.
- Dịch vụ, Bác sĩ, Khách & thú cưng: CRUD cơ bản.
- Bệnh án: chọn lịch hẹn/thú cưng, ghi chẩn đoán + đơn + hướng dẫn; nút AI tóm tắt + viết hướng dẫn
  sau khám (nháp sửa được, không tự lưu; không khóa AI thì mẫu rule-based có ghi rõ).
- Tiêm phòng: danh sách mũi tiêm theo thú cưng, thêm/sửa/xóa, ngày tiêm + ngày nhắc lại,
  lọc sắp đến hạn (30 ngày)/quá hạn/đã tiêm — nuôi mục lịch tiêm phía khách.
- Thanh toán: ghi nhận thu tiền cho lịch hoàn thành (tiền mặt/chuyển khoản/VietQR hiện mã QR
  đúng số tiền + nội dung mã lịch), hóa đơn in được, tách đã thu thật vs ước tính vs chưa thu.
- Cài đặt: giờ làm việc/nghỉ trưa/slot; tài khoản VietQR nhận tiền (ngân hàng + STK + tên chủ); dán khóa Gemini/OpenRouter (test thật trước khi lưu,
  chỉ hiện ••••4 ký tự cuối), chọn model OpenRouter từ danh sách thật tải từ openrouter.ai (gắn nhãn Miễn phí/Trả phí; để "Tự động" thì dùng model :free đang sống — tài khoản chưa nạp tín dụng chỉ gọi được model miễn phí).

## Dữ liệu
- `supabase/schema.sql`: bảng services, doctors, customers, pets, appointments, medical_records,
  vaccinations, payments, settings + RLS (anon đọc services/doctors, insert appointments; admin qua service role
  phía server; unique index chặn trùng slot theo bác sĩ).
- `supabase/seed.sql`: dữ liệu mẫu hư cấu (6 dịch vụ, 4 bác sĩ, 8 khách/thú, 12 lịch hẹn quanh hôm nay).
- Không cấu hình Supabase: seed trong `src/lib/seed.ts`, giữ trong bộ nhớ server; mã đặt lịch của khách
  cũng lưu localStorage trên máy khách. Một lớp trừu tượng duy nhất: `src/lib/data.ts`.

## Giới hạn nói thẳng
- Seed mode: dữ liệu phát sinh (lịch mới, khóa AI dán trong admin) mất khi server khởi động lại.
  Muốn bền vững: cấu hình Supabase hoặc đặt khóa AI qua biến môi trường.
- Bảo vệ admin bằng mật khẩu dùng chung (đủ cho phòng khám nhỏ/demo); vận hành nhiều nhân viên nên
  nâng cấp Supabase Auth + phân quyền.
- Chatbot là sàng lọc ban đầu, không thay chẩn đoán của bác sĩ; gợi ý nhắc tiêm ở trang hồ sơ là rule-based.
- Chưa có: thanh toán online, gửi SMS/email nhắc lịch, nhiều chi nhánh, phân ca bác sĩ theo ngày nghỉ riêng.

## Ghi chú vận hành
- Mã xác thực email + phiên xem hồ sơ lưu trong bộ nhớ server (một instance). Chạy nhiều
  instance/serverless thật nên chuyển sang bảng database hoặc Redis.
- VietQR dùng ảnh `img.vietqr.io` theo BIN ngân hàng + STK cấu hình trong Admin > Cài đặt;
  seed demo để sẵn tài khoản mẫu ghi rõ (DEMO) — đổi sang tài khoản thật trước khi dùng.
- SEO: mỗi trang khách có title/meta/Open Graph riêng; khu /admin đặt noindex.
