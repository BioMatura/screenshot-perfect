import { bookTopics, bookChecks } from "@/lib/textbook";
import { blocks, studyPlan } from "@/lib/studyPlan";
import { filmsForTopics, videos } from "@/lib/videos";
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

describe("Dwa układy planu", () => {
  const settings = emptyData().settings;
  it("zachowuje moduły i kolejność BIOPoli", () => {
    const plan = studyPlan({ ...settings, studyMode: "biopola" });
    expect(plan.map((b) => b.title)).toEqual(modules);
    expect(plan.flatMap((b) => b.topics.map((t) => t.title))).toEqual(sections.map((s) => s.title));
  });
  it("pokazuje każdy punkt jeden raz i łączy filmy bez powtórzeń", () => {
    const plan = studyPlan({ ...settings, studyMode: "biolca" });
    const topics = plan.flatMap((b) => b.topics);
    expect(topics.flatMap((t) => t.items.map((i) => i.id)).sort()).toEqual(
      checklist.map((i) => i.id).sort(),
    );
    expect(topics.find((t) => t.title === "Genetyka molekularna")?.ids).toEqual([29, 30, 31]);
    for (const t of topics) {
      const ids = filmsForTopics(t.ids).map((v) => v.id);
      expect(ids.sort()).toEqual(
        videos
          .filter((v) => v.topics.some((id) => t.ids.includes(id)))
          .map((v) => v.id)
          .sort(),
      );
    }
  });
  it("przywraca własną kolejność i odrzuca zduplikowane bloki w kopii", () => {
    const order = blocks.map((b) => b.number).reverse();
    const data = {
      ...emptyData(),
      settings: { ...settings, studyMode: "biolca" as const, blockOrder: order },
    };
    const read = () =>
      parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data }));
    expect(read()).toEqual({ ok: true, data });
    expect(studyPlan(data.settings).map((b) => b.number)).toEqual(order);
    order[0] = order[1]!;
    expect(read().ok).toBe(false);
  });
});

describe("Podręczniki", () => {
  it("domyślnie pokazuje 27 rozdziałów i 169 kolejnych tematów", () => {
    expect(studyPlan(emptyData().settings)).toHaveLength(27);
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
