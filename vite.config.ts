import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// base relativo: funciona em GitHub Pages (subcaminho), domínio próprio e artefato do claude.ai.
// Modo "artifact": publicDir próprio (Bíblia embutida, sem service worker/manifest).
export default defineConfig(({ mode }) => ({
  base: "./",
  publicDir: mode === "artifact" ? "public-artifact" : "public",
  plugins: [
    react(),
    {
      // artefato: sem manifest nem apple-touch-icon (arquivos inexistentes no build).
      name: "artifact-html",
      transformIndexHtml(html) {
        return mode === "artifact" ? html.replace(/\s*<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g, "") : html;
      }
    }
  ],
  test: { environment: "jsdom", include: ["src/**/*.test.ts", "src/**/*.test.tsx", "shared/**/*.test.ts"], exclude: ["worker/**", "node_modules/**"] }
}));
