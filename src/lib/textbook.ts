import { bookData } from "./bookData";
import { sections } from "./checklist";
import type { AppData } from "./types";

export function usesBook(settings: AppData["settings"]) {
  return (settings.studyMode ?? "book") === "book";
}
const requirements = new Map(
  sections.flatMap((s) =>
    s.items.map((item) => [item.id, { item, page: s.curriculumPage }] as const),
  ),
);
const chapters = [0, 0, 0, 0, 0];
export const textbook = bookData.map(([grade, title, entries]) => {
  const chapter = (chapters[grade] = (chapters[grade] ?? 0) + 1);
  const number = grade * 100 + chapter;
  const label = `Klasa ${grade} · Rozdział ${chapter}`;
  const topics = entries.map(([name, keys, filmIds], i) => {
    const num = number * 100 + i + 1;
    const refs = keys.map((key) => requirements.get(key)!);
    return {
      num,
      ids: [num],
      title: `${chapter}.${i + 1} ${name}`,
      items: [{ id: "book-" + num, text: "Temat przerobiony" }],
      pages: [...new Set(refs.map((r) => r.page))],
      related: refs.map((r) => r.item),
      filmIds,
      grade,
      chapter,
      moduleTitle: title,
      moduleNumber: `${grade}.${String(chapter).padStart(2, "0")}`,
    };
  });
  return { title, number, label, icon: [1, 1, 2, 7, 5][grade]!, topics };
});
export const bookTopics = textbook.flatMap((g) => g.topics);
export const byNumber = new Map(bookTopics.map((t) => [t.num, t]));
export const bookChecks = bookTopics.flatMap((t) => t.items);
