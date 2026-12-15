import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { fileURLToPath } from "node:url";

// Jeden pakiet z widokami i grami, bez pobierania kodu podczas nauki.
export default defineConfig({
  plugins: [tanstackRouter({ autoCodeSplitting: false }), react(), tailwind()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { host: "0.0.0.0", port: 8080 },
});
