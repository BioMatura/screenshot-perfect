import { pages } from "./head";

// Keep local lesson identifiers out of HTTP requests, hosting logs and referrers.
export function browserHref(href: string) {
  return href.replace(/^(\/(?:lekcja|cwiczenia))\?/, "$1#?");
}
export function legacyPath(hash: string) {
  const route = hash.slice(1);
  const path = route.split(/[?#]/, 1)[0]!;
  return Object.hasOwn(pages, path) ? browserHref(route) : null;
}
