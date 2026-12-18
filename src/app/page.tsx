import Link from "next/link";
import { getDb } from "@/lib/data";
import { fmtVnd } from "@/lib/utils";
import QuickBook from "@/components/QuickBook";

export const dynamic = "force-dynamic";

const REVIEWS = [
  { name: "Chị Hương Giang", pet: "Milo · Poodle", stars: 5, text: "Bé bỏ ăn 2 ngày, bác sĩ Linh khám rất kỹ, giải thích dễ hiểu. Đặt lịch online tiện, đến là khám ngay không phải chờ." },
  { name: "Anh Quốc Bảo", pet: "Bông · Anh lông ngắn", stars: 5, text: "Triệt sản cho Bông ở đây, vết mổ nhỏ, bé hồi phục nhanh. Phòng khám sạch, nhân viên nhẹ nhàng với mèo nhát." },
  { name: "Chị Thanh Trúc", pet: "Cún · Corgi", stars: 5, text: "Spa cắt lông đẹp, bé thơm tho. Có nhắc lịch tiêm tự động nên mình không còn quên mũi nhắc nữa." },
];
const FAQS = [
  { q: "Đặt lịch online có cần đặt cọc không?", a: "Không. Bạn đặt lịch miễn phí, nhận mã PAW-XXXXXX để tra cứu hoặc hủy. Thanh toán tại phòng khám sau khi khám xong." },
  { q: "Bé cần nhịn ăn trước khi khám/phẫu thuật không?", a: "Khám thường không cần. Phẫu thuật/gây mê cần nhịn ăn 8 giờ, nhịn uống 2 giờ trước mổ — bác sĩ sẽ dặn cụ thể khi duyệt lịch." },
  { q: "Phòng khám có cấp cứu ngoài giờ không?", a: "Có, cấp cứu 24/7. Gọi hotline 0900 123 456, bác sĩ trực sẽ hướng dẫn sơ cứu và đón bé ngay." },
  { q: "Tôi quên mã đặt lịch thì sao?", a: "Vào mục Hồ sơ thú cưng, nhập số điện thoại của bạn để xem toàn bộ lịch hẹn và bệnh án của bé." },
];

export default async function HomePage() {
  const db = await getDb();
  const services = db.services.filter((s) => s.active);
  const doctors = db.doctors.filter((d) => d.active);
  return (
    <div>
      {/* HERO */}
      <section className="bg-gradient-to-b from-teal-50 via-[#fff9f2] to-[#fff9f2]">
        <div className="max-w-6xl mx-auto px-4 pt-12 pb-10 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="chip bg-orange-100 text-orange-700 mb-4">🐶🐱 Chăm sóc tận tâm · Cấp cứu 24/7</span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-teal-900 leading-tight">
              Bé khỏe, sen yên tâm —<br /><span className="text-orange-500">đặt lịch khám trong 1 phút</span>
            </h1>
            <p className="mt-4 text-slate-600 text-lg leading-relaxed">
              PawCare đồng hành cùng chó mèo và thú cưng nhỏ: khám tổng quát, tiêm phòng, phẫu thuật, spa và cấp cứu.
              Chọn dịch vụ, bác sĩ và khung giờ trống thật — không chờ đợi.
            </p>
            <div className="mt-6"><QuickBook services={services} /></div>
            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              {[["12.000+", "bé đã khám"], ["4 bác sĩ", "giàu kinh nghiệm"], ["4.9★", "đánh giá khách"]].map(([n, l]) => (
                <div key={l} className="card py-3 px-2">
                  <div className="font-extrabold text-teal-700 text-lg">{n}</div>
                  <div className="text-xs text-slate-500">{l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="rounded-[2rem] p-8 bg-gradient-to-br from-teal-500 to-emerald-600 text-white overflow-hidden shadow-xl shadow-teal-200">
              <div className="text-7xl mb-4">🐕🐈</div>
              <h2 className="text-2xl font-extrabold">Hôm nay bé thế nào?</h2>
              <p className="text-teal-50/90 mt-2 leading-relaxed">Chat với trợ lý PawCare ở góc phải để sàng lọc triệu chứng, hoặc đặt lịch để bác sĩ kiểm tra trực tiếp.</p>
              <div className="flex flex-wrap gap-2 mt-5">
                <Link href="/dat-lich" className="btn-peach">📅 Đặt lịch khám</Link>
                <Link href="/thu-cung" className="btn-ghost !border-white/50">Hồ sơ thú cưng</Link>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white/15 rounded-2xl p-3">🕗 Giờ khám<br /><b>8:00–11:30 · 13:30–17:30</b></div>
                <div className="bg-white/15 rounded-2xl p-3">🚑 Cấp cứu<br /><b>24/7 · 0900 123 456</b></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DỊCH VỤ */}
      <section id="dich-vu" className="max-w-6xl mx-auto px-4 pt-14 scroll-mt-20">
        <h2 className="text-3xl font-extrabold text-teal-900 text-center">Dịch vụ &amp; bảng giá</h2>
        <p className="text-center text-slate-500 mt-2">Giá minh bạch, báo trước khi làm — không phát sinh bất ngờ.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {services.map((s) => (
            <div key={s.id} className="card p-6 flex flex-col hover:-translate-y-1 transition">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center text-3xl mb-4">{s.icon}</div>
              <h3 className="font-bold text-lg text-slate-800">{s.name}</h3>
              <p className="text-sm text-slate-500 mt-1.5 flex-1 leading-relaxed">{s.description}</p>
              <div className="flex items-center justify-between mt-5">
                <span className="font-extrabold text-orange-600 text-lg">{s.id === "sv-phau-thuat" ? "từ " : ""}{fmtVnd(s.price)}</span>
                <Link href={`/dat-lich?service=${s.id}`} className="btn-primary !py-2 !px-4 text-sm">Đặt lịch</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BÁC SĨ */}
      <section id="bac-si" className="max-w-6xl mx-auto px-4 pt-16 scroll-mt-20">
        <h2 className="text-3xl font-extrabold text-teal-900 text-center">Đội ngũ bác sĩ</h2>
        <p className="text-center text-slate-500 mt-2">Yêu thú cưng như chính bé nhà mình.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {doctors.map((d) => (
            <div key={d.id} className="card p-6 text-center hover:-translate-y-1 transition">
              <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center text-white text-3xl font-extrabold shadow-md"
                style={{ background: `linear-gradient(135deg, ${d.color}, ${d.color}bb)` }}>
                {d.name.replace("BS. ", "").split(" ").slice(-1)[0][0]}
              </div>
              <h3 className="font-bold text-slate-800 mt-4">{d.name}</h3>
              <div className="chip bg-teal-50 text-teal-700 mt-2">{d.specialty}</div>
              <p className="text-sm text-slate-500 mt-3 leading-relaxed">{d.bio}</p>
              <p className="text-sm font-semibold text-orange-600 mt-3">{d.experienceYears} năm kinh nghiệm</p>
              <Link href={`/dat-lich?doctor=${d.id}`} className="btn-ghost !py-2 !px-4 text-sm mt-4">Đặt với bác sĩ</Link>
            </div>
          ))}
        </div>
      </section>

      {/* ĐÁNH GIÁ */}
      <section className="max-w-6xl mx-auto px-4 pt-16">
        <h2 className="text-3xl font-extrabold text-teal-900 text-center">Khách hàng nói gì?</h2>
        <div className="grid md:grid-cols-3 gap-5 mt-8">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="card p-6">
              <div className="text-orange-400 text-lg">{"★".repeat(r.stars)}</div>
              <blockquote className="text-slate-600 mt-2 leading-relaxed text-[15px]">“{r.text}”</blockquote>
              <figcaption className="mt-4 font-bold text-slate-800 text-sm">{r.name}<span className="block font-medium text-slate-400">{r.pet}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 pt-16">
        <h2 className="text-3xl font-extrabold text-teal-900 text-center">Câu hỏi thường gặp</h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="card px-6 py-4 group">
              <summary className="font-bold text-slate-800 cursor-pointer list-none flex justify-between items-center">
                {f.q}<span className="text-teal-500 group-open:rotate-45 transition text-xl leading-none">+</span>
              </summary>
              <p className="text-slate-600 mt-2.5 leading-relaxed text-[15px]">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-10 p-8 text-center rounded-3xl border border-orange-100 shadow-sm bg-gradient-to-br from-orange-50 to-teal-50">
          <div className="text-4xl mb-2">🐾</div>
          <h3 className="text-2xl font-extrabold text-teal-900">Sẵn sàng đưa bé đi khám?</h3>
          <p className="text-slate-500 mt-1.5">Chọn khung giờ trống thật và nhận mã đặt lịch ngay.</p>
          <Link href="/dat-lich" className="btn-peach mt-5">Đặt lịch ngay →</Link>
        </div>
      </section>
    </div>
  );
}
