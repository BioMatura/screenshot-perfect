import { describe, it, expect } from "vitest";
import { nextFlashcard, nextProgress } from "../lib/logic";
import { newPaper, closePaper, questions } from "../lib/paper";
import { emptyData } from "../lib/types";
import { advance, freshFocus } from "../lib/focus";
import { parseBackup } from "../lib/validate";
const restore = (data: unknown) =>
  parseBackup(JSON.stringify({ kind: "biomatura-backup", schemaVersion: 1, data }));
describe("Nauka i arkusz", () => {
  it("stosuje FSRS, zachowuje termin przy wcześniejszej nauce, po błędzie wraca dziś", () => {
    const day = "2026-12-18";
    const a = nextFlashcard(undefined, true, day);
    expect(a.memory?.reps).toBe(1);
    expect(a.due > day).toBe(true);
    expect(nextFlashcard(a, true, day).due).toBe(a.due);
    const b = nextFlashcard(a, true, a.due);
    expect(b.memory?.reps).toBe(2);
    expect(b.memory!.stability).toBeGreaterThan(a.memory!.stability);
    const c = nextFlashcard(b, false, b.due);
    expect(c.due).toBe(b.due);
    expect(nextFlashcard(c, true, c.due).due > c.due).toBe(true);
    expect(nextFlashcard(nextProgress(undefined, true, day), true, day).due).toBe("2026-12-19");
  });
  it("zachowuje pamięć fiszki, temat sesji i odpowiedzi w kopii", () => {
    const f = advance({ ...freshFocus(), topic: 10101 }, "start", 100);
    const focus = advance(f, "expire", 2000000);
    expect(focus.garden[0]?.topic).toBe(10101);
    const data = {
      ...emptyData(),
      paper: newPaper(100),
      focus,
      progress: { test: nextFlashcard(undefined, true, "2026-12-18") },
    };
    expect(restore(data)).toEqual({ ok: true, data });
    expect(restore({ ...data, paper: { ...data.paper, index: 30 } }).ok).toBe(false);
    expect(restore({ ...data, progress: { test: { ...data.progress.test, memory: {} } } }).ok).toBe(
      false,
    );
  });
  it("arkusz obejmuje 30 zadań, blokuje puste odpowiedzi przy ocenianiu", () => {
    const p = newPaper(1000);
    expect(questions.length).toBe(30);
    expect(p.end - 1000).toBe(180 * 60000);
    expect(closePaper(p).phase).toBe("result");
    p.answers[4] = "Próba";
    const g = closePaper(p);
    expect(g.index).toBe(4);
    expect(g.scores[4]).toBe(-1);
    expect(g.scores[0]).toBe(0);
  });
});
