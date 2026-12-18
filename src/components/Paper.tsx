import { PaperVisual } from "./PaperVisual";
import { Modal } from "./ui-kit";
import { Bookmark, LayoutGrid, ChevronLeft, ChevronRight, Clock3, Check } from "lucide-react";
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
              <PaperVisual index={i} />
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
  const [map, setMap] = useState(false);
  const flags = p?.flagged ?? [];
  const marked = flags.includes(i);
  const done = questions.map((_, j) => (writing ? !!p?.answers[j]?.trim() : p?.scores[j] !== -1));
  const count = done.filter(Boolean).length;
  const nextBlank = done.findIndex((v, j) => !v && j > i);
  const blank = nextBlank < 0 ? done.indexOf(false) : nextBlank;
  function go(index: number) {
    setMap(false);

    if (p) savePaper({ ...p, index });
    window.scrollTo(0, 0);
  }
  return (
    <div className={active ? "flex flex-col gap-3" : "stack"}>
      <div className="flex items-center justify-between gap-2">
        <Link to="/lekcje" className="plain">
          <ChevronLeft size={17} />
          Lekcje
        </Link>
        {active && (
          <h1 className="sr-only">{writing ? "Arkusz treningowy" : "Sprawdź odpowiedzi"}</h1>
        )}
        {writing && p ? (
          <strong role="timer" className="flex gap-1.5 items-center text-base tabular-nums">
            <Clock3 size={16} />
            {displayTime(Math.max(0, p.end - now))}
          </strong>
        ) : grading ? (
          <span className="text-sm font-semibold">Ocenianie</span>
        ) : null}
      </div>
      {!active && <h1>Matura z biologii</h1>}
      {p && active ? (
        <>
          <div>
            <div className="flex justify-between items-center gap-1">
              <button
                className="plain text-base"
                aria-haspopup="dialog"
                onClick={() => setMap(true)}
              >
                <LayoutGrid size={18} />
                Zadanie {i + 1} z 30
              </button>
              <span className="text-xs text-muted-foreground tabular-nums">
                {writing ? "Odpowiedzi" : "Oceniono"} · {count}/30
              </span>
            </div>
            <div className="bg-secondary h-1 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: (count / 30) * 100 + "%" }}
              />
            </div>
          </div>
          <Modal
            open={map}
            onClose={() => setMap(false)}
            focusDialogOnOpen
            title="Spis zadań"
            description={
              writing
                ? "Zielone pola mają odpowiedź. Zakładka oznacza zadanie do sprawdzenia."
                : "Zielone pola oznaczają ocenione zadania."
            }
          >
            <div className="grid grid-cols-5 gap-1.5">
              {done.map((ok, j) => (
                <button
                  key={j}
                  aria-label={`Zadanie ${j + 1}${ok ? (writing ? ", z odpowiedzią" : ", ocenione") : ""}${flags.includes(j) ? ", zaznaczone" : ""}`}
                  aria-current={i === j ? "step" : undefined}
                  className={`min-h-11 relative rounded-xl border text-sm font-semibold aria-[current=step]:ring-2 aria-[current=step]:ring-primary ${ok ? "bg-primary text-primary-foreground" : "bg-background"}`}
                  onClick={() => go(j)}
                >
                  {j + 1}
                  {flags.includes(j) && (
                    <Bookmark className="absolute top-1 right-1" size={11} fill="currentColor" />
                  )}
                </button>
              ))}
            </div>
            {blank >= 0 && (
              <Button onClick={() => go(blank)}>
                {writing ? "Przejdź do pustego" : "Przejdź do nieocenionego"}
              </Button>
            )}
            <Button variant="outline" onClick={() => setMap(false)}>
              Zamknij
            </Button>
          </Modal>
          <Card className="p-3 sm:p-4 space-y-3">
            <div className="flex items-center justify-between -my-1">
              <h2 className="eyebrow">{group} · 2 pkt</h2>
              {writing && (
                <button
                  aria-pressed={marked}
                  className="flex items-center justify-end min-h-11 text-xs font-medium text-muted-foreground aria-pressed:text-review gap-1"
                  onClick={() =>
                    savePaper({
                      ...p,
                      flagged: marked ? flags.filter((n) => n !== i) : [...flags, i],
                    })
                  }
                >
                  <Bookmark size={16} fill={marked ? "currentColor" : "none"} />
                  {marked ? "Zaznaczono" : "Wróć później"}
                </button>
              )}
            </div>
            <PaperVisual key={`visual-${i}`} index={i} />
            <p className="leading-relaxed text-[0.975rem]">{prompt}</p>
            {writing ? (
              <textarea
                key={i}
                rows={3}
                className="field bg-background min-h-24 max-h-60 resize-y [field-sizing:content] leading-normal"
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
          <div className="sticky bottom-0 bg-background grid grid-cols-2 gap-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <Button variant="outline" disabled={!i} onClick={() => go(i - 1)}>
              <ChevronLeft size={16} />
              Poprzednie
            </Button>
            {i === 29 ? (
              <Button onClick={() => setMap(true)}>Spis zadań</Button>
            ) : (
              <Button onClick={() => go(i + 1)}>
                Następne
                <ChevronRight size={16} />
              </Button>
            )}
          </div>
          {writing ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex gap-1 items-center text-muted-foreground">
                  <Check size={14} />
                  Autozapis lokalny
                </span>
                <button
                  className="min-h-11 font-semibold underline underline-offset-4"
                  onClick={() => {
                    const message = [
                      count < 30
                        ? "Bez odpowiedzi: " + (30 - count) + ". Puste zadania otrzymają 0 pkt."
                        : "",
                      flags.length ? "Do sprawdzenia: " + flags.length + "." : "",
                      "Zakończyć pisanie? Odpowiedzi nie będzie można zmienić.",
                    ]
                      .filter(Boolean)
                      .join(" ");
                    if (confirm(message)) {
                      savePaper(closePaper(p));
                      window.scrollTo(0, 0);
                    }
                  }}
                >
                  Zakończ arkusz
                </button>
              </div>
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
                    <PaperVisual index={j} />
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
            samodzielnie przyznajesz punkty według klucza. Czas biegnie także po wyjściu z arkusza.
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
