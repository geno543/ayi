import type { AiResponse } from "./types";

/** Shrink a phone photo to at most `max` px on its long side, as base64 JPEG (no data: prefix). */
export async function prepareImage(file: File, max = 1280): Promise<{ data: string; preview: string }> {
  const bitmap = await createImageBitmap(file).catch(async () => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  });
  const w = "width" in bitmap ? bitmap.width : 0;
  const h = "height" in bitmap ? bitmap.height : 0;
  const scale = Math.min(1, max / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.getContext("2d")!.drawImage(bitmap as CanvasImageSource, 0, 0, canvas.width, canvas.height);
  const preview = canvas.toDataURL("image/jpeg", 0.82);
  return { data: preview.split(",")[1], preview };
}

export class AnalyzeError extends Error {
  code: string;
  constructor(code: string) { super(code); this.code = code; }
}

export async function analyzePhoto(data: string, signal?: AbortSignal): Promise<AiResponse> {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ image: data, mime: "image/jpeg" }),
    signal,
  }).catch((e) => { if (e?.name === "AbortError") throw e; throw new AnalyzeError("offline"); });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.ok) throw new AnalyzeError(res.status === 429 ? "busy" : json?.error ?? "failed");
  const out = json.data as AiResponse;
  return { kind: out.kind ?? "other", items: Array.isArray(out.items) ? out.items : [] };
}

export const ERROR_TEXT: Record<string, string> = {
  offline: "No connection to the server. You can still browse the dish list.",
  busy: "Too many photos at once on the free plan. Wait a minute and try again.",
  "no-key": "The server has no AI key yet.",
  "too-big": "That photo is too large. Try again.",
  failed: "Something went wrong reading the photo. Try again.",
};
