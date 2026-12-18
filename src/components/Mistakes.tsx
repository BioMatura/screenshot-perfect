import { PaperVisual } from "./PaperVisual";
import { questions } from "@/lib/paper";
import { savePaper } from "@/lib/store";
import { useState } from "react";
import { reviewable, itemKey } from "@/lib/logic";
import { useAppData } from "@/lib/store";
import { EXERCISE_LABELS, type Entry } from "@/lib/types";

function content(e: Entry) {
  switch (e.type) {
    case "flashcards":
      return [e.item.front, e.item.back];
    case "quiz":
      return [
        e.item.question,
        e.item.correct.map((i) => e.item.options[i]).join(" · ") + " — " + e.item.explanation,
      ];
    case "trueFalse":
      return [e.item.statement, (e.item.answer ? "Prawda. " : "Fałsz. ") + e.item.explanation];
    case "examTasks":
      return [e.item.prompt, e.item.modelAnswer + " " + e.item.explanation];
    case "ordering":
      return [e.item.title, e.item.steps.join(" → ")];
    case "matching":
      return [e.item.title, e.item.pairs.map((p) => p.left + " — " + p.right).join("\n")];
    case "memory":
      return [e.item.title, e.item.pairs.map((p) => p.term + " — " + p.definition).join("\n")];
  }
}
export function Mistakes() {
  const { data } = useAppData();
  const [fixed, setFixed] = useState(false);
  const paper = data.paper?.phase === "result" ? data.paper : undefined;
  const reviewed = paper?.reviewed ?? [];
  const missing = questions.map((_, i) => i).filter((i) => paper && paper.scores[i]! < 2);
  const paperRows = missing.filter((i) => reviewed.includes(i) === fixed);
  const all = reviewable(data).filter(({ p }) => p.attempts > p.correct);
  const rows = all
    .filter(({ p }) => (fixed ? p.last === "ok" : p.last === "bad"))
    .sort((a, b) => b.p.lastAt.localeCompare(a.p.lastAt));
  return (
    <details className="rounded-2xl border bg-card px-4">
      <summary className="font-semibold py-4">
        Zeszyt błędów ·{" "}
        {all.filter((x) => x.p.last === "bad").length +
          missing.filter((i) => !reviewed.includes(i)).length}{" "}
        do poprawy
      </summary>
      <div className="switcher grid-cols-2 text-sm mb-3">
        {["Do poprawy", "Poprawione"].map((x, i) => (
          <button key={x} aria-pressed={fixed === !!i} onClick={() => setFixed(!!i)}>
            {x}
          </button>
        ))}
      </div>
      {!rows.length && !paperRows.length && (
        <p className="hint pb-4">
          {fixed
            ? "Tutaj wrócą zadania poprawione po błędzie."
            : "Brak błędów do poprawy w ćwiczeniach."}
        </p>
      )}
      {rows.map(({ entry: e, p }) => {
        const [q, a] = content(e);
        return (
          <details key={itemKey(e.lesson.id, e.item.id)} className="border-t py-3 text-sm">
            <summary>
              <span className="text-xs text-muted-foreground">
                {EXERCISE_LABELS[e.type]} · {e.lesson.topic}
              </span>
              <strong className="block my-1">{q}</strong>
              <span className="text-xs">
                Błędy: {p.attempts - p.correct} · Ostatnia próba: {p.lastAt}
              </span>
            </summary>
            <p className="whitespace-pre-line mt-2 rounded-xl bg-secondary p-3">{a}</p>
          </details>
        );
      })}
      {paper &&
        paperRows.map((i) => {
          const [group, q, a, b] = questions[i]!;
          return (
            <details key={i} className="border-t py-3 text-sm">
              <summary>
                Arkusz · {i + 1}. {group} · {paper.scores[i]}/2 pkt
              </summary>
              <PaperVisual index={i} />
              <p className="my-3">{q}</p>
              <p className="whitespace-pre-wrap break-words mb-3">
                {paper.answers[i] || "Brak odpowiedzi"}
              </p>
              <p className="bg-secondary p-3 rounded-xl">
                {a} {b}
              </p>
              <button
                className="plain"
                onClick={() =>
                  savePaper({
                    ...paper,
                    reviewed: fixed ? reviewed.filter((n) => n !== i) : [...reviewed, i],
                  })
                }
              >
                {fixed ? "Przywróć do poprawy" : "Oznacz jako poprawione"}
              </button>
            </details>
          );
        })}
    </details>
  );
}
