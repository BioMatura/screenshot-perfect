import { it, expect } from "vitest";
import { lessonPrompt } from "@/lib/lessonPrompt";
import { videos, watchUrl } from "@/lib/videos";
import { parseImport } from "@/lib/validate";
import { sections } from "@/lib/checklist";
import { EXERCISE_TYPES } from "@/lib/types";
it("tworzy zgodny z importerem wzór dla każdego filmu i przypisanego działu", () => {
  const ids = new Set<string>();
  for (const film of videos)
    for (const topic of film.topics) {
      const text = lessonPrompt(film, topic);
      expect(text).toContain(watchUrl(film.id));
      const example = text.split("\n").find((l) => l.startsWith('{"schemaVersion"'));
      const result = parseImport(example ?? "");
      if (!result.ok) throw new Error(result.errors.join(", "));
      const lesson = result.lessons[0]!;
      expect(lesson.id.endsWith("-" + film.id)).toBe(true);
      expect(ids.has(lesson.id)).toBe(false);
      ids.add(lesson.id);
      expect(lesson.moduleNumber).toBe(sections[topic - 1]?.module ?? "Arkusze");
      expect(lesson.requirements.map((r) => r.id)).toEqual(
        sections[topic - 1]?.items.map((i) => i.id) ?? [],
      );
      for (const type of EXERCISE_TYPES) expect(lesson[type]).toHaveLength(1);
    }
});
