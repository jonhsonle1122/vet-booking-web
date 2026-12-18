/**
 * Danh sách model OpenRouter THẬT (endpoint công khai, không cần khóa),
 * cùng mẫu web truyện: cache server ~1 giờ, gắn nhãn Miễn phí/Trả phí,
 * mặc định động là một model :free đang sống thay vì đóng cứng model trả phí
 * (tài khoản chưa nạp tín dụng gọi model trả phí sẽ lỗi 402).
 */
export interface OpenRouterModel {
  id: string;
  name: string;
  contextLength: number | null;
  /** USD cho mỗi 1M token; null nếu OpenRouter không công bố. */
  promptPricePer1M: number | null;
  completionPricePer1M: number | null;
  free: boolean;
}

const MODELS_CACHE_MS = 60 * 60_000;
let modelsCache: { at: number; value: OpenRouterModel[] } | null = null;

function pricePer1M(raw: unknown): number | null {
  const n = typeof raw === "string" ? Number(raw) : typeof raw === "number" ? raw : NaN;
  return Number.isFinite(n) ? n * 1_000_000 : null;
}

/** Model mặc định khi admin chưa chọn: ưu tiên Gemma :free, rồi GLM :free, rồi :free bất kỳ. */
export function pickDefaultFreeModel(models: OpenRouterModel[]): string | null {
  const free = models.filter((m) => m.free);
  const pick =
    free.find((m) => m.id.startsWith("google/gemma")) ??
    free.find((m) => m.id.includes("glm")) ??
    free.find((m) => m.id === "openrouter/free") ??
    free[0];
  return pick?.id ?? null;
}

export async function fetchOpenRouterModels(forceFresh = false): Promise<OpenRouterModel[]> {
  if (!forceFresh && modelsCache && Date.now() - modelsCache.at < MODELS_CACHE_MS) {
    return modelsCache.value;
  }
  let res: Response;
  try {
    res = await fetch("https://openrouter.ai/api/v1/models", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new Error("Không tải được danh sách model từ OpenRouter (lỗi mạng), thử lại sau.");
  }
  const j = (await res.json().catch(() => ({}))) as {
    data?: {
      id?: string; name?: string; context_length?: number;
      pricing?: { prompt?: string; completion?: string };
      architecture?: { output_modalities?: string[] };
    }[];
    error?: { message?: string };
  };
  if (!res.ok || !Array.isArray(j.data)) {
    throw new Error(`OpenRouter trả lỗi ${res.status} khi tải danh sách model: ${j.error?.message ?? "không rõ nguyên nhân"}`);
  }
  const models = j.data
    .filter((m) => typeof m.id === "string" && m.id)
    // Chỉ model chat chữ (loại model nhạc/ảnh đầu ra không phải text thuần).
    .filter((m) => {
      const out = m.architecture?.output_modalities;
      return !out || (out.length === 1 && out[0] === "text");
    })
    .map((m) => {
      const prompt = pricePer1M(m.pricing?.prompt);
      const completion = pricePer1M(m.pricing?.completion);
      return {
        id: m.id as string,
        name: typeof m.name === "string" && m.name ? m.name : (m.id as string),
        contextLength: typeof m.context_length === "number" ? m.context_length : null,
        promptPricePer1M: prompt,
        completionPricePer1M: completion,
        free: (m.id as string).endsWith(":free") || (prompt === 0 && completion === 0),
      };
    })
    .sort((a, b) => (a.free === b.free ? a.name.localeCompare(b.name) : a.free ? -1 : 1));
  modelsCache = { at: Date.now(), value: models };
  return models;
}

/**
 * Model sẽ dùng thật: model admin đã chọn; chưa chọn (rỗng) thì mặc định
 * :free từ danh sách thật. Lỗi mạng khi tải danh sách thì ném lỗi rõ.
 */
export async function resolveOpenRouterModel(selected?: string): Promise<string> {
  if (selected?.trim()) return selected.trim();
  const models = await fetchOpenRouterModels();
  const def = pickDefaultFreeModel(models);
  if (!def) throw new Error("OpenRouter hiện không có model miễn phí nào — vào Admin → Cài đặt chọn model thủ công.");
  return def;
}
