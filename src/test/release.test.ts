import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { browserHref, legacyPath } from "@/lib/urls";
import { pages, publicPaths, origin, pageHead } from "@/lib/head";

const read = (path: string) => readFileSync(path, "utf8");
const config = JSON.parse(read("vercel.json"));
describe("publikacja", () => {
  it("zachowuje stare linki i nie umieszcza identyfikatorów lekcji w żądaniach", () => {
    expect(legacyPath("#/filmy?dzial=21")).toBe("/filmy?dzial=21");
    expect(legacyPath("#/import#kopia")).toBe("/import#kopia");
    expect(legacyPath("#//example.com")).toBeNull();
    for (const path of ["/lekcja", "/cwiczenia"]) {
      const href = browserHref(path + "?id=private&mode=quiz");
      expect(legacyPath("#" + path + "?id=private&mode=quiz")).toBe(href);
      expect(new URL(href, origin).search).toBe("");
      expect(new URL(href, origin).hash).toContain("id=private");
    }
  });
  it("pokrywa trasy bez ogólnego przekierowania błędów", () => {
    expect(config.rewrites).toEqual(
      Object.keys(pages)
        .filter((p) => p !== "/")
        .sort()
        .map((source) => ({ source, destination: source + ".html" })),
    );
  });
  it("indeksuje w mapie wyłącznie publiczne widoki", () => {
    const urls = Array.from(
      read("public/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g),
      (m) => m[1],
    ).sort();
    expect(urls).toEqual(publicPaths.map((p) => origin + p).sort());
    expect(pageHead("/postepy").meta).toContainEqual({ name: "robots", content: "noindex" });
  });
  it("pozwala uruchomić skrypt motywu bez unsafe-inline w script-src", () => {
    const code = read("index.html").match(/<script>([\s\S]*?)<\/script>/)![1]!;
    const digest = createHash("sha256").update(code).digest("base64");
    const csp = config.headers[0].headers.find(
      (h: { key: string }) => h.key === "Content-Security-Policy",
    ).value;
    expect(csp).toContain("script-src 'self' 'sha256-" + digest + "';");
  });
});
