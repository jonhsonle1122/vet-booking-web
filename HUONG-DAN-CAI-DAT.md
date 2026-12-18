# Hướng dẫn cài đặt PawCare

## 1. Chạy thử tại máy (không cần database)

```bash
npm install
ADMIN_PASSWORD=admin123 ADMIN_DEMO_PASSWORD=demo npm run dev
```

Mở http://localhost:3000. Vào `/admin` đăng nhập bằng `admin123` (toàn quyền)
hoặc `demo` (chỉ xem). Dữ liệu mẫu có sẵn: 6 dịch vụ, 4 bác sĩ, 8 khách/thú, 12 lịch hẹn.
Tra cứu thử: mã `PAW-DEMO05`, SĐT `0985678901`. Hồ sơ thử: SĐT `0901234567`.

> Không đặt `ADMIN_PASSWORD` thì mặc định là `admin123` — chỉ để chạy thử, deploy thật bắt buộc đổi.

## 2. Biến môi trường

Sao chép `.env.example` thành `.env.local` rồi điền:

| Biến | Ý nghĩa |
|---|---|
| `ADMIN_PASSWORD` | Mật khẩu admin toàn quyền (đặt mạnh khi deploy). |
| `ADMIN_DEMO_PASSWORD` | Mật khẩu demo chỉ xem (tùy chọn, để trống = tắt demo). |
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase (tùy chọn). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key Supabase (tùy chọn). |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key — chỉ phía server, tuyệt đối không lộ ra trình duyệt. |
| `GEMINI_API_KEY` | Khóa Gemini cho chatbot/bệnh án (tùy chọn, hoặc dán trong Admin > Cài đặt). |
| `OPENROUTER_API_KEY` | Khóa OpenRouter (tùy chọn, hoặc dán trong Admin > Cài đặt). |

## 3. Dùng Supabase thật (khuyến nghị khi vận hành)

1. Tạo project tại supabase.com.
2. Vào **SQL Editor**, chạy toàn bộ `supabase/schema.sql`, rồi `supabase/seed.sql` (nếu muốn dữ liệu mẫu).
3. Vào **Project Settings > API** lấy URL, anon key, service role key điền vào biến môi trường.
4. Khởi động lại web. Admin > Cài đặt sẽ báo "Đang kết nối Supabase thật".

Chính sách RLS: khách (anon) chỉ đọc được dịch vụ/bác sĩ và insert lịch hẹn;
mọi đọc/ghi còn lại đi qua API route phía server bằng service role sau khi kiểm tra
mã + SĐT (khách) hoặc cookie admin (quản trị). Unique index trong schema chặn
hai lịch trùng bác sĩ + ngày + giờ ở tầng database.

## 4. Khóa AI (chatbot + bệnh án)

Hai cách, chọn một:
- Đặt `GEMINI_API_KEY` / `OPENROUTER_API_KEY` trong biến môi trường (bền vững nhất), hoặc
- Đăng nhập admin > **Cài đặt** > dán khóa > **Test khóa** (gọi thật) > Lưu.
  Khóa lưu trong bảng `settings` của Supabase; ở chế độ seed lưu trong bộ nhớ server
  và mất khi khởi động lại (giao diện có cảnh báo rõ).
- Giao diện chỉ hiện `••••` + 4 ký tự cuối, khóa đầy đủ không bao giờ gửi xuống trình duyệt.
- Không có khóa: chatbot trả lời rule-based theo từ khóa triệu chứng (vẫn phân 3 mức
  theo dõi/đặt lịch sớm/cấp cứu), bệnh án dùng mẫu rule-based — đều ghi rõ cho người dùng.

Lấy khóa: Gemini tại aistudio.google.com/apikey · OpenRouter tại openrouter.ai/keys.

## 5. Admin demo chỉ xem

Đặt `ADMIN_DEMO_PASSWORD` (vd `demo-pawcare`) rồi chia sẻ mật khẩu đó kèm link `/admin`.
Người demo xem được mọi trang admin nhưng:
- Mọi thao tác ghi bị server trả 403 (kể cả gọi API trực tiếp, không chỉ ẩn nút).
- Số điện thoại khách bị che một phần (090****567), khóa AI chỉ hiện 4 ký tự cuối.
- Có banner vàng nhắc đang ở chế độ demo.

## 6. Deploy Vercel

1. Đẩy code lên GitHub, vào vercel.com > **Add New Project** > chọn repo.
2. Framework preset: Next.js (tự nhận). Không cần sửa build command.
3. **Environment Variables**: điền các biến ở mục 2 (ít nhất `ADMIN_PASSWORD` mạnh;
   thêm Supabase + khóa AI nếu dùng).
4. Deploy. Sau khi đổi biến môi trường phải redeploy mới có hiệu lực.

Lưu ý: trên Vercel serverless, chế độ seed giữ dữ liệu trong bộ nhớ từng instance —
chỉ hợp demo ngắn. Vận hành thật hãy cấu hình Supabase.

## 7. Giới hạn hiện tại

- Seed mode mất dữ liệu phát sinh khi server khởi động lại.
- Admin dùng mật khẩu chung; nhiều nhân viên nên nâng cấp Supabase Auth.
- Chưa có thanh toán online, nhắc lịch SMS/email, ngày nghỉ riêng từng bác sĩ, nhiều chi nhánh.
- Chatbot/gợi ý tiêm là hỗ trợ sàng lọc, không thay bác sĩ.
