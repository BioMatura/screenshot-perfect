import { sections, checklist } from "@/lib/checklist";
import { describe, expect, it } from "vitest";
import { modules } from "@/lib/plan";
import { emptyData } from "@/lib/types";
import { prune } from "@/lib/logic";
import { parseBackup } from "@/lib/validate";

describe("Plan BIOPoli", () => {
  it("ma unikalne klucze i odsyła do stron PDF we wszystkich modułach", () => {
    expect(new Set(checklist.map((g) => g.id)).size).toBe(checklist.length);
    expect([...new Set(sections.map((g) => g.module))]).toEqual(modules.map((_, i) => i + 1));
    expect(checklist.every((g) => g.page >= 2 && g.page <= 21)).toBe(true);
  });
  it("zachowuje zaznaczenia bez lekcji i sprawdza ich format w kopii", () => {
    const data = { ...emptyData(), planDone: { "3d": true as const, "bp-21-1": true as const } };
    const read = (value: unknown) =>
      parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data: value }));
    expect(read(prune(data))).toEqual({ ok: true, data });
    expect(read({ ...data, planDone: { "3d": "false" } }).ok).toBe(false);
  });
});

it("odwzorowuje kratki z każdej strony, niezależnie od starej samooceny", () => {
  expect(sections).toHaveLength(55);
  expect(checklist).toHaveLength(332);
  expect(checklist.every((g) => g.id.startsWith("bp-"))).toBe(true);
  expect(
    Array.from({ length: 20 }, (_, i) => checklist.filter((g) => g.page === i + 2).length),
  ).toEqual([17, 22, 17, 16, 18, 11, 17, 18, 9, 5, 23, 18, 18, 11, 23, 16, 22, 18, 17, 16]);
});
