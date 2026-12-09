// Runs at the edge (Deno). Edge functions may wait up to 40 s for the AI,
// where Netlify's free serverless functions stop at 10 s.
import { analyze } from "../../shared/analyze.ts";

declare const Netlify: { env: { get(name: string): string | undefined } };

const MAX_BODY = 9 * 1024 * 1024;

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  // Only answer the site's own pages, so the free key isn't usable as an open proxy.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return new Response("Forbidden", { status: 403 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return new Response("Too large", { status: 413 });
  const body = await req.json().catch(() => null);
  const result = await analyze(body, {
    GEMINI_API_KEY: Netlify.env.get("GEMINI_API_KEY"),
    GEMINI_MODELS: Netlify.env.get("GEMINI_MODELS"),
  });
  return Response.json(result, { status: result.ok ? 200 : result.status });
};

export const config = {
  path: "/api/analyze",
  // A class scanning at once is fine; a script hammering the free quota is not.
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
