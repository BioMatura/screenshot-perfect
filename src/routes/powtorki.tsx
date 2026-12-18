import { Mistakes } from "@/components/Mistakes";
import { Emoji } from "@/components/Emoji";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Card, buttonClass } from "@/components/ui-kit";
import { useAppData } from "@/lib/store";
import { todayStr, dueEntries, errorEntries, upcomingCount } from "@/lib/logic";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/powtorki")({
  component: Reviews,
  head: () => pageHead("/powtorki"),
});
function Reviews() {
  const { data } = useAppData(),
    today = todayStr(),
    due = dueEntries(data, today),
    errors = errorEntries(data);
  return (
    <div className="stack">
      <h1>
        <Emoji>🧠</Emoji> Powtórki
      </h1>
      <Card className="space-y-4">
        <div data-guide="reviews" className="row text-question">
          <Emoji>📅</Emoji>
          <h2>Na dziś · {due.length}</h2>
        </div>
        {due.length ? (
          <>
            <ul className="divide-y">
              {[...new Set(due.map((e) => e.lesson))].map((l) => (
                <li className="row justify-between py-3" key={l.id}>
                  {l.topic}
                  <b className="shrink-0 rounded-lg bg-question/10 text-question px-2 py-1 tabular-nums">
                    {due.filter((e) => e.lesson === l).length}
                  </b>
                </li>
              ))}
            </ul>
            <Link
              to="/cwiczenia"
              search={{ id: "", mode: "today" }}
              className={buttonClass("primary", "lg", "w-full")}
            >
              Rozpocznij powtórkę
            </Link>
          </>
        ) : (
          <>
            <p>Na dziś wszystko gotowe.</p>
            <Link className="plain" to="/lekcje">
              Przejdź do lekcji
            </Link>
          </>
        )}
        {errors.length > 0 && (
          <Link
            to="/cwiczenia"
            search={{ id: "", mode: "errors" }}
            className={buttonClass("outline", "lg", "w-full")}
          >
            Powtórz moje błędy ({errors.length})
          </Link>
        )}
      </Card>
      <Mistakes />
      <Card className="space-y-2">
        <h2 className="text-lg">W kolejnych 7 dniach · {upcomingCount(data, today, 7)}</h2>
        <p className="hint">
          Błędy i zadania bez pełnej punktacji wracają od razu. Fiszki korzystają z FSRS. Termin
          zależy od historii odpowiedzi. W pozostałych ćwiczeniach odstęp rośnie od 1 do 3, 7, 14 i
          30 dni. Wcześniejsza nauka nie przesuwa terminu.
        </p>
      </Card>
    </div>
  );
}
