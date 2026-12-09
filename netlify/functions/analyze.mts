import type { Config } from "@netlify/functions";
import { analyze } from "../../shared/analyze.ts";

export default async (req: Request) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const body = await req.json().catch(() => null);
  const result = await analyze(body, {
    GEMINI_API_KEY: Netlify.env.get("GEMINI_API_KEY"),
    GEMINI_MODELS: Netlify.env.get("GEMINI_MODELS"),
  });
  return Response.json(result, { status: result.ok ? 200 : result.status });
};

export const config: Config = { path: "/api/analyze" };
