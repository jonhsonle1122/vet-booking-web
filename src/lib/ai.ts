/** Gọi AI thật: Gemini (ưu tiên) hoặc OpenRouter. Khóa lấy từ admin settings / env. */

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
    },
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  const text = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!text) throw new Error("Gemini trả về rỗng.");
  return text.trim();
}

export async function callOpenRouter(key: string, model: string, system: string, user: string): Promise<string> {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model, temperature: 0.6, max_tokens: 800,
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const j = await res.json();
  const text = j?.choices?.[0]?.message?.content ?? "";
  if (!text) throw new Error("OpenRouter trả về rỗng.");
  return String(text).trim();
}

export async function aiChat(
  keys: { gemini?: string; openrouter?: string; model: string },
  system: string, user: string,
): Promise<string | null> {
  if (keys.gemini) return callGemini(keys.gemini, system, user);
  if (keys.openrouter) return callOpenRouter(keys.openrouter, keys.model, system, user);
  return null;
}

/** Test khóa thật bằng một câu hỏi ngắn trước khi lưu. */
export async function testAiKey(provider: "gemini" | "openrouter", key: string, model: string): Promise<void> {
  const sys = "Bạn là trợ lý kiểm tra kết nối. Trả lời đúng một từ: OK";
  if (provider === "gemini") await callGemini(key, sys, "ping");
  else await callOpenRouter(key, model, sys, "ping");
}
