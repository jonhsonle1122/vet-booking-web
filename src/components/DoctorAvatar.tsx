import type { Doctor } from "@/lib/types";

/**
 * Ảnh đại diện bác sĩ:
 * - Có avatar (URL hoặc data URL admin tải lên): hiện ảnh thật.
 * - Chưa có: avatar minh họa SVG vẽ sẵn theo giới tính (tóc dài/tóc ngắn,
 *   áo blouse trắng + ống nghe) trên nền màu của bác sĩ — không dùng ảnh người thật.
 */
export default function DoctorAvatar({
  doctor, size = 80, className = "",
}: {
  doctor: Pick<Doctor, "name" | "color" | "avatar" | "gender">;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };
  if (doctor.avatar) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={doctor.avatar}
        alt={doctor.name}
        style={style}
        className={`rounded-full object-cover shrink-0 shadow-md ${className}`}
      />
    );
  }
  const female = doctor.gender !== "nam";
  const skin = "#f6c79b";
  const hair = female ? "#5b3a29" : "#2f2a26";
  return (
    <span
      style={{ ...style, background: `linear-gradient(135deg, ${doctor.color}, ${doctor.color}bb)` }}
      className={`rounded-full shrink-0 shadow-md overflow-hidden inline-flex ${className}`}
      role="img"
      aria-label={doctor.name}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
        {/* tóc sau (nữ tóc dài) */}
        {female && <path d="M28 38 Q24 74 34 84 L66 84 Q76 74 72 38 Q70 18 50 18 Q30 18 28 38Z" fill={hair} />}
        {/* áo blouse */}
        <path d="M14 100 Q16 74 38 68 L50 84 L62 68 Q84 74 86 100Z" fill="#ffffff" />
        <path d="M38 68 L50 84 L62 68 L56 66 L50 74 L44 66Z" fill="#e2e8f0" />
        {/* áo trong */}
        <path d="M44 66 L50 74 L56 66 L53 64 L47 64Z" fill={doctor.color} />
        {/* cổ + mặt */}
        <rect x="44" y="56" width="12" height="10" rx="4" fill={skin} />
        <ellipse cx="50" cy="42" rx="16" ry="18" fill={skin} />
        {/* tóc trên */}
        {female ? (
          <path d="M33 40 Q32 20 50 20 Q68 20 67 40 Q64 28 50 27 Q36 28 33 40Z" fill={hair} />
        ) : (
          <path d="M34 38 Q33 21 50 21 Q67 21 66 38 Q63 27 50 27 Q37 27 34 38Z" fill={hair} />
        )}
        {/* mắt + miệng */}
        <circle cx="44" cy="43" r="1.8" fill="#334155" />
        <circle cx="56" cy="43" r="1.8" fill="#334155" />
        <path d="M45 51 Q50 55 55 51" stroke="#b45309" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="40" cy="48" r="2.6" fill="#fda4af" opacity="0.65" />
        <circle cx="60" cy="48" r="2.6" fill="#fda4af" opacity="0.65" />
        {/* ống nghe */}
        <path d="M38 70 Q36 86 46 88" stroke="#0f766e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M62 70 Q64 82 58 86" stroke="#0f766e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <circle cx="48" cy="88" r="4" fill="#14b8a6" stroke="#0f766e" strokeWidth="1.6" />
        {/* dấu chân thú cưng trên áo */}
        <g fill={doctor.color} opacity="0.9">
          <ellipse cx="70" cy="88" rx="3.4" ry="2.8" />
          <circle cx="65.6" cy="84.4" r="1.5" /><circle cx="69" cy="83" r="1.5" />
          <circle cx="72.6" cy="83.4" r="1.5" /><circle cx="75" cy="85.4" r="1.4" />
        </g>
      </svg>
    </span>
  );
}
