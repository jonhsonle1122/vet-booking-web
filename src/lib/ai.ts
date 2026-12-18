/** Gọi AI thật: Gemini (ưu tiên) hoặc OpenRouter. Khóa lấy từ admin settings / env. */
import { resolveOpenRouterModel } from "./openrouter-models";

export async function callGemini(key: string, system: string, user: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: user }] }],
        generationConfig: { temperature: 0.6, maxOutputTokens: 800 },
      }),
      signal: AbortSignal.timeout(60_000),
    },
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  const text = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!text) throw new Error("Gemini trả về rỗng.");
  return text.trim();
}

export async function callOpenRouter(key: string, model: string, system: string, user: string): Promise<string> {
  let res: Response;
  try {
    res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json", Authorization: `Bearer ${key}`,
        "HTTP-Referer": "https://vet-booking-web.vercel.app", "X-Title": "PawCare Vet Booking",
      },
      body: JSON.stringify({
        model, temperature: 0.6, max_tokens: 800,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
      }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new Error("Không gọi được OpenRouter (lỗi mạng), thử lại sau.");
  }
  const j = (await res.json().catch(() => ({}))) as {
    choices?: { message?: { content?: string } }[];
    error?: { message?: string };
  };
  if (!res.ok) {
    const detail = j.error?.message ?? "không rõ nguyên nhân";
    if (res.status === 402) {
      throw new Error(`Model "${model}" là model trả phí nhưng tài khoản OpenRouter chưa có tín dụng (402: ${detail}). Vào Admin → Cài đặt chọn model gắn nhãn Miễn phí, hoặc nạp tín dụng tại openrouter.ai.`);
    }
    if (res.status === 429) {
      throw new Error(`OpenRouter báo hết lượt/quá tải (429) với model "${model}": gói free giới hạn 50 lượt/ngày với model :free — thử lại sau hoặc đổi model miễn phí khác.`);
    }
    if (res.status === 404) {
      throw new Error(`Model "${model}" không còn tồn tại trên OpenRouter (404: ${detail}). Vào Admin → Cài đặt chọn lại model từ danh sách.`);
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error(`Khóa OpenRouter không hợp lệ (${res.status}: ${detail}). Kiểm tra lại khóa tại openrouter.ai/keys.`);
    }
    throw new Error(`OpenRouter lỗi ${res.status} với model "${model}": ${detail}`);
  }
  const text = j.choices?.[0]?.message?.content ?? "";
  if (!text) throw new Error(`Model "${model}" trả về rỗng — thử model khác.`);
  return String(text).trim();
}

export async function aiChat(
  keys: { gemini?: string; openrouter?: string; model: string },
  system: string, user: string,
): Promise<string | null> {
  if (keys.gemini) return callGemini(keys.gemini, system, user);
  if (keys.openrouter) {
    // Model rỗng = tự động model :free đang sống từ danh sách thật.
    const model = await resolveOpenRouterModel(keys.model);
    return callOpenRouter(keys.openrouter, model, system, user);
  }
  return null;
}

/**
 * Test khóa + model thật bằng một câu hỏi ngắn trước khi lưu.
 * Trả về model đã dùng để admin hiện rõ (nhất là khi để tự động).
 */
export async function testAiKey(
  provider: "gemini" | "openrouter", key: string, model: string,
): Promise<{ model: string }> {
  const sys = "Bạn là trợ lý kiểm tra kết nối. Trả lời đúng một từ: OK";
  if (provider === "gemini") {
    await callGemini(key, sys, "ping");
    return { model: "gemini-2.0-flash" };
  }
  const resolved = await resolveOpenRouterModel(model);
  await callOpenRouter(key, resolved, sys, "ping");
  return { model: resolved };
}
