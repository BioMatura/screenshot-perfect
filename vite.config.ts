import { buildPages } from "./build-pages";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { fileURLToPath } from "node:url";

function offline(): Plugin {
  return {
    name: "biomatura-offline",
    apply: "build",
    writeBundle({ dir }, bundle) {
      if (!dir || !bundle["index.html"]) throw new Error("Missing production index");
      const paths = buildPages(dir, readFileSync(join(dir, "index.html"), "utf8"));
      // An online entry point outside the URL list cached by older workers.
      writeFileSync(join(dir, "start.html"), readFileSync(join(dir, "index.html")));
      const files = [
        ...paths,
        "/manifest.webmanifest",
        "/favicon.svg",
        "/apple-touch-icon.png",
        "/icon-192.png",
        "/icon-512.png",
        ...Object.keys(bundle)
          .filter((path) => path.startsWith("assets/") && !path.endsWith(".map"))
          .sort()
          .map((path) => "/" + path),
      ];
      const template = readFileSync("offline-worker.js", "utf8");
      const hash = createHash("sha256").update(template).update(JSON.stringify(files));
      for (const path of files)
        hash.update(
          readFileSync(
            join(
              dir,
              path === "/" ? "index.html" : paths.some((p) => p === path) ? path + ".html" : path,
            ),
          ),
        );
      writeFileSync(
        join(dir, "sw.js"),
        template
          .replace("__VERSION__", hash.digest("hex").slice(0, 20))
          .replace("__FILES__", JSON.stringify(files)),
      );
    },
  };
}

// Jeden pakiet z widokami i grami, bez pobierania kodu podczas nauki.
export default defineConfig({
  plugins: [tanstackRouter({ autoCodeSplitting: false }), react(), tailwind(), offline()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { host: "0.0.0.0", port: 8080 },
});
