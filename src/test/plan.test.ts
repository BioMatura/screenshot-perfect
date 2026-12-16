import { describe, expect, it } from "vitest";
import { modules, plan } from "@/lib/plan";
import { emptyData } from "@/lib/types";
import { prune } from "@/lib/logic";
import { parseBackup } from "@/lib/validate";

describe("Plan BIOPoli", () => {
  it("ma unikalne klucze i odsyła do stron PDF we wszystkich modułach", () => {
    expect(new Set(plan.map((g) => g.id)).size).toBe(plan.length);
    expect([...new Set(plan.map((g) => g.module))]).toEqual(modules.map((_, i) => i + 1));
    expect(plan.every((g) => g.page >= 2 && g.page <= 21)).toBe(true);
  });
  it("zachowuje zaznaczenia bez lekcji i sprawdza ich format w kopii", () => {
    const data = { ...emptyData(), planDone: { "3d": true as const } };
    const read = (value: unknown) =>
      parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data: value }));
    expect(read(prune(data))).toEqual({ ok: true, data });
    expect(read({ ...data, planDone: { "3d": "false" } }).ok).toBe(false);
  });
});
