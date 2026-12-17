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
