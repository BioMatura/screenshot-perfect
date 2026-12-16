import { describe, expect, it } from "vitest";
import { filmAuthor, videos, filmsFor, watchUrl } from "@/lib/videos";
import { sections } from "@/lib/checklist";
import { modules } from "@/lib/plan";
import { emptyData } from "@/lib/types";
import { prune } from "@/lib/logic";
import { parseBackup } from "@/lib/validate";
describe("Katalog nagrań", () => {
  it("pokazuje nazwy kanałów z YouTube", () => {
    expect(filmAuthor(videos.find((v) => v.id === "Jesyr2s6f90")!)).toBe("aniodbiologii");
    expect(filmAuthor(videos.find((v) => v.id === "j2YPwUX_OBM")!)).toBe("Pi-stacja Biologia");
  });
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

describe("Kolejność materiałów", () => {
  it("każdy dział rozpoczyna lekcja, z pierwszeństwem dla Ani", () => {
    sections.forEach((_, i) => {
      const films = filmsFor(i + 1);
      expect(films[0]?.kind).toBe("Lekcja");
      if (films.some((v) => !v.author && v.kind === "Lekcja"))
        expect(films[0]?.author).toBeUndefined();
      const extra = films.findIndex((v) => v.kind !== "Lekcja");
      if (extra >= 0) expect(films.slice(extra).some((v) => v.kind === "Lekcja")).toBe(false);
    });
  });
  it("pokazuje lekcje o oddychaniu przed dodatkami i kieruje do właściwego rozdziału", () => {
    expect(filmsFor(49)[0]?.id).toBe("jpf1DcrX97U");
    expect(
      filmsFor(49)
        .filter((v) => v.title.includes("E-papierosy"))
        .map((v) => v.kind),
    ).toEqual(["Dodatek", "Dodatek"]);
    expect(watchUrl("f9KUOrnwTNg")).toContain("&t=2545s");
  });
});
