import { Emoji } from "@/components/Emoji";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Card, buttonClass } from "@/components/ui-kit";
import { useAppData } from "@/lib/store";
import { todayStr, dueEntries, errorEntries, upcomingCount } from "@/lib/logic";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/powtorki")({
  component: Reviews,
  head: () => pageHead("Powtórki", "Powtórz swoje błędy"),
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
        <div data-guide="reviews" className="row">
          <Emoji>📅</Emoji>
          <h2>Na dziś · {due.length}</h2>
        </div>
        {due.length ? (
          <>
            <ul className="space-y-2">
              {[...new Set(due.map((e) => e.lesson))].map((l) => (
                <li className="row justify-between" key={l.id}>
                  {l.topic}
                  <b>{due.filter((e) => e.lesson === l).length}</b>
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
      <Card className="space-y-2">
        <h2>W kolejnych 7 dniach · {upcomingCount(data, today, 7)}</h2>
        <p className="hint">
          Błędy i zadania bez pełnej punktacji wracają od razu. Po poprawnej odpowiedzi odstęp
          rośnie od 1 do 3, 7, 14 i 30 dni. Wcześniejsza nauka nie przesuwa terminu.
        </p>
      </Card>
    </div>
  );
}
