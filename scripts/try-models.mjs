// Calls the analyze code with each model on a test image; prints time and a summary.
import { readFileSync } from "node:fs";
import { createServer } from "vite";
const img = readFileSync(process.argv[2]).toString("base64");
const models = process.argv.slice(3);
const key = readFileSync(".env.local", "utf8").match(/^GEMINI_API_KEY=(\S+)/m)[1];
const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
const { analyze } = await server.ssrLoadModule("/shared/analyze.ts");
for (const m of models) {
  const t = Date.now();
  const r = await analyze({ image: img, mime: "image/jpeg" }, { GEMINI_API_KEY: key, GEMINI_MODELS: m });
  const ms = Date.now() - t;
  if (!r.ok) { console.log(m, ms + "ms", "FAIL", r.status, r.error); continue; }
  const items = r.data.items ?? [];
  console.log(m, "->", r.model, ms + "ms", r.data.kind, items.length, "items:", items.map((i) => `${i.zh}${i.price ? "¥" + i.price : ""}→${i.matchedId ?? "-"}(${i.confidence})`).join(", "));
}
await server.close();
