"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAdmin } from "@/components/admin-data";

interface OrModel { id: string; name: string; free: boolean; promptPricePer1M: number | null; completionPricePer1M: number | null; }

export default function AdminSettingsPage() {
  const { data, mutate } = useAdmin();
  const [hours, setHours] = useState({ openTime: "08:00", closeTime: "17:30", lunchStart: "11:30", lunchEnd: "13:30", slotMinutes: 30 });
  const [geminiKey, setGeminiKey] = useState("");
  const [openrouterKey, setOpenrouterKey] = useState("");
  const [model, setModel] = useState(""); // rỗng = tự động model miễn phí
  const [testing, setTesting] = useState("");
  const [models, setModels] = useState<OrModel[] | null>(null);
  const [defaultFree, setDefaultFree] = useState<string | null>(null);
  const [modelsError, setModelsError] = useState("");
  const [modelSearch, setModelSearch] = useState("");
  const [bank, setBank] = useState({ bankBin: "", bankAccount: "", bankAccountName: "" });

  async function loadModels() {
    setModelsError("");
    try {
      const res = await fetch("/api/admin/openrouter-models");
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { setModelsError(j.error ?? "Không tải được danh sách model."); return; }
      setModels(j.models ?? []);
      setDefaultFree(j.defaultFree ?? null);
    } catch {
      setModelsError("Không gọi được server để tải danh sách model.");
    }
  }
  useEffect(() => { loadModels(); }, []);

  useEffect(() => {
    if (data) {
      setHours({
        openTime: data.settings.openTime, closeTime: data.settings.closeTime,
        lunchStart: data.settings.lunchStart, lunchEnd: data.settings.lunchEnd,
        slotMinutes: data.settings.slotMinutes,
      });
      setModel(data.ai.model);
      setBank({
        bankBin: data.settings.bankBin ?? "",
        bankAccount: data.settings.bankAccount ?? "",
        bankAccountName: data.settings.bankAccountName ?? "",
      });
    }
  }, [data]);

  if (!data) return <p className="text-slate-400 py-10">Đang tải…</p>;

  async function testKey(provider: "gemini" | "openrouter") {
    const key = provider === "gemini" ? geminiKey : openrouterKey;
    // Để trống khóa = test bằng khóa đã lưu/env với model đang chọn.
    const saved = provider === "gemini" ? data?.ai.gemini : data?.ai.openrouter;
    if (!key.trim() && !saved) { toast.error("Dán khóa vào trước khi test."); return; }
    setTesting(provider);
    const res = await fetch("/api/admin/ai-test", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, key, model }),
    });
    const j = await res.json();
    setTesting("");
    if (res.ok) toast.success(j.message ?? "Khóa hoạt động tốt.");
    else toast.error(j.error ?? "Khóa không dùng được.");
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-extrabold text-teal-900">Cài đặt phòng khám</h1>

      <form className="card p-6 mt-5 space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        await mutate("settings", "settings", { ...hours, slotMinutes: Number(hours.slotMinutes) || 30 });
      }}>
        <h2 className="font-extrabold text-teal-900">🕗 Giờ làm việc</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div><label className="label">Mở cửa</label><input type="time" className="input" value={hours.openTime} onChange={(e) => setHours({ ...hours, openTime: e.target.value })} /></div>
          <div><label className="label">Đóng cửa</label><input type="time" className="input" value={hours.closeTime} onChange={(e) => setHours({ ...hours, closeTime: e.target.value })} /></div>
          <div><label className="label">Mỗi slot (phút)</label>
            <select className="input" value={hours.slotMinutes} onChange={(e) => setHours({ ...hours, slotMinutes: Number(e.target.value) })}>
              <option value={15}>15</option><option value={30}>30</option><option value={45}>45</option><option value={60}>60</option>
            </select></div>
          <div><label className="label">Nghỉ trưa từ</label><input type="time" className="input" value={hours.lunchStart} onChange={(e) => setHours({ ...hours, lunchStart: e.target.value })} /></div>
          <div><label className="label">Nghỉ trưa đến</label><input type="time" className="input" value={hours.lunchEnd} onChange={(e) => setHours({ ...hours, lunchEnd: e.target.value })} /></div>
        </div>
        <button className="btn-primary">Lưu giờ làm việc</button>
        <p className="text-xs text-slate-400">Khung giờ đặt lịch của khách sinh tự động theo cài đặt này.</p>
      </form>

      <form className="card p-6 mt-5 space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        const ok = await mutate("settings", "settings", {
          openrouterModel: model,
          ...(geminiKey.trim() ? { geminiKey: geminiKey.trim() } : {}),
          ...(openrouterKey.trim() ? { openrouterKey: openrouterKey.trim() } : {}),
        });
        if (ok) { setGeminiKey(""); setOpenrouterKey(""); }
      }}>
        <h2 className="font-extrabold text-teal-900">🤖 Khóa AI (chatbot + bệnh án)</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Dán khóa Gemini hoặc OpenRouter để chatbot tư vấn bằng AI thật và AI viết nháp bệnh án.
          Không có khóa, hệ thống dùng bản rule-based theo từ khóa triệu chứng.
          Khóa chỉ lưu phía server, giao diện chỉ hiện 4 ký tự cuối.
          {data.supabase
            ? " Đang lưu trong bảng settings của Supabase."
            : " ⚠️ Chế độ seed: khóa lưu trong bộ nhớ server, mất khi khởi động lại — deploy thật hãy đặt GEMINI_API_KEY / OPENROUTER_API_KEY trong biến môi trường hoặc cấu hình Supabase."}
        </p>
        <div>
          <label className="label">Khóa Gemini {data.ai.gemini && <span className="chip bg-teal-50 text-teal-700 ml-1">đã lưu {data.ai.gemini}{data.ai.fromEnv.gemini ? " (env)" : ""}</span>}</label>
          <div className="flex gap-2">
            <input type="password" className="input flex-1" placeholder="Dán khóa Gemini mới (để trống = giữ nguyên)" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} />
            <button type="button" className="btn-ghost whitespace-nowrap" disabled={testing === "gemini"} onClick={() => testKey("gemini")}>
              {testing === "gemini" ? "Đang test…" : "Test khóa"}
            </button>
          </div>
        </div>
        <div>
          <label className="label">Khóa OpenRouter {data.ai.openrouter && <span className="chip bg-teal-50 text-teal-700 ml-1">đã lưu {data.ai.openrouter}{data.ai.fromEnv.openrouter ? " (env)" : ""}</span>}</label>
          <div className="flex gap-2">
            <input type="password" className="input flex-1" placeholder="Dán khóa OpenRouter mới (để trống = giữ nguyên)" value={openrouterKey} onChange={(e) => setOpenrouterKey(e.target.value)} />
            <button type="button" className="btn-ghost whitespace-nowrap" disabled={testing === "openrouter"} onClick={() => testKey("openrouter")}>
              {testing === "openrouter" ? "Đang test…" : "Test khóa"}
            </button>
          </div>
        </div>
        <div>
          <label className="label">Model OpenRouter {models && <span className="chip bg-teal-50 text-teal-700 ml-1">{models.filter((m) => m.free).length} miễn phí / {models.length} model thật</span>}</label>
          {modelsError ? (
            <div className="flex items-center gap-2">
              <p className="text-sm text-red-500 flex-1">{modelsError}</p>
              <button type="button" className="btn-ghost whitespace-nowrap" onClick={loadModels}>Tải lại</button>
            </div>
          ) : !models ? (
            <p className="text-sm text-slate-400">Đang tải danh sách model thật từ OpenRouter…</p>
          ) : (
            <>
              <input className="input mb-2" placeholder="Tìm model (vd: gemma, glm, gpt…)" value={modelSearch} onChange={(e) => setModelSearch(e.target.value)} />
              <select className="input" value={model} onChange={(e) => setModel(e.target.value)}>
                <option value="">✨ Tự động: model miễn phí đang sống{defaultFree ? ` (hiện là ${defaultFree})` : ""} — khuyên dùng khi chưa nạp tín dụng</option>
                {model && !models.some((m) => m.id === model) && (
                  <option value={model}>{model} (đang lưu — không còn trong danh sách OpenRouter)</option>
                )}
                {(["free", "paid"] as const).map((kind) => {
                  const list = models.filter((m) => (kind === "free") === m.free &&
                    (!modelSearch.trim() || (m.id + " " + m.name).toLowerCase().includes(modelSearch.trim().toLowerCase())));
                  if (!list.length) return null;
                  return (
                    <optgroup key={kind} label={kind === "free" ? "🆓 Miễn phí" : "💳 Trả phí (cần nạp tín dụng OpenRouter)"}>
                      {list.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.free ? "Miễn phí" : "Trả phí"} · {m.name} ({m.id})
                          {!m.free && m.promptPricePer1M != null ? ` · $${m.promptPricePer1M.toFixed(2)}/1M token vào` : ""}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
              <p className="text-xs text-slate-400 mt-1">
                Danh sách lấy thật từ openrouter.ai. Tài khoản chưa nạp tín dụng chỉ gọi được model Miễn phí
                (giới hạn 50 lượt/ngày); chọn model Trả phí sẽ lỗi 402 — bấm Test khóa để kiểm tra trước khi lưu.
              </p>
            </>
          )}
        </div>
        <button className="btn-peach">Lưu cài đặt AI</button>
      </form>

      <form className="card p-6 mt-5 space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        await mutate("settings", "settings", { ...bank });
      }}>
        <h2 className="font-extrabold text-teal-900">🏦 Tài khoản VietQR nhận thanh toán</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Điền tài khoản ngân hàng của phòng khám — trang Thanh toán sẽ hiện mã VietQR đúng số tiền
          + nội dung mã lịch cho khách quét chuyển khoản. Để trống là tắt VietQR.
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          <div><label className="label">Ngân hàng</label>
            <select className="input" value={bank.bankBin} onChange={(e) => setBank({ ...bank, bankBin: e.target.value })}>
              <option value="">— Chưa cấu hình —</option>
              <option value="970436">Vietcombank</option>
              <option value="970415">VietinBank</option>
              <option value="970418">BIDV</option>
              <option value="970405">Agribank</option>
              <option value="970407">Techcombank</option>
              <option value="970416">ACB</option>
              <option value="970422">MB Bank</option>
              <option value="970423">TPBank</option>
              <option value="970432">VPBank</option>
              <option value="970403">Sacombank</option>
              <option value="970437">HDBank</option>
              <option value="970441">VIB</option>
            </select></div>
          <div><label className="label">Số tài khoản</label>
            <input className="input" placeholder="VD: 0123456789" inputMode="numeric" value={bank.bankAccount}
              onChange={(e) => setBank({ ...bank, bankAccount: e.target.value.replace(/\s/g, "") })} /></div>
          <div><label className="label">Tên chủ tài khoản</label>
            <input className="input" placeholder="VD: PHONG KHAM THU Y PAWCARE" value={bank.bankAccountName}
              onChange={(e) => setBank({ ...bank, bankAccountName: e.target.value.toUpperCase() })} /></div>
        </div>
        <button className="btn-primary">Lưu tài khoản VietQR</button>
      </form>

      <div className="card p-6 mt-5">
        <h2 className="font-extrabold text-teal-900">💾 Nguồn dữ liệu</h2>
        <p className="text-sm text-slate-500 mt-2 leading-relaxed">
          {data.supabase
            ? "Đang kết nối Supabase thật — mọi thay đổi lưu vào database."
            : "Đang chạy dữ liệu seed trong code (chưa cấu hình Supabase). Đặt NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY và chạy supabase/schema.sql + seed.sql để dùng database thật. Xem HUONG-DAN-CAI-DAT.md."}
        </p>
      </div>
    </div>
  );
}
