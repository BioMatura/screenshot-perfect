import { textbook } from "./textbook";
import { sections } from "./checklist";
import { modules } from "./plan";
import type { AppData } from "./types";

function topic(ids: number[]) {
  const sources = ids.map((id) => sections[id - 1]!);
  const first = sources[0]!;
  return {
    num: ids[0]!,
    ids,
    title: ids.length > 1 ? first.title.replace(/ – \d+$/, "") : first.title,
    pages: [...new Set(sources.map((s) => s.curriculumPage))],
    items: sources.flatMap((s) => s.items),
  };
}

const original = modules.map((title, i) => ({
  title,
  number: i + 1,
  icon: i + 1,
  topics: sections.flatMap((s, j) => (s.module === i + 1 ? [topic([j + 1])] : [])),
}));

// Source IDs stay fixed, even when a learner changes the order of the blocks.
function block(number: number, title: string, icon: number, ids: (number | number[])[]) {
  return { number, title, icon, topics: ids.map((id) => topic(Array.isArray(id) ? id : [id])) };
}
export const blocks = [
  block(11, "Badania i komórka", 1, [1, [2, 3], [4, 5, 6], 7]),
  block(12, "Metabolizm", 2, [8, 9, 10, 21]),
  block(13, "Klasyfikacja i mikroorganizmy", 1, [12, 11, 13, 14]),
  block(14, "Fizjologia zwierząt i człowieka", 7, [
    22,
    43,
    44,
    45,
    [46, 47],
    49,
    48,
    50,
    51,
    52,
    53,
    54,
    55,
  ]),
  block(15, "Biologia roślin", 2, [15, 16, [17, 18], [19, 20]]),
  block(16, "Różnorodność zwierząt", 3, [[23, 24], 25, 26, 27, 28]),
  block(17, "Genetyka i biotechnologia", 5, [
    [29, 30, 31],
    [32, 33, 34, 35, 36],
    [37, 38],
  ]),
  block(18, "Ewolucja i ekologia", 6, [
    [39, 40],
    [41, 42],
  ]),
];

export function validOrder(order: unknown): order is number[] {
  return (
    Array.isArray(order) &&
    order.length === blocks.length &&
    blocks.every((b) => order.includes(b.number))
  );
}

export function studyPlan({ studyMode, blockOrder }: AppData["settings"]) {
  if (!studyMode || studyMode === "book") return textbook;
  const custom = studyMode === "biolca";
  const groups = !custom
    ? original
    : validOrder(blockOrder)
      ? blockOrder.map((id) => blocks.find((b) => b.number === id)!)
      : blocks;
  return groups.map((group, i) => ({ ...group, label: (custom ? "Blok " : "Moduł ") + (i + 1) }));
}
