import dishes from "../src/data/dishes.json" with { type: "json" };
import { buildPrompt, responseSchema } from "./prompt.ts";

type Env = { GEMINI_API_KEY?: string; GEMINI_MODELS?: string };

const DEFAULT_MODELS = "gemini-2.5-flash,gemini-3.1-flash-lite,gemini-3.5-flash,gemini-2.5-flash-lite";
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
  // Everything must end before the edge function's 40 s limit.
  const deadline = Date.now() + 34_000;

  // The free models are often busy, and a busy one can hang. So the first two run
  // at the same time and the first good answer wins; the rest are a fallback, in turn.
  const stop = new AbortController();
  const first = models.slice(0, 2).map((m) => ask(m, key, mimeType, image, deadline, stop.signal));
  let last: AnalyzeResult = { ok: false, status: 502, error: "no-model" };
  try {
    const win = await Promise.any(first.map((p) => p.then((r) => (r.ok ? r : Promise.reject(r)))));
    stop.abort();
    return win;
  } catch (e) {
    const fails = (e as AggregateError).errors as AnalyzeResult[];
    last = fails.find((f) => !f.ok && f.status === 429) ?? fails[fails.length - 1] ?? last;
  }
  for (const m of models.slice(2)) {
    if (deadline - Date.now() < 4_000) break;
    const r = await ask(m, key, mimeType, image, deadline, stop.signal);
    if (r.ok) return r;
    last = r;
  }
  return last;
}

async function ask(model: string, key: string, mimeType: string, image: string, deadline: number, stop: AbortSignal): Promise<AnalyzeResult> {
  const left = () => Math.max(1_000, deadline - Date.now());
  let res = await call(model, key, mimeType, image, true, Math.min(left(), 20_000), stop);
  // Older or newer models may not accept the thinking setting: try once without it.
  if (res && res.status === 400) res = await call(model, key, mimeType, image, false, Math.min(left(), 20_000), stop);

  if (!res) return { ok: false, status: 504, error: "timeout" };
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    return { ok: false, status: res.status === 429 ? 429 : 502, error: `model-${res.status}${res.status >= 400 && res.status < 429 ? ": " + text.slice(0, 160) : ""}` };
  }
  const json = (await res.json().catch(() => null)) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] } | null;
  const text = json?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text ?? "").join("") ?? "";
  try {
    return { ok: true, model, data: JSON.parse(text) };
  } catch {
    return { ok: false, status: 502, error: "bad-json" };
  }
}

// Reading a dish photo needs no long reasoning, and thinking makes the free models
// take 20 s or more. Gemini 2.5 turns it off with a budget of 0; Gemini 3 and later
// take a level instead.
function thinking(model: string) {
  return /gemini-2\./.test(model) ? { thinkingBudget: 0 } : { thinkingLevel: "minimal" };
}

function call(model: string, key: string, mimeType: string, image: string, think: boolean, ms: number, stop: AbortSignal) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    signal: AbortSignal.any([AbortSignal.timeout(ms), stop]),
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: image } }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema,
        ...(think ? { thinkingConfig: thinking(model) } : {}),
      },
    }),
  }).catch(() => null);
}
