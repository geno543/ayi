import dishes from "../src/data/dishes.json" with { type: "json" };
import { buildPrompt, responseSchema } from "./prompt.ts";

type Env = { GEMINI_API_KEY?: string; GEMINI_MODELS?: string };

const DEFAULT_MODELS = "gemini-2.5-flash,gemini-2.5-flash-lite";
const MAX_BYTES = 6 * 1024 * 1024;

const dishList = (dishes as { id: string; zh: string; en: string }[])
  .map((d) => `${d.id} | ${d.zh} | ${d.en}`)
  .join("\n");
const prompt = buildPrompt(dishList);

export type AnalyzeResult =
  | { ok: true; model: string; data: unknown }
  | { ok: false; status: number; error: string };

export async function analyze(body: unknown, env: Env): Promise<AnalyzeResult> {
  const key = env.GEMINI_API_KEY;
  if (!key) return { ok: false, status: 500, error: "no-key" };

  const { image, mime } = (body ?? {}) as { image?: string; mime?: string };
  if (typeof image !== "string" || !image) return { ok: false, status: 400, error: "no-image" };
  if (image.length * 0.75 > MAX_BYTES) return { ok: false, status: 413, error: "too-big" };
  const mimeType = mime && /^image\/(jpeg|png|webp)$/.test(mime) ? mime : "image/jpeg";

  const models = (env.GEMINI_MODELS || DEFAULT_MODELS).split(",").map((m) => m.trim()).filter(Boolean);
  let last: AnalyzeResult = { ok: false, status: 502, error: "no-model" };

  // Try each model in turn: the free tier limits each model separately,
  // so a busy class can fall through to the next one.
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: image } }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
            responseSchema,
          },
        }),
      },
    ).catch(() => null);

    if (!res) { last = { ok: false, status: 502, error: "network" }; continue; }
    if (res.status === 429 || res.status === 503 || res.status === 404 || res.status === 500) {
      last = { ok: false, status: res.status === 429 ? 429 : 502, error: `model-${res.status}` };
      continue;
    }
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, status: 502, error: `upstream-${res.status}: ${text.slice(0, 200)}` };
    }
    const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    try {
      return { ok: true, model, data: JSON.parse(text) };
    } catch {
      last = { ok: false, status: 502, error: "bad-json" };
    }
  }
  return last;
}
