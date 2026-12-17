import { bookTopics } from "./textbook";
import { origin } from "./head";
import { topicChecks } from "./topicChecks";

export type Topic = (typeof bookTopics)[number];
export function topicName(t: Topic) {
  return t.title.replace(/^\d+\.\d+ /, "");
}
export function slug(t: Topic) {
  return topicName(t)
    .toLowerCase()
    .replaceAll("ł", "l")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
}
export const topicPath = (t: Topic) => "/biologia/" + slug(t);
export const topicIndex = new Map(bookTopics.map((t) => [slug(t), t]));
export function topicInfo(t: Topic) {
  const url = origin + topicPath(t);
  const [question, answer] = topicChecks[t.num]!;
  const name = topicName(t);
  const title = name + " – biologia rozszerzona | Biolca";
  const description =
    question + " Sprawdź odpowiedź, obejrzyj materiał i powtórz temat przed maturą z biologii.";
  const image = origin + "/biolca-" + t.grade + ".png";
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Biolca", item: origin + "/" },
      { "@type": "ListItem", position: 2, name: "Tematy", item: origin + "/wymagania" },
      { "@type": "ListItem", position: 3, name, item: url },
    ],
  };
  return { title, description, image, url, breadcrumbs, question, answer, name };
}
