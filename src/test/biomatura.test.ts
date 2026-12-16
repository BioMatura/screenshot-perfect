import { describe, expect, it } from "vitest";

import { DEMO_FILE, SAMPLE_JSON } from "@/lib/demo";
import {
  computeStats,
  weekOf,
  dueEntries,
  errorEntries,
  itemKey,
  mergeLessons,
  nextProgress,
  prune,
} from "@/lib/logic";
import { emptyData, type AppData, type ItemProgress, type Lesson } from "@/lib/types";
import { parseBackup, parseImport } from "@/lib/validate";

const demo = DEMO_FILE.lessons[0] as Lesson;

describe("powtórki", () => {
  it("poprawna odpowiedź wraca po 1, 3, 7, 14 i 30 dniach", () => {
    let p: ItemProgress | undefined;
    let day = "2027-01-01";
    const gaps: number[] = [];
    for (let i = 0; i < 6; i++) {
      p = nextProgress(p, true, day);
      gaps.push(Math.round((Date.parse(p.due) - Date.parse(day)) / 86_400_000));
      day = p.due;
    }
    expect(gaps).toEqual([1, 3, 7, 14, 30, 30]);
  });

  it("błędna odpowiedź trafia do powtórek od razu i na listę błędów", () => {
    const key = itemKey(demo.id, "q1");
    const data: AppData = {
      ...emptyData(),
      lessons: [demo],
      progress: { [key]: nextProgress(undefined, false, "2027-01-01") },
    };
    expect(dueEntries(data, "2027-01-01").map((e) => e.item.id)).toEqual(["q1"]);
    expect(errorEntries(data).map((e) => e.item.id)).toEqual(["q1"]);
  });

  it("poprawnie rozwiązane ćwiczenie nie pojawia się w powtórkach przed terminem", () => {
    const key = itemKey(demo.id, "q1");
    const data: AppData = {
      ...emptyData(),
      lessons: [demo],
      progress: { [key]: nextProgress(undefined, true, "2027-01-01") },
    };
    expect(dueEntries(data, "2027-01-01")).toHaveLength(0);
    expect(dueEntries(data, "2027-01-02")).toHaveLength(1);
  });
});

describe("import", () => {
  it("przykładowy plik przechodzi walidację", () => {
    const res = parseImport(SAMPLE_JSON);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.lessons[0]).toEqual(demo);
  });

  it("odrzuca błędny JSON, złą wersję i pytanie bez wyjaśnienia", () => {
    expect(parseImport("{ nie json").ok).toBe(false);
    expect(parseImport(JSON.stringify({ schemaVersion: 2, lessons: [demo] })).ok).toBe(false);
    const broken = {
      schemaVersion: 1,
      lessons: [{ ...demo, quiz: [{ id: "x", question: "?", options: ["a", "b"], correct: [5] }] }],
    };
    const res = parseImport(JSON.stringify(broken));
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.errors.join("\n")).toMatch(/correct[\s\S]*explanation/);
  });

  it("odrzuca powtórzone identyfikatory w lekcji", () => {
    const dup = {
      schemaVersion: 1,
      lessons: [{ ...demo, flashcards: [...demo.flashcards, { id: "f1", front: "a", back: "b" }] }],
    };
    expect(parseImport(JSON.stringify(dup)).ok).toBe(false);
  });

  it("zastąpienie lekcji zachowuje postępy ćwiczeń o tych samych identyfikatorach", () => {
    const updated: Lesson = {
      ...demo,
      topic: "Nowy tytuł",
      flashcards: demo.flashcards.filter((f) => f.id !== "f4"),
    };
    const data: AppData = {
      ...emptyData(),
      lessons: [demo],
      progress: {
        [itemKey(demo.id, "f1")]: nextProgress(undefined, true, "2027-01-01"),
        [itemKey(demo.id, "f4")]: nextProgress(undefined, true, "2027-01-01"),
      },
    };
    const next = prune({ ...data, lessons: mergeLessons(data.lessons, [updated], "replace") });
    expect(next.lessons[0]?.topic).toBe("Nowy tytuł");
    expect(Object.keys(next.progress)).toEqual([itemKey(demo.id, "f1")]);
  });

  it("dołączanie dodaje nowe fiszki do istniejącej lekcji bez usuwania starych", () => {
    const extra: Lesson = {
      ...demo,
      quiz: [],
      flashcards: [{ id: "f9", front: "nowa", back: "odp" }],
    };
    const merged = mergeLessons([demo], [extra], "merge")[0];
    expect(merged?.flashcards.map((f) => f.id)).toEqual(["f1", "f2", "f3", "f4", "f9"]);
    expect(merged?.quiz).toHaveLength(demo.quiz.length);
  });
});

describe("postępy i kopia zapasowa", () => {
  it("bez odpowiedzi nie pokazuje żadnych wyników", () => {
    const s = computeStats({ ...emptyData(), lessons: [demo] }, "2027-01-01");
    expect(s.accuracy).toBeNull();
    expect(s.flashMastered).toBe(0);
    expect(s.reqMastered).toBe(0);
    expect(s.reqTotal).toBe(3);
    expect(s.streak).toBe(0);
  });

  it("kopia zapasowa odtwarza lekcje i postępy", () => {
    const data: AppData = {
      ...emptyData(),
      lessons: [demo],
      progress: {
        [itemKey(demo.id, "z1")]: nextProgress(undefined, false, "2027-01-01", {
          points: 1,
          maxPoints: 2,
        }),
      },
      masteredReqs: { [itemKey(demo.id, "w1")]: true },
      studyDays: ["2027-01-01"],
    };
    const res = parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data }));
    expect(res.ok && res.data).toEqual(data);
    expect(parseBackup(SAMPLE_JSON).ok).toBe(false);
  });
});

describe("bezpieczeństwo importu i sesji", () => {
  it("odrzuca niekompletną kopię i niemożliwą datę", () => {
    for (const data of [{ lessons: [] }, { ...emptyData(), studyDays: ["2027-02-29"] }]) {
      expect(
        parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data })).ok,
      ).toBe(false);
    }
  });
  it("uzupełnienie może odwołać się do istniejącego wymagania", () => {
    const file = JSON.stringify({
      schemaVersion: 1,
      lessons: [
        {
          id: demo.id,
          moduleNumber: 0,
          moduleTitle: demo.moduleTitle,
          topic: demo.topic,
          flashcards: [{ id: "nowa", front: "a", back: "b", requirementId: "w1" }],
        },
      ],
    });
    expect(parseImport(file).ok).toBe(false);
    expect(parseImport(file, [demo]).ok).toBe(true);
  });
  it("nie pozwala scalić identyfikatorów różnych typów", () => {
    const updated = { ...demo, flashcards: [{ id: "q1", front: "a", back: "b" }], quiz: [] };
    const merged = mergeLessons([demo], [updated], "merge");
    expect(parseImport(JSON.stringify({ schemaVersion: 1, lessons: merged })).ok).toBe(false);
  });
  it("zachowuje oryginalną skalę punktową i planuje następną rundę memory", () => {
    const data = {
      ...emptyData(),
      lessons: [demo],
      progress: {
        [itemKey(demo.id, "m1")]: nextProgress(undefined, true, "2027-02-01"),
        [itemKey(demo.id, "z1")]: nextProgress(undefined, true, "2027-02-01", {
          points: 3,
          maxPoints: 3,
        }),
      },
    };
    expect(computeStats(data, "2027-02-02").examMax).toBe(3);
    expect(dueEntries(data, "2027-02-02").map((e) => e.type)).toContain("memory");
  });
});

describe("planer", () => {
  it("pokazuje od poniedziałku do niedzieli również na przełomie roku", () => {
    expect(weekOf("2027-01-03")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });
  const task = { id: "a", day: "2026-12-16", text: "Fiszki", done: true };
  const restore = (tasks: unknown) =>
    parseBackup(
      JSON.stringify({
        kind: "biomatura-backup",
        schemaVersion: 1,
        data: { ...emptyData(), tasks },
      }),
    );
  it("odtwarza zadania i starsze kopie", () => {
    const result = restore([task]);
    expect(result.ok && result.data.tasks).toEqual([task]);
    expect(restore(undefined).ok).toBe(true);
  });
  it("odrzuca nieprawidłowe wpisy", () => {
    for (const bad of [
      [task, task],
      [{ ...task, day: "2027-02-29" }],
      [{ ...task, text: " " }],
      [{ ...task, done: 1 }],
    ])
      expect(restore(bad).ok).toBe(false);
  });
});

describe("układ startowy", () => {
  const restore = (hiddenHome: unknown) => {
    const data = emptyData();
    return parseBackup(
      JSON.stringify({
        kind: "biomatura-backup",
        schemaVersion: 1,
        data: { ...data, settings: { ...data.settings, hiddenHome } },
      }),
    );
  };
  it("przywraca widoczność i obsługuje stare kopie", () => {
    const result = restore(["planner", "guide"]);
    expect(result.ok && result.data.settings.hiddenHome).toEqual(["planner", "guide"]);
    expect(restore(undefined).ok).toBe(true);
  });
  it("zachowuje układ ze starszej kopii po przeniesieniu wyglądu do menu", () => {
    const result = restore(["theme", "planner", "appearance"]);
    expect(result.ok && result.data.settings.hiddenHome).toEqual(["planner"]);
  });
  it("nie pozwala ukryć edytora ani ustawień w kopii", () => {
    for (const bad of [["layout"], ["settings"], ["guide", "guide"], "videos"])
      expect(restore(bad).ok).toBe(false);
  });
});
