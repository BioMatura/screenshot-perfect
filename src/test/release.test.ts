import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { browserHref, legacyPath } from "@/lib/urls";
import { pages, publicPaths, origin, pageHead } from "@/lib/head";

import { sitemap } from "../../build-pages";
import { bookTopics } from "@/lib/textbook";
import { topicPath, topicInfo } from "@/lib/topics";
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
    expect(config.rewrites[0]).toEqual({
      source: "/biologia/:slug([a-z0-9-]+)",
      destination: "/biologia/:slug.html",
    });
    expect(config.rewrites.slice(1)).toEqual(
      Object.keys(pages)
        .filter((p) => p !== "/")
        .sort()
        .map((source) => ({ source, destination: source + ".html" })),
    );
  });
  it("indeksuje w mapie wyłącznie publiczne widoki", () => {
    const urls = Array.from(sitemap().matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]).sort();
    expect(urls).toEqual(
      [...publicPaths, ...bookTopics.map(topicPath)].map((p) => origin + p).sort(),
    );
    expect(pageHead("/postepy").meta).toContainEqual({ name: "robots", content: "noindex" });
  });
  it("generuje osobne pytanie, odpowiedź i adres dla każdego tematu", () => {
    const info = bookTopics.map(topicInfo);
    expect(new Set(info.map((t) => t.question)).size).toBe(169);
    for (const t of info) {
      expect(t.url).toMatch(/\/biologia\/[a-z0-9-]+$/);
      expect(t.answer.length).toBeGreaterThan(20);
      expect(t.breadcrumbs.itemListElement.at(-1)?.item).toBe(t.url);
    }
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
