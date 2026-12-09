import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// base relativo: funciona em GitHub Pages (subcaminho) e em domínio próprio.
export default defineConfig({
  base: "./",
  plugins: [react()],
  test: { environment: "jsdom", include: ["src/**/*.test.ts", "src/**/*.test.tsx", "shared/**/*.test.ts"], exclude: ["worker/**", "node_modules/**"] }
});
