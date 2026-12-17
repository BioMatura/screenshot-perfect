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
  it("domyślnie zachowuje moduły i kolejność BIOPoli", () => {
    const plan = studyPlan(settings);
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
