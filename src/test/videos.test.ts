import { describe, expect, it } from "vitest";
import { videos, filmsFor, watchUrl } from "@/lib/videos";
import { sections } from "@/lib/checklist";
import { modules } from "@/lib/plan";
import { emptyData } from "@/lib/types";
import { prune } from "@/lib/logic";
import { parseBackup } from "@/lib/validate";
describe("Katalog nagrań", () => {
  it("ma unikalne filmy, poprawne działy i obejmuje wszystkie moduły", () => {
    expect(new Set(videos.map((v) => v.id)).size).toBe(videos.length);
    const covered = new Set<number>();
    for (const v of videos) {
      expect(v.id).toMatch(/^[\w-]{11}$/);
      expect(v.topics.length).toBeGreaterThan(0);
      for (const t of v.topics) {
        if (t === 0) {
          expect(v.kind).toBe("Zadania");
          continue;
        }
        expect(sections[t - 1]).toBeDefined();
        covered.add(sections[t - 1]!.module);
      }
    }
    expect(covered.size).toBe(modules.length);
  });
  it("łączy fazę jasną z fotosyntezą", () => {
    expect(filmsFor(21).map((v) => watchUrl(v.id))).toContain(
      "https://www.youtube.com/watch?v=Jesyr2s6f90",
    );
  });
  it("zachowuje notatki w kopii i odrzuca zły typ", () => {
    const data = { ...emptyData(), videoNotes: { Jesyr2s6f90: "Faza jasna" } };
    const read = (data: unknown) =>
      parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data }));
    expect(read(prune(data))).toEqual({ ok: true, data });
    expect(read({ ...data, videoNotes: { Jesyr2s6f90: 3 } }).ok).toBe(false);
  });
});
