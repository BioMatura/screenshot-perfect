import { bookTopics, bookChecks, textbook } from "@/lib/textbook";

import { filmsForTopics } from "@/lib/videos";
import { sections, checklist } from "@/lib/checklist";
import { describe, expect, it } from "vitest";
import { modules } from "@/lib/plan";
import { emptyData } from "@/lib/types";
import { prune } from "@/lib/logic";
import { parseBackup } from "@/lib/validate";

describe("Plan BIOPoli", () => {
  it("ma unikalne klucze i odsyła do biologii rozszerzonej w podstawie programowej", () => {
    expect(new Set(checklist.map((g) => g.id)).size).toBe(checklist.length);
    expect([...new Set(sections.map((g) => g.module))]).toEqual(modules.map((_, i) => i + 1));
    expect(sections.every((s) => s.curriculumPage >= 248 && s.curriculumPage <= 267)).toBe(true);
  });
  it("zachowuje zaznaczenia bez lekcji i sprawdza ich format w kopii", () => {
    const data = { ...emptyData(), planDone: { "3d": true as const, "bp-21-1": true as const } };
    const read = (value: unknown) =>
      parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data: value }));
    expect(read(prune(data))).toEqual({ ok: true, data });
    expect(read({ ...data, planDone: { "3d": "false" } }).ok).toBe(false);
  });
});

it("zachowuje identyfikatory zaznaczeń we wszystkich działach", () => {
  expect(sections).toHaveLength(55);
  expect(checklist).toHaveLength(332);
  expect(checklist.every((g) => g.id.startsWith("bp-"))).toBe(true);
  sections.forEach((s, i) =>
    s.items.forEach((item, j) => expect(item.id).toBe(`bp-${i + 1}-${j + 1}`)),
  );
});

describe("Starsze kopie", () => {
  const settings = emptyData().settings;
  it("przywraca własną kolejność i odrzuca zduplikowane bloki w kopii", () => {
    const order = [18, 17, 16, 15, 14, 13, 12, 11];
    const data = {
      ...emptyData(),
      settings: { ...settings, studyMode: "biolca" as const, blockOrder: order },
    };
    const read = () =>
      parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data }));
    expect(read()).toEqual({ ok: true, data });

    order[0] = order[1]!;
    expect(read().ok).toBe(false);
  });
});

describe("Podręczniki", () => {
  it("domyślnie pokazuje 27 rozdziałów i 169 kolejnych tematów", () => {
    expect(textbook).toHaveLength(27);
    expect([1, 2, 3, 4].map((g) => bookTopics.filter((t) => t.grade === g).length)).toEqual([
      24, 51, 54, 40,
    ]);
    expect(new Set(bookChecks.map((t) => t.id)).size).toBe(169);
    expect(bookTopics.find((t) => t.num === 10404)?.title).toContain("fotosynteza");
    expect(bookTopics.find((t) => t.num === 10405)?.title).toContain("chemosynteza");
  });
  it("zachowuje każde wymaganie raz i odsyła do istniejących filmów", () => {
    expect(bookTopics.flatMap((t) => t.related.map((i) => i.id)).sort()).toEqual(
      checklist.map((i) => i.id).sort(),
    );
    for (const t of bookTopics)
      expect(
        filmsForTopics(t.ids)
          .map((v) => v.id)
          .sort(),
      ).toEqual([...t.filmIds].sort());
  });
  it("odtwarza klasę i niezależne postępy z kopii", () => {
    const data = emptyData();
    data.settings = { ...data.settings, grade: 3, studyMode: "book" };
    data.planDone = { "bp-21-1": true, "book-10404": true };
    expect(
      parseBackup(
        JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data: prune(data) }),
      ),
    ).toEqual({ ok: true, data });
  });
});
it("każdy temat otwiera film, a lekcje Ani mają pierwszeństwo", () => {
  for (const t of bookTopics) {
    const films = filmsForTopics(t.ids);
    expect(films[0]?.kind, t.title).toBe("Lekcja");
    if (films.some((f) => !f.author && f.kind === "Lekcja"))
      expect(films[0]?.author, t.title).toBeUndefined();
  }
});
it("poleca najwyżej dwie lekcje i zachowuje dostęp do starszych notatek", () => {
  for (const t of bookTopics) {
    const list = filmsForTopics(t.ids);
    expect(list.length).toBeLessThanOrEqual(2);
    expect(list.every((v) => v.kind === "Lekcja")).toBe(true);
    expect(filmsForTopics(t.ids, undefined, true).map((f) => f.id)).toEqual([
      ...t.filmIds,
      ...t.archived,
    ]);
  }
  expect(filmsForTopics([10404]).map((f) => f.id)).toEqual(["Jesyr2s6f90", "o-jVkZ2SBGs"]);
  expect(filmsForTopics([10404], undefined, true).some((f) => f.id === "gOGjR-r-yiA")).toBe(true);
});
it("wybiera różne fragmenty tej samej lekcji bez zmiany oryginału", () => {
  const [chem] = filmsForTopics([10405]),
    [ferm] = filmsForTopics([10407]);
  expect(chem?.id).toBe(ferm?.id);
  expect(chem?.start).toBe(890);
  expect(ferm?.end).toBe(890);
  expect(ferm?.start).toBe(0);
});
