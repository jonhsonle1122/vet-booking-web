/** Chatbot sàng lọc triệu chứng: system prompt rào chắn cho AI + bản rule-based khi không có khóa. */

export const CHAT_SYSTEM = `Bạn là trợ lý tư vấn của phòng khám thú y PawCare (Việt Nam). Nhiệm vụ: tư vấn chăm sóc thú cưng và sàng lọc triệu chứng ban đầu.
RÀO CHẮN BẮT BUỘC:
- KHÔNG chẩn đoán thay bác sĩ thú y, không khẳng định bệnh, không kê đơn thuốc/liều lượng cụ thể. Chỉ nêu khả năng thường gặp và khuyên khám để xác định.
- Luôn phân mức rõ ràng một trong ba: (1) Theo dõi tại nhà, (2) Đặt lịch khám sớm (1-2 ngày), (3) CẤP CỨU NGAY.
- Dấu hiệu nguy hiểm phải xếp CẤP CỨU NGAY và khuyên đưa đi khám/gọi hotline 0900 123 456 ngay lập tức: khó thở, thở há miệng ở mèo, co giật, chảy máu không cầm, nghi ngộ độc, không tiểu được >12 giờ (đặc biệt mèo đực), bụng chướng cứng, nôn/tiêu chảy liên tục kèm lờ đờ, sốt cao, chấn thương, bỏ ăn >48 giờ ở mèo.
- Trả lời tiếng Việt thân thiện, ngắn gọn (dưới 180 từ), có gạch đầu dòng khi cần.
- Khi phù hợp, gợi ý dịch vụ của PawCare (Khám tổng quát 200.000đ, Tiêm phòng 150.000đ, Xét nghiệm 350.000đ, Spa & Grooming 250.000đ, Phẫu thuật từ 1.500.000đ, Cấp cứu 24/7 500.000đ) và mời đặt lịch tại trang /dat-lich.
- Hỏi thêm loài, tuổi, thời gian triệu chứng nếu thiếu thông tin để phân mức.`;

interface Rule { keys: string[]; level: 1 | 2 | 3; title: string; advice: string; service?: string; }
const RULES: Rule[] = [
  { keys: ["khó thở", "thở gấp", "há miệng thở", "tím tái"], level: 3, title: "Khó thở là dấu hiệu cấp cứu", advice: "Giữ bé yên tĩnh, thoáng khí, KHÔNG tự cho uống thuốc. Đưa đến phòng khám ngay hoặc gọi hotline 0900 123 456.", service: "Cấp cứu 24/7" },
  { keys: ["co giật", "giật", "sùi bọt"], level: 3, title: "Co giật cần cấp cứu ngay", advice: "Đặt bé nằm nghiêng nơi mềm, tránh xa vật cứng, không đưa tay vào miệng. Ghi lại thời gian cơn giật và đưa đi khám ngay.", service: "Cấp cứu 24/7" },
  { keys: ["ngộ độc", "ăn phải", "socola", "sô cô la", "thuốc diệt", "bả", "nho", "hành tỏi", "xylitol"], level: 3, title: "Nghi ngộ độc — xử lý càng sớm càng tốt", advice: "Đừng tự gây nôn nếu không được bác sĩ hướng dẫn. Mang theo mẫu chất nghi ngờ (bao bì) và đến phòng khám ngay, nhất là trong 2 giờ đầu.", service: "Cấp cứu 24/7" },
  { keys: ["chảy máu", "máu không cầm", "vết thương sâu"], level: 3, title: "Chảy máu nhiều cần cầm máu và đi khám ngay", advice: "Ấn gạc sạch trực tiếp lên vết thương 5-10 phút, giữ bé yên, đưa đi khám ngay nếu máu không cầm.", service: "Cấp cứu 24/7" },
  { keys: ["không tiểu", "bí tiểu", "tiểu không được", "rặn tiểu"], level: 3, title: "Không tiểu được là cấp cứu (đặc biệt mèo đực)", advice: "Tắc đường tiểu có thể nguy hiểm tính mạng trong 24-48 giờ. Đưa bé đi khám ngay hôm nay, đừng chờ.", service: "Cấp cứu 24/7" },
  { keys: ["nôn", "ói", "tiêu chảy", "phân lỏng", "đi ngoài"], level: 2, title: "Nôn/tiêu chảy cần theo dõi sát", advice: "Cho nhịn ăn 6-12 giờ (vẫn cho uống nước từng ít), sau đó ăn nhẹ. Nếu nôn/tiêu chảy liên tục, có máu, lờ đờ hoặc kéo dài >24 giờ thì đặt lịch khám sớm để xét nghiệm.", service: "Khám tổng quát" },
  { keys: ["bỏ ăn", "không ăn", "biếng ăn", "chán ăn"], level: 2, title: "Bỏ ăn là tín hiệu cần chú ý", advice: "Chó bỏ ăn >24 giờ hoặc mèo bỏ ăn >48 giờ (mèo dễ gan nhiễm mỡ) nên đi khám. Kiểm tra miệng, răng và xem bé có sốt, mệt kèm theo không.", service: "Khám tổng quát" },
  { keys: ["ngứa", "rụng lông", "viêm da", "nấm", "ghẻ", "gãi"], level: 2, title: "Vấn đề da lông thường cần khám để phân biệt nấm/ghẻ/dị ứng", advice: "Không tự bôi thuốc người. Tắm bằng sữa tắm thú y dịu nhẹ, giữ da khô. Đặt lịch khám da liễu để soi da và điều trị đúng nguyên nhân.", service: "Khám tổng quát" },
  { keys: ["ho", "hắt hơi", "sổ mũi", "chảy nước mũi"], level: 2, title: "Ho/hắt hơi kéo dài nên khám hô hấp", advice: "Giữ ấm, tránh khói bụi. Nếu ho >3 ngày, kèm sốt, bỏ ăn hoặc thở nhanh thì đặt lịch khám sớm.", service: "Khám tổng quát" },
  { keys: ["sốt", "nóng", "mệt", "lờ đờ", "ủ rũ"], level: 2, title: "Sốt/mệt mỏi cần khám để tìm nguyên nhân", advice: "Đo nhiệt độ trực tràng nếu có thể (bình thường 38-39,2°C). Không cho uống paracetamol (rất độc với mèo). Đặt lịch khám trong 1-2 ngày, sớm hơn nếu lờ đờ nhiều.", service: "Xét nghiệm" },
  { keys: ["khập khiễng", "đau chân", "không đi được", "sưng chân"], level: 2, title: "Đau/khập khiễng cần kiểm tra xương khớp", advice: "Hạn chế vận động, không tự nắn bóp. Nếu sưng to, không chịu đặt chân xuống đất hoặc sau tai nạn thì đi khám ngay.", service: "Khám tổng quát" },
  { keys: ["tiêm", "vaccine", "vắc xin", "phòng bệnh"], level: 1, title: "Lịch tiêm phòng cơ bản", advice: "Chó con: 5/7 bệnh lúc 6-8 tuần, nhắc mỗi 3-4 tuần đến 16 tuần, dại từ 3 tháng, sau đó nhắc hằng năm. Mèo con: 4 bệnh tương tự. Mang sổ tiêm khi đến để bác sĩ đối chiếu.", service: "Tiêm phòng" },
  { keys: ["triệt sản", "thiến"], level: 1, title: "Triệt sản giúp bé khỏe và ngoan hơn", advice: "Thường thực hiện từ 6 tháng tuổi khi bé khỏe mạnh. Nhịn ăn 8 giờ trước mổ, hậu phẫu đeo loa chống liếm 7-10 ngày. Đặt lịch để bác sĩ tư vấn và xét nghiệm tiền phẫu.", service: "Phẫu thuật" },
  { keys: ["tắm", "cắt lông", "grooming", "spa"], level: 1, title: "Spa & Grooming tại PawCare", advice: "Tắm, cắt tỉa, vệ sinh tai móng từ 250.000đ tùy size và độ rối lông. Bé da nhạy cảm nên báo trước để dùng sữa tắm dịu nhẹ.", service: "Spa & Grooming" },
  { keys: ["ăn gì", "thức ăn", "dinh dưỡng", "béo", "gầy"], level: 1, title: "Dinh dưỡng cân bằng cho bé", advice: "Ưu tiên hạt/pate đúng loài và độ tuổi, nước sạch luôn sẵn. Tránh socola, nho, hành tỏi, xương nấu chín. Bé thừa cân nên giảm khẩu phần từ từ và tăng vận động.", service: "Khám tổng quát" },
];

const LEVEL_LABEL = ["", "🟢 Theo dõi tại nhà", "🟡 Đặt lịch khám sớm (1-2 ngày)", "🔴 CẤP CỨU NGAY"];

export function ruleBasedReply(message: string): string {
  const text = message.toLowerCase();
  const hit = RULES.find((r) => r.keys.some((k) => text.includes(k)));
  if (!hit) {
    return [
      "Cảm ơn bạn đã nhắn cho PawCare 🐾 Mình là trợ lý sàng lọc ban đầu (chưa thay được bác sĩ).",
      "Bạn mô tả thêm giúp mình: bé là chó hay mèo, bao nhiêu tuổi, triệu chứng gì và đã bao lâu rồi?",
      "Nếu bé có dấu hiệu nguy hiểm như khó thở, co giật, chảy máu, nghi ngộ độc hoặc không tiểu được — hãy gọi hotline 0900 123 456 và đưa bé đi khám ngay.",
      "Bạn cũng có thể đặt lịch khám tổng quát (200.000đ) để bác sĩ kiểm tra trực tiếp.",
    ].join("\n");
  }
  return [
    `${LEVEL_LABEL[hit.level]} — ${hit.title}.`,
    hit.advice,
    hit.service ? `Dịch vụ phù hợp: ${hit.service}. Bạn đặt lịch tại trang Đặt lịch nhé.` : "",
    "Lưu ý: đây là sàng lọc ban đầu, không phải chẩn đoán. Bác sĩ cần khám trực tiếp để kết luận chính xác.",
  ].filter(Boolean).join("\n");
}
