import type { Db } from "./types";
import { todayStr } from "./utils";

/** Dữ liệu mẫu hư cấu — ngày hẹn rải quanh hôm nay để demo lúc nào cũng "sống". */
export function seedDb(): Db {
  const t = (o: number) => todayStr(o);
  return {
    settings: { openTime: "08:00", closeTime: "17:30", lunchStart: "11:30", lunchEnd: "13:30", slotMinutes: 30, openrouterModel: "", bankBin: "970436", bankAccount: "0123456789", bankAccountName: "PHONG KHAM THU Y PAWCARE (DEMO)" },
    services: [
      { id: "sv-kham", name: "Khám tổng quát", price: 200000, durationMin: 30, icon: "🩺", active: true, description: "Kiểm tra toàn diện: tim phổi, da lông, răng miệng, cân nặng và tư vấn dinh dưỡng." },
      { id: "sv-tiem", name: "Tiêm phòng", price: 150000, durationMin: 30, icon: "💉", active: true, description: "Vaccine 5 bệnh / 7 bệnh cho chó, 4 bệnh cho mèo, dại — kèm sổ tiêm và nhắc lịch." },
      { id: "sv-phau-thuat", name: "Phẫu thuật", price: 1500000, durationMin: 60, icon: "🏥", active: true, description: "Triệt sản, mổ lấy thai, xử lý vết thương, khối u — gây mê an toàn, theo dõi hậu phẫu." },
      { id: "sv-spa", name: "Spa & Grooming", price: 250000, durationMin: 60, icon: "🛁", active: true, description: "Tắm, cắt tỉa lông, vệ sinh tai móng, gỡ rối — bé thơm tho, thoải mái." },
      { id: "sv-xet-nghiem", name: "Xét nghiệm", price: 350000, durationMin: 30, icon: "🔬", active: true, description: "Xét nghiệm máu, ký sinh trùng, siêu âm, X-quang hỗ trợ chẩn đoán chính xác." },
      { id: "sv-cap-cuu", name: "Cấp cứu 24/7", price: 500000, durationMin: 30, icon: "🚑", active: true, description: "Tiếp nhận cấp cứu ngoài giờ: khó thở, co giật, ngộ độc, tai nạn. Gọi hotline ngay." },
    ],
    doctors: [
      { id: "bs-linh", name: "BS. Nguyễn Thảo Linh", specialty: "Nội khoa & chẩn đoán hình ảnh", experienceYears: 8, color: "#0d9488", active: true, gender: "nu", bio: "Tận tâm với các ca nội khoa khó, siêu âm và xét nghiệm máu." },
      { id: "bs-tuan", name: "BS. Trần Minh Tuấn", specialty: "Phẫu thuật & gây mê", experienceYears: 11, color: "#ea7c4f", active: true, gender: "nam", bio: "Hơn 2.000 ca phẫu thuật, chuyên triệt sản và mổ cấp cứu." },
      { id: "bs-mai", name: "BS. Phạm Ngọc Mai", specialty: "Da liễu & dinh dưỡng", experienceYears: 6, color: "#059669", active: true, gender: "nu", bio: "Điều trị viêm da, nấm, dị ứng và xây khẩu phần cho bé thừa cân." },
      { id: "bs-khoa", name: "BS. Lê Đăng Khoa", specialty: "Cấp cứu & hồi sức", experienceYears: 9, color: "#0891b2", active: true, gender: "nam", bio: "Trực cấp cứu 24/7, xử lý ngộ độc, sốc và chấn thương." },
    ],
    customers: [
      { id: "kh-1", name: "Chị Hương Giang", phone: "0901234567", email: "huong.giang@example.com", createdAt: t(-40) },
      { id: "kh-2", name: "Anh Quốc Bảo", phone: "0912345678", email: "quoc.bao@example.com", createdAt: t(-35) },
      { id: "kh-3", name: "Chị Thanh Trúc", phone: "0933456789", email: "thanh.truc@example.com", createdAt: t(-30) },
      { id: "kh-4", name: "Anh Văn Đức", phone: "0974567890", email: "van.duc@example.com", createdAt: t(-25) },
      { id: "kh-5", name: "Chị Mỹ Duyên", phone: "0985678901", email: "my.duyen@example.com", createdAt: t(-20) },
      { id: "kh-6", name: "Anh Hoàng Nam", phone: "0906789012", email: "hoang.nam@example.com", createdAt: t(-15) },
      { id: "kh-7", name: "Chị Phương Anh", phone: "0917890123", email: "phuong.anh@example.com", createdAt: t(-10) },
      { id: "kh-8", name: "Anh Tuấn Kiệt", phone: "0938901234", email: "tuan.kiet@example.com", createdAt: t(-5) },
    ],
    pets: [
      { id: "pet-1", customerId: "kh-1", name: "Milo", species: "cho", breed: "Poodle", ageYears: 2, weightKg: 4.2 },
      { id: "pet-2", customerId: "kh-2", name: "Bông", species: "meo", breed: "Anh lông ngắn", ageYears: 1, weightKg: 3.5 },
      { id: "pet-3", customerId: "kh-3", name: "Cún", species: "cho", breed: "Corgi", ageYears: 3, weightKg: 11 },
      { id: "pet-4", customerId: "kh-4", name: "Mun", species: "meo", breed: "Mèo ta", ageYears: 4, weightKg: 4.8 },
      { id: "pet-5", customerId: "kh-5", name: "Sóc", species: "cho", breed: "Phốc sóc", ageYears: 1, weightKg: 2.6 },
      { id: "pet-6", customerId: "kh-6", name: "Đốm", species: "cho", breed: "Chó ta", ageYears: 5, weightKg: 14 },
      { id: "pet-7", customerId: "kh-7", name: "Miu", species: "meo", breed: "Ba Tư", ageYears: 2, weightKg: 3.9 },
      { id: "pet-8", customerId: "kh-8", name: "Bé Na", species: "khac", breed: "Thỏ Holland Lop", ageYears: 1, weightKg: 1.4 },
    ],
    appointments: [
      { id: "ap-1", code: "PAW-DEMO01", customerId: "kh-1", petId: "pet-1", serviceId: "sv-kham", doctorId: "bs-linh", date: t(-6), time: "09:00", status: "hoan_thanh", symptoms: "Bỏ ăn 2 ngày, mệt", createdAt: t(-7) },
      { id: "ap-2", code: "PAW-DEMO02", customerId: "kh-2", petId: "pet-2", serviceId: "sv-tiem", doctorId: "bs-mai", date: t(-4), time: "10:00", status: "hoan_thanh", symptoms: "Tiêm nhắc 4 bệnh", createdAt: t(-5) },
      { id: "ap-3", code: "PAW-DEMO03", customerId: "kh-3", petId: "pet-3", serviceId: "sv-spa", doctorId: "bs-mai", date: t(-2), time: "14:00", status: "hoan_thanh", symptoms: "Tắm cắt lông", createdAt: t(-3) },
      { id: "ap-4", code: "PAW-DEMO04", customerId: "kh-4", petId: "pet-4", serviceId: "sv-xet-nghiem", doctorId: "bs-linh", date: t(-1), time: "08:30", status: "hoan_thanh", symptoms: "Uống nhiều nước, sụt cân", createdAt: t(-2) },
      { id: "ap-5", code: "PAW-DEMO05", customerId: "kh-5", petId: "pet-5", serviceId: "sv-kham", doctorId: "bs-linh", date: t(0), time: "09:00", status: "da_duyet", symptoms: "Ho khan buổi sáng", createdAt: t(-1) },
      { id: "ap-6", code: "PAW-DEMO06", customerId: "kh-6", petId: "pet-6", serviceId: "sv-kham", doctorId: "bs-tuan", date: t(0), time: "10:30", status: "cho_duyet", symptoms: "Đi khập khiễng chân sau", createdAt: t(0) },
      { id: "ap-7", code: "PAW-DEMO07", customerId: "kh-7", petId: "pet-7", serviceId: "sv-spa", doctorId: "bs-mai", date: t(0), time: "14:30", status: "da_duyet", symptoms: "Gỡ rối lông, tắm", createdAt: t(-1) },
      { id: "ap-8", code: "PAW-DEMO08", customerId: "kh-8", petId: "pet-8", serviceId: "sv-kham", doctorId: "bs-khoa", date: t(1), time: "08:00", status: "cho_duyet", symptoms: "Răng mọc dài, ăn ít", createdAt: t(0) },
      { id: "ap-9", code: "PAW-DEMO09", customerId: "kh-1", petId: "pet-1", serviceId: "sv-tiem", doctorId: "bs-linh", date: t(2), time: "09:30", status: "da_duyet", symptoms: "Tiêm dại nhắc hằng năm", createdAt: t(0) },
      { id: "ap-10", code: "PAW-DEMO10", customerId: "kh-3", petId: "pet-3", serviceId: "sv-kham", doctorId: "bs-mai", date: t(3), time: "15:00", status: "cho_duyet", symptoms: "Ngứa, rụng lông mảng", createdAt: t(0) },
      { id: "ap-11", code: "PAW-DEMO11", customerId: "kh-2", petId: "pet-2", serviceId: "sv-phau-thuat", doctorId: "bs-tuan", date: t(5), time: "08:00", status: "da_duyet", symptoms: "Triệt sản mèo cái", createdAt: t(-1) },
      { id: "ap-12", code: "PAW-DEMO12", customerId: "kh-6", petId: "pet-6", serviceId: "sv-xet-nghiem", doctorId: "bs-linh", date: t(6), time: "10:00", status: "cho_duyet", symptoms: "Kiểm tra ký sinh trùng máu", createdAt: t(0) },
    ],
    medicalRecords: [
      { id: "mr-1", appointmentId: "ap-1", petId: "pet-1", doctorId: "bs-linh", date: t(-6), diagnosis: "Viêm dạ dày nhẹ do đổi thức ăn đột ngột", prescription: "Men tiêu hóa 1 gói/ngày x 5 ngày; thuốc chống nôn khi cần", careGuide: "Ăn cháo loãng 2 ngày đầu, chia nhỏ bữa, theo dõi phân. Tái khám nếu nôn tiếp.", summary: "Milo viêm dạ dày nhẹ, đã kê men tiêu hóa, ăn nhẹ vài ngày." },
      { id: "mr-2", appointmentId: "ap-2", petId: "pet-2", doctorId: "bs-mai", date: t(-4), diagnosis: "Khỏe mạnh, đủ điều kiện tiêm", prescription: "Vaccine 4 bệnh mèo mũi nhắc", careGuide: "Theo dõi 24h sau tiêm: sốt nhẹ, mệt là bình thường. Nhắc lại sau 12 tháng.", summary: "Bông tiêm nhắc 4 bệnh, sức khỏe tốt." },
      { id: "mr-3", appointmentId: "ap-4", petId: "pet-4", doctorId: "bs-linh", date: t(-1), diagnosis: "Chỉ số thận hơi cao, cần theo dõi", prescription: "Thức ăn hỗ trợ thận; uống đủ nước", careGuide: "Đổi sang hạt renal, xét nghiệm lại sau 1 tháng.", summary: "Mun chỉ số thận hơi cao, đổi thức ăn và tái xét nghiệm sau 1 tháng." },
    ],
    payments: [
      { id: "pay-1", appointmentId: "ap-1", invoiceCode: "HD-DEMO01", amount: 200000, method: "tien_mat", paidAt: t(-6) },
      { id: "pay-2", appointmentId: "ap-2", invoiceCode: "HD-DEMO02", amount: 150000, method: "vietqr", paidAt: t(-4) },
      { id: "pay-3", appointmentId: "ap-3", invoiceCode: "HD-DEMO03", amount: 250000, method: "chuyen_khoan", paidAt: t(-2) },
      // ap-4 (xét nghiệm 350.000đ) cố tình chưa thanh toán để demo ghi nhận thu + in hóa đơn.
    ],
    vaccinations: [
      { id: "vc-1", petId: "pet-1", vaccine: "Dại", date: t(-360), nextDate: t(5), done: false },
      { id: "vc-2", petId: "pet-2", vaccine: "4 bệnh mèo", date: t(-4), nextDate: t(361), done: true },
      { id: "vc-3", petId: "pet-3", vaccine: "7 bệnh chó", date: t(-200), nextDate: t(12), done: false },
      { id: "vc-4", petId: "pet-5", vaccine: "5 bệnh chó mũi 2", date: t(-30), nextDate: t(3), done: false },
      { id: "vc-6", petId: "pet-4", vaccine: "4 bệnh mèo", date: t(-380), nextDate: t(-15), done: false },
      { id: "vc-5", petId: "pet-7", vaccine: "Dại", date: t(-100), nextDate: t(265), done: true },
    ],
  };
}
