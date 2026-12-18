import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getData, savePaper, useAppData } from "@/lib/store";
import { questions, newPaper, closePaper } from "@/lib/paper";
import { Button, Card } from "./ui-kit";
import { displayTime } from "@/lib/focus";

function Key({ index }: { index: number }) {
  const [, , a, b] = questions[index]!;
  return (
    <div className="p-3 bg-secondary rounded-xl text-sm space-y-2">
      <strong>Przykładowa odpowiedź · po 1 pkt za element</strong>
      <p>1. {a}</p>
      <p>2. {b}</p>
    </div>
  );
}
function Bank() {
  const [filter, set] = useState("");
  return (
    <div className="stack">
      <select
        className="field"
        aria-label="Dział"
        value={filter}
        onChange={(e) => set(e.target.value)}
      >
        <option value="">Wszystkie działy</option>
        {[...new Set(questions.map((q) => q[0]))].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      {questions.map(
        ([group, prompt], i) =>
          (!filter || group === filter) && (
            <details key={i} className="tile">
              <summary className="font-semibold text-sm">
                {i + 1}. {group} · 2 pkt
              </summary>
              <p className="my-3">{prompt}</p>
              <details>
                <summary className="plain">Sprawdź rozwiązanie</summary>
                <Key index={i} />
              </details>
            </details>
          ),
      )}
    </div>
  );
}
export function Paper() {
  const {
    data: { paper: p },
  } = useAppData();
  const [now, setNow] = useState(Date.now);
  const [bank, toggle] = useState(false);
  const writing = p?.phase === "writing";
  useEffect(() => {
    if (!writing) return;
    function tick() {
      const t = Date.now();
      setNow(t);
      const current = getData().paper;
      if (current?.phase === "writing" && t >= current.end) savePaper(closePaper(current));
    }
    tick();
    const id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [writing]);
  const i = p?.index ?? 0;
  const [group, prompt] = questions[i]!;
  const score = p?.scores.reduce((a, b) => a + b, 0) ?? 0;
  const grading = p?.phase === "grading";
  const active = p && (writing || grading);
  function go(index: number) {
    if (p) savePaper({ ...p, index });
    window.scrollTo(0, 0);
  }
  return (
    <div className="stack">
      <div className="row justify-between">
        <Link to="/lekcje" className="plain">
          ← Lekcje
        </Link>
        {writing && p && (
          <strong role="timer" className="tabular-nums text-xl">
            {displayTime(Math.max(0, p.end - now))}
          </strong>
        )}
      </div>
      <h1>
        {writing ? "Arkusz treningowy" : grading ? "Sprawdź odpowiedzi" : "Matura z biologii"}
      </h1>
      {p && active ? (
        <>
          <div className="flex items-center justify-between gap-2">
            <select
              aria-label="Numer zadania"
              className="field max-w-48"
              value={i}
              onChange={(e) => go(+e.target.value)}
            >
              {questions.map((_, j) => (
                <option key={j} value={j}>
                  Zadanie {j + 1}
                  {(writing ? p.answers[j]?.trim() : p.scores[j] !== -1) ? " ✓" : ""}
                </option>
              ))}
            </select>
            <span className="hint">
              {writing ? "Odpowiedzi" : "Oceniono"} ·{" "}
              {writing
                ? p.answers.filter((a) => a.trim()).length
                : p.scores.filter((n) => n >= 0).length}
              /30
            </span>
          </div>
          <Card className="space-y-3">
            <p className="eyebrow">{group} · 2 pkt</p>
            <p>{prompt}</p>
            {writing ? (
              <textarea
                className="field min-h-40"
                aria-label="Twoja odpowiedź"
                placeholder="Wpisz odpowiedź…"
                value={p.answers[i]}
                onChange={(e) => {
                  if (Date.now() >= p.end) {
                    savePaper(closePaper(p));
                    return;
                  }
                  const answers = p.answers.slice();
                  answers[i] = e.target.value;
                  savePaper({ ...p, answers });
                }}
              />
            ) : (
              <>
                <p className="whitespace-pre-wrap break-words border-l-2 pl-3">
                  {p.answers[i] || "Brak odpowiedzi · 0 pkt"}
                </p>
                <Key index={i} />
                {p.answers[i]?.trim() && (
                  <div className="switcher grid-cols-3">
                    {[0, 1, 2].map((n) => (
                      <button
                        key={n}
                        aria-pressed={p.scores[i] === n}
                        onClick={() => {
                          const scores = p.scores.slice();
                          scores[i] = n;
                          savePaper({ ...p, scores });
                        }}
                      >
                        {n} pkt
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </Card>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" disabled={!i} onClick={() => go(i - 1)}>
              Poprzednie
            </Button>
            <Button disabled={i === 29} onClick={() => go(i + 1)}>
              Następne
            </Button>
          </div>
          {writing ? (
            <>
              <p className="hint">
                Odpowiedzi zapisują się na urządzeniu. Czas biegnie też po wyjściu.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  if (
                    confirm(
                      "Zakończyć pisanie? Nie będzie można już zmienić odpowiedzi. Puste zadania otrzymają 0 pkt.",
                    )
                  )
                    savePaper(closePaper(p));
                }}
              >
                Zakończ arkusz
              </Button>
            </>
          ) : (
            <Button
              onClick={() =>
                p.scores.includes(-1)
                  ? go(p.scores.indexOf(-1))
                  : savePaper({ ...p, phase: "result" })
              }
            >
              {p.scores.includes(-1) ? "Przejdź do nieocenionego" : "Pokaż wynik"}
            </Button>
          )}
        </>
      ) : (
        <>
          {p && (
            <Card className="space-y-3">
              <h2>
                Wynik · {score}/60 pkt ({Math.round((score * 100) / 60)}%)
              </h2>
              <p className="hint">Punkty przyznane samodzielnie</p>
              <details>
                <summary className="font-semibold">Odpowiedzi i punktacja</summary>
                {questions.map(([g, q], j) => (
                  <details className="border-t py-3 mt-2 text-sm" key={j}>
                    <summary>
                      {j + 1}. {g} · {p.scores[j]}/2 pkt
                    </summary>
                    <p>{q}</p>
                    <p className="my-3 whitespace-pre-wrap break-words">
                      {p.answers[j] || "Brak odpowiedzi"}
                    </p>
                    <Key index={j} />
                  </details>
                ))}
              </details>
            </Card>
          )}
          <p>30 autorskich zadań otwartych Biolca · 60 pkt · 180 min</p>
          <p className="hint">
            To zestaw treningowy. Bank i symulacja zawierają te same zadania. Po zakończeniu
            samodzielnie przyznajesz punkty według klucza.
          </p>
          <Button
            onClick={() => {
              if (
                !p ||
                confirm(
                  "Nowa próba zastąpi poprzednie odpowiedzi, wynik i wpisy z tego arkusza w zeszycie błędów. Kontynuować?",
                )
              ) {
                setNow(Date.now());
                savePaper(newPaper(Date.now()));
                toggle(false);
              }
            }}
          >
            {p ? "Nowa próba" : "Rozpocznij symulację"}
          </Button>
          <Button variant="outline" aria-expanded={bank} onClick={() => toggle(!bank)}>
            {bank ? "Zwiń bank zadań" : "Bank zadań według działu"}
          </Button>
          {bank && <Bank />}
        </>
      )}
    </div>
  );
}
