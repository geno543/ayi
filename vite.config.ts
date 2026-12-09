import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// In development, answer /api/analyze with the same code the Netlify function runs,
// reading the key from .env.local. Production uses netlify/functions/analyze.mts.
function devApi(): Plugin {
  return {
    name: "ayi-dev-api",
    configureServer(server) {
      const env = loadEnv("development", process.cwd(), "GEMINI_");
      server.middlewares.use("/api/analyze", async (req, res) => {
        if (req.method !== "POST") { res.statusCode = 405; res.end(); return; }
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const c of req) {
          size += (c as Buffer).length;
          if (size > 9 * 1024 * 1024) { res.statusCode = 413; res.end(); return; }
          chunks.push(c as Buffer);
        }
        let body: unknown = null;
        try { body = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { /* empty */ }
        const { analyze } = await server.ssrLoadModule("/shared/analyze.ts");
        const result = await analyze(body, env);
        res.statusCode = result.ok ? 200 : result.status;
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(result));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devApi()],
  server: { host: "127.0.0.1" },
});
