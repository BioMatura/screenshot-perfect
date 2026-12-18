import { textbook, byNumber } from "@/lib/textbook";
import { Disclosure } from "@/components/Reveal";
import { Emoji } from "@/components/Emoji";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, ProgressBar } from "@/components/ui-kit";
import { useAppData } from "@/lib/store";
import { todayStr, computeStats } from "@/lib/logic";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/postepy")({
  component: Stats,
  head: () => pageHead("/postepy"),
});
function Stats() {
  const { data } = useAppData(),
    s = computeStats(data, todayStr());
  const minutes = new Map<number, number>();
  for (const s of data.focus?.garden ?? []) {
    const key = s.topic && byNumber.has(s.topic) ? s.topic : 0;
    minutes.set(key, (minutes.get(key) ?? 0) + s.minutes);
  }
  return (
    <div className="stack">
      <div className="row justify-between">
        <h1>
          <Emoji>📊</Emoji> Postępy
        </h1>
        <Link to="/wymagania" className="plain text-sm">
          Wymagania
        </Link>
      </div>
      <details className="rounded-2xl bg-card border px-4">
        <summary className="py-3 font-semibold">
          Czas nauki · {[...minutes.values()].reduce((a, b) => a + b, 0)} min
        </summary>
        <p className="hint pb-3">Tylko ukończone sesje. Temat wybierzesz w zakładce Skupienie.</p>
        {textbook.map((g) => {
          const topics = g.topics.filter((t) => minutes.has(t.num));
          return (
            topics.length > 0 && (
              <details className="border-t py-3 text-sm" key={g.number}>
                <summary className="font-semibold">
                  {g.title} · {topics.reduce((sum, t) => sum + minutes.get(t.num)!, 0)} min
                </summary>
                {topics.map((t) => (
                  <p key={t.num} className="mt-2">
                    {t.title} · {minutes.get(t.num)} min
                  </p>
                ))}
              </details>
            )
          );
        })}
        {minutes.has(0) && (
          <p className="border-t py-3 text-sm">Bez tematu · {minutes.get(0)} min</p>
        )}
      </details>
      {data.paper?.phase === "result" && (
        <Link
          className="tile font-semibold text-sm"
          to="/cwiczenia"
          search={{ id: "", mode: "paper" }}
        >
          Arkusz Biolca · {data.paper.scores.reduce((a, b) => a + b, 0)}/60 pkt →
        </Link>
      )}
      <Card className="space-y-3">
        <h2>Wymagania z lekcji</h2>
        {s.reqTotal ? (
          <>
            <b>
              {s.reqMastered} / {s.reqTotal} · {Math.round((100 * s.reqMastered) / s.reqTotal)}%
            </b>
            <ProgressBar label="Wymagania" value={s.reqMastered} max={s.reqTotal} />
          </>
        ) : (
          <p>Brak wymagań.</p>
        )}
        <p className="hint">
          Wyniki obejmują tylko dostępne lekcje
          {data.lessons.some((l) => l.demo) ? " wraz z demonstracyjną" : ""}. Pełny zakres matury
          może być szerszy.
        </p>
      </Card>
      <div className="grid grid-cols-2 gap-3">
        {[
          ["text-complete", "✅", "Ukończone lekcje", s.lessonsCompleted + " / " + s.lessonsTotal],
          [
            "text-question",
            "🎯",
            "Poprawne odpowiedzi",
            s.accuracy === null ? "—" : s.accuracy + "%",
          ],
          ["text-note", "🗂️", "Opanowane fiszki", s.flashMastered + " / " + s.flashTotal],
          ["text-review", "🔥", "Seria dni nauki", s.streak],
        ].map(([color, symbol, label, val]) => (
          <div data-guide="stats" key={label} className="rounded-2xl border bg-card p-3 sm:p-4">
            <div className="flex items-center justify-between gap-1">
              <strong className={`text-2xl tabular-nums ${color}`}>{val}</strong>
              <Emoji>{String(symbol)}</Emoji>
            </div>
            <p className="hint">{label}</p>
          </div>
        ))}
      </div>
      <p className="hint">
        Skuteczność obejmuje quiz, prawdę i fałsz, dopasowywanie oraz kolejność. Liczba prób:{" "}
        {s.attempts}. Serię budujesz, rozwiązując ćwiczenia.
      </p>
      {s.modules.length > 0 && <h2>Moduły</h2>}
      {s.modules.map((m) => (
        <Card key={m.key} className="space-y-2">
          <h3>
            {m.number} · {m.title}
          </h3>
          <p className="hint">
            Lekcje: {m.lessonsCompleted}/{m.lessonsTotal} · Wymagania: {m.reqMastered}/{m.reqTotal}
          </p>
          <ProgressBar
            label={m.reqTotal ? "Wymagania" : "Lekcje"}
            value={m.reqTotal ? m.reqMastered : m.lessonsCompleted}
            max={m.reqTotal || m.lessonsTotal}
          />
        </Card>
      ))}
      <h2>
        <Emoji>📝</Emoji> Zadania maturalne
      </h2>
      {s.exam.length ? (
        <Card>
          <strong>
            Ostatnie wyniki · {s.examPoints}/{s.examMax} pkt
          </strong>
          {s.exam.map((x) => (
            <Disclosure
              key={x.key}
              className="mt-4"
              label={
                <>
                  {x.topic} · {x.points}/{x.maxPoints} pkt
                </>
              }
            >
              <p className="hint">{x.prompt}</p>
            </Disclosure>
          ))}
        </Card>
      ) : (
        <p className="hint">Nie oceniono jeszcze żadnego zadania.</p>
      )}
    </div>
  );
}
