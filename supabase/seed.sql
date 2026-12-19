-- Dữ liệu mẫu hư cấu cho PawCare (chạy sau schema.sql).
-- Ngày hẹn dùng current_date + offset để demo lúc nào cũng có lịch quanh hôm nay.
insert into services (id,name,price,duration_min,description,icon,active) values
('sv-kham','Khám tổng quát',200000,30,'Kiểm tra toàn diện: tim phổi, da lông, răng miệng, cân nặng và tư vấn dinh dưỡng.','🩺',true),
('sv-tiem','Tiêm phòng',150000,30,'Vaccine 5 bệnh / 7 bệnh cho chó, 4 bệnh cho mèo, dại — kèm sổ tiêm và nhắc lịch.','💉',true),
('sv-phau-thuat','Phẫu thuật',1500000,60,'Triệt sản, mổ lấy thai, xử lý vết thương, khối u — gây mê an toàn, theo dõi hậu phẫu.','🏥',true),
('sv-spa','Spa & Grooming',250000,60,'Tắm, cắt tỉa lông, vệ sinh tai móng, gỡ rối — bé thơm tho, thoải mái.','🛁',true),
('sv-xet-nghiem','Xét nghiệm',350000,30,'Xét nghiệm máu, ký sinh trùng, siêu âm, X-quang hỗ trợ chẩn đoán chính xác.','🔬',true),
('sv-cap-cuu','Cấp cứu 24/7',500000,30,'Tiếp nhận cấp cứu ngoài giờ: khó thở, co giật, ngộ độc, tai nạn. Gọi hotline ngay.','🚑',true)
on conflict (id) do nothing;

insert into doctors (id,name,specialty,experience_years,bio,color,active,gender) values
('bs-linh','BS. Nguyễn Thảo Linh','Nội khoa & chẩn đoán hình ảnh',8,'Tận tâm với các ca nội khoa khó, siêu âm và xét nghiệm máu.','#0d9488',true,'nu'),
('bs-tuan','BS. Trần Minh Tuấn','Phẫu thuật & gây mê',11,'Hơn 2.000 ca phẫu thuật, chuyên triệt sản và mổ cấp cứu.','#ea7c4f',true,'nam'),
('bs-mai','BS. Phạm Ngọc Mai','Da liễu & dinh dưỡng',6,'Điều trị viêm da, nấm, dị ứng và xây khẩu phần cho bé thừa cân.','#059669',true,'nu'),
('bs-khoa','BS. Lê Đăng Khoa','Cấp cứu & hồi sức',9,'Trực cấp cứu 24/7, xử lý ngộ độc, sốc và chấn thương.','#0891b2',true,'nam')
on conflict (id) do nothing;

insert into customers (id,name,phone,email,created_at) values
('kh-1','Chị Hương Giang','0901234567','huong.giang@example.com',current_date-40),
('kh-2','Anh Quốc Bảo','0912345678','quoc.bao@example.com',current_date-35),
('kh-3','Chị Thanh Trúc','0933456789','thanh.truc@example.com',current_date-30),
('kh-4','Anh Văn Đức','0974567890','van.duc@example.com',current_date-25),
('kh-5','Chị Mỹ Duyên','0985678901','my.duyen@example.com',current_date-20),
('kh-6','Anh Hoàng Nam','0906789012','hoang.nam@example.com',current_date-15),
('kh-7','Chị Phương Anh','0917890123','phuong.anh@example.com',current_date-10),
('kh-8','Anh Tuấn Kiệt','0938901234','tuan.kiet@example.com',current_date-5)
on conflict (id) do nothing;

insert into pets (id,customer_id,name,species,breed,age_years,weight_kg) values
('pet-1','kh-1','Milo','cho','Poodle',2,4.2),
('pet-2','kh-2','Bông','meo','Anh lông ngắn',1,3.5),
('pet-3','kh-3','Cún','cho','Corgi',3,11),
('pet-4','kh-4','Mun','meo','Mèo ta',4,4.8),
('pet-5','kh-5','Sóc','cho','Phốc sóc',1,2.6),
('pet-6','kh-6','Đốm','cho','Chó ta',5,14),
('pet-7','kh-7','Miu','meo','Ba Tư',2,3.9),
('pet-8','kh-8','Bé Na','khac','Thỏ Holland Lop',1,1.4)
on conflict (id) do nothing;

insert into appointments (id,code,customer_id,pet_id,service_id,doctor_id,date,time,status,symptoms,created_at) values
('ap-1','PAW-DEMO01','kh-1','pet-1','sv-kham','bs-linh',current_date-6,'09:00','hoan_thanh','Bỏ ăn 2 ngày, mệt',current_date-7),
('ap-2','PAW-DEMO02','kh-2','pet-2','sv-tiem','bs-mai',current_date-4,'10:00','hoan_thanh','Tiêm nhắc 4 bệnh',current_date-5),
('ap-3','PAW-DEMO03','kh-3','pet-3','sv-spa','bs-mai',current_date-2,'14:00','hoan_thanh','Tắm cắt lông',current_date-3),
('ap-4','PAW-DEMO04','kh-4','pet-4','sv-xet-nghiem','bs-linh',current_date-1,'08:30','hoan_thanh','Uống nhiều nước, sụt cân',current_date-2),
('ap-5','PAW-DEMO05','kh-5','pet-5','sv-kham','bs-linh',current_date,'09:00','da_duyet','Ho khan buổi sáng',current_date-1),
('ap-6','PAW-DEMO06','kh-6','pet-6','sv-kham','bs-tuan',current_date,'10:30','cho_duyet','Đi khập khiễng chân sau',current_date),
('ap-7','PAW-DEMO07','kh-7','pet-7','sv-spa','bs-mai',current_date,'14:30','da_duyet','Gỡ rối lông, tắm',current_date-1),
('ap-8','PAW-DEMO08','kh-8','pet-8','sv-kham','bs-khoa',current_date+1,'08:00','cho_duyet','Răng mọc dài, ăn ít',current_date),
('ap-9','PAW-DEMO09','kh-1','pet-1','sv-tiem','bs-linh',current_date+2,'09:30','da_duyet','Tiêm dại nhắc hằng năm',current_date),
('ap-10','PAW-DEMO10','kh-3','pet-3','sv-kham','bs-mai',current_date+3,'15:00','cho_duyet','Ngứa, rụng lông mảng',current_date),
('ap-11','PAW-DEMO11','kh-2','pet-2','sv-phau-thuat','bs-tuan',current_date+5,'08:00','da_duyet','Triệt sản mèo cái',current_date-1),
('ap-12','PAW-DEMO12','kh-6','pet-6','sv-xet-nghiem','bs-linh',current_date+6,'10:00','cho_duyet','Kiểm tra ký sinh trùng máu',current_date)
on conflict (id) do nothing;

insert into medical_records (id,appointment_id,pet_id,doctor_id,date,diagnosis,prescription,care_guide,summary) values
('mr-1','ap-1','pet-1','bs-linh',current_date-6,'Viêm dạ dày nhẹ do đổi thức ăn đột ngột','Men tiêu hóa 1 gói/ngày x 5 ngày','Ăn cháo loãng 2 ngày đầu, chia nhỏ bữa.','Milo viêm dạ dày nhẹ, ăn nhẹ vài ngày.'),
('mr-2','ap-2','pet-2','bs-mai',current_date-4,'Khỏe mạnh, đủ điều kiện tiêm','Vaccine 4 bệnh mèo mũi nhắc','Theo dõi 24h sau tiêm.','Bông tiêm nhắc 4 bệnh, sức khỏe tốt.'),
('mr-3','ap-4','pet-4','bs-linh',current_date-1,'Chỉ số thận hơi cao, cần theo dõi','Thức ăn hỗ trợ thận','Đổi hạt renal, xét nghiệm lại sau 1 tháng.','Mun chỉ số thận hơi cao.')
on conflict (id) do nothing;

insert into vaccinations (id,pet_id,vaccine,date,next_date,done) values
('vc-1','pet-1','Dại',current_date-360,current_date+5,false),
('vc-2','pet-2','4 bệnh mèo',current_date-4,current_date+361,true),
('vc-3','pet-3','7 bệnh chó',current_date-200,current_date+12,false),
('vc-4','pet-5','5 bệnh chó mũi 2',current_date-30,current_date+3,false),
('vc-5','pet-7','Dại',current_date-100,current_date+265,true),
('vc-6','pet-4','4 bệnh mèo',current_date-380,current_date-15,false)
on conflict (id) do nothing;

insert into settings (key,value) values
('clinic','{"openTime":"08:00","closeTime":"17:30","lunchStart":"11:30","lunchEnd":"13:30","slotMinutes":30,"openrouterModel":"openai/gpt-4o-mini"}'::jsonb)
on conflict (key) do nothing;

insert into payments (id,appointment_id,invoice_code,amount,method,paid_at) values
('pay-1','ap-1','HD-DEMO01',200000,'tien_mat',current_date-6),
('pay-2','ap-2','HD-DEMO02',150000,'vietqr',current_date-4),
('pay-3','ap-3','HD-DEMO03',250000,'chuyen_khoan',current_date-2)
on conflict (id) do nothing;
