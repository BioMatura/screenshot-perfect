import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TopicSheet } from "./src/components/TopicSheet";
import { topicInfo, topicPath } from "./src/lib/topics";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { origin, pages, publicPaths, type Page } from "./src/lib/head";
import { ckeGuide, curriculum } from "./src/lib/plan";
import { bookTopics, textbook } from "./src/lib/textbook";
import { filmAuthor, filmsForTopics, watchUrl } from "./src/lib/videos";

const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
// Only public catalogue data. Never render a user's lessons or progress into the shell.
function content(path: Page) {
  if (path === "/wymagania")
    return (
      `<p><a href="${ckeGuide}">Informator CKE</a> · <a href="${curriculum}#page=248">Podstawa programowa</a></p>` +
      textbook
        .map(
          (g) =>
            `<h2>${g.label} · ${escape(g.title)}</h2><ul>${g.topics.map((t) => `<li>${t.filmIds.length ? `<a href="${topicPath(t)}">${escape(t.title)}</a>` : escape(t.title)}</li>`).join("")}</ul>`,
        )
        .join("")
    );
  if (path === "/filmy")
    return textbook
      .map(
        (g) =>
          `<h2>${g.label} · ${escape(g.title)}</h2>${g.topics
            .map(
              (t) =>
                `<h3><a href="${topicPath(t)}">${escape(t.title)}</a></h3><ul>${filmsForTopics(
                  t.ids,
                )
                  .map(
                    (v) =>
                      `<li><a href="${escape(watchUrl(v.id, v.start))}">${escape(v.title)}</a> – ${escape(filmAuthor(v))}</li>`,
                  )
                  .join("")}</ul>`,
            )
            .join("")}`,
      )
      .join("");
  if (path === "/skupienie")
    return "<h2>Jak ustawić czas?</h2><p>Przesuń palcem po tarczy. Jeden pełny obrót odpowiada 60 minutom. Wybierz drzewko i rozpocznij sesję.</p>";
  if (path === "/")
    return "<h2>Od czego zacząć?</h2><p>Wybierz dział w wymaganiach i znajdź lekcję wideo. W zakładce Lekcje wypróbuj transport przez błonę komórkową. Twoje wyniki są zapisane lokalnie.</p>";
  return "";
}
function meta(template: string, path: string, title: string, description: string, robots: string) {
  return template
    .replace(
      /<title>.*?<\/title>/,
      `<title>${escape(title)}</title><meta name="robots" content="${robots}">`,
    )
    .replace(
      /(<meta (?:name="description"|property="og:description") content=")[^"]*/g,
      `$1${escape(description)}`,
    )
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${escape(title)}`)
    .replace(
      /(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*/g,
      `$1${origin}${path}`,
    );
}
export function sitemap() {
  const paths = [...publicPaths, ...bookTopics.map(topicPath)];
  if (new Set(paths).size !== paths.length) throw Error("Powtórzony adres tematu");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join("\n")}
</urlset>
`;
}
export function buildPages(dir: string, template: string) {
  const paths = Object.keys(pages) as Page[];
  for (const path of paths) {
    const [title, description] = pages[path];
    const robots = publicPaths.includes(path) ? "index,follow" : "noindex";
    const nav = publicPaths
      .filter((p) => p !== path)
      .map(
        (p) => `<a href="${p}">${p === "/" ? "Start" : escape(pages[p][0].split(" – ")[0]!)}</a>`,
      )
      .join(" · ");
    const html = meta(template, path, title, description, robots).replace(
      '<div id="root"></div>',
      `<div id="root"><main class="mx-auto max-w-2xl p-4 stack"><h1>${escape(title)}</h1><p>${escape(description)}</p><nav>${nav}</nav>${content(path)}</main></div>`,
    );
    writeFileSync(join(dir, path === "/" ? "index.html" : path.slice(1) + ".html"), html);
  }
  mkdirSync(join(dir, "biologia"), { recursive: true });
  for (const topic of bookTopics) {
    const path = topicPath(topic);
    const { title, description, image, breadcrumbs } = topicInfo(topic);
    const body = renderToStaticMarkup(createElement(TopicSheet, { topic }));
    const html = meta(template, path, title, description, "index,follow")
      .replace(origin + "/biolca-0.png", image)
      .replace(
        "</head>",
        `<script data-topic type="application/ld+json">${JSON.stringify(breadcrumbs).replaceAll("<", "\\u003c")}</script></head>`,
      )
      .replace(
        '<div id="root"></div>',
        () => `<div id="root"><main class="mx-auto max-w-2xl p-4">${body}</main></div>`,
      );
    writeFileSync(join(dir, path + ".html"), html);
  }
  writeFileSync(join(dir, "sitemap.xml"), sitemap());
  return paths;
}
