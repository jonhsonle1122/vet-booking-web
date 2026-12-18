"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface Msg { role: "user" | "bot"; text: string; }
const GREETING = "Chào bạn, mình là trợ lý PawCare 🐾 Bé nhà bạn đang gặp vấn đề gì? Mình giúp sàng lọc ban đầu và gợi ý hướng xử lý — nhưng không thay được bác sĩ khám trực tiếp nhé.";
const SUGGESTIONS = ["Mèo bỏ ăn 2 ngày", "Chó nôn và tiêu chảy", "Lịch tiêm cho chó con", "Bé ngứa rụng lông"];

export default function Chatbot() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "bot", text: GREETING }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: 999999, behavior: "smooth" }); }, [msgs, open]);
  if (path.startsWith("/admin")) return null;

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    const next = [...msgs, { role: "user" as const, text: t }];
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: t, history: next.slice(-7, -1).map((m) => ({ role: m.role, text: m.text })) }),
      });
      const j = await res.json();
      setMsgs([...next, { role: "bot", text: j.reply ?? j.error ?? "Xin lỗi, mình chưa trả lời được lúc này." }]);
    } catch {
      setMsgs([...next, { role: "bot", text: "Mất kết nối. Nếu bé có dấu hiệu nguy hiểm, gọi hotline 0900 123 456 ngay nhé." }]);
    } finally { setBusy(false); }
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} aria-label="Chat tư vấn"
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 text-white text-2xl shadow-lg shadow-teal-300/60 hover:scale-105 transition">
        {open ? "✕" : "💬"}
      </button>
      {open && (
        <div className="fixed bottom-24 right-5 z-50 w-[min(92vw,380px)] card overflow-hidden flex flex-col" style={{ height: "min(70vh,540px)" }}>
          <div className="bg-gradient-to-r from-teal-500 to-emerald-500 text-white px-4 py-3">
            <div className="font-bold">🐾 Trợ lý PawCare</div>
            <div className="text-xs text-teal-50/90">Tư vấn chăm sóc &amp; sàng lọc triệu chứng</div>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#fff9f2]">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                  m.role === "user" ? "bg-teal-500 text-white rounded-2xl rounded-br-md" : "bg-white border border-orange-100 rounded-2xl rounded-bl-md shadow-sm"}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {busy && <div className="text-sm text-slate-400 px-2">Đang suy nghĩ…</div>}
            {msgs.length <= 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="chip bg-white border border-teal-200 text-teal-700 hover:bg-teal-50 py-1.5 px-3">{s}</button>
                ))}
              </div>
            )}
          </div>
          <div className="p-2.5 border-t border-orange-100 bg-white flex gap-2">
            <input className="input flex-1 !rounded-full" placeholder="Mô tả triệu chứng của bé…" value={input}
              onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)} />
            <button className="btn-primary !px-4" onClick={() => send(input)} disabled={busy}>Gửi</button>
          </div>
          <Link href="/dat-lich" onClick={() => setOpen(false)} className="block text-center text-sm font-semibold text-orange-600 bg-orange-50 py-2.5 hover:bg-orange-100">
            📅 Đặt lịch khám ngay →
          </Link>
        </div>
      )}
    </>
  );
}
