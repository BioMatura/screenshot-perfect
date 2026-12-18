import { Emoji } from "@/components/Emoji";
import { Search } from "lucide-react";
import { StudyNav } from "@/components/study-nav";
import { useViewState } from "@/lib/view-state";
import { Link, createFileRoute } from "@tanstack/react-router";

import { Catalog, ImportLink } from "@/components/catalog";
import { useAppData } from "@/lib/store";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/lekcje")({
  component: Lessons,
  head: () => pageHead("/lekcje"),
});
function Lessons() {
  const { data } = useAppData();
  const [query, set] = useViewState("query", "");
  const lessons = data.lessons.filter((l) =>
    [l.moduleNumber, l.moduleTitle, l.topic, ...l.requirements.map((r) => r.text)]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="stack">
      <StudyNav />
      <h1>
        <Emoji>📚</Emoji> Lekcje
      </h1>
      <div className="relative">
        <Search
          size={17}
          aria-hidden
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground"
        />{" "}
        <input
          className="field pl-9"
          type="search"
          aria-label="Szukaj lekcji"
          placeholder="Szukaj lekcji lub modułu…"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <details className="tile" data-guide="exam">
        <summary className="font-semibold">Matura i schematy</summary>
        <Link className="plain border-b mt-2" to="/cwiczenia" search={{ id: "", mode: "paper" }}>
          {data.paper?.phase === "writing"
            ? "Wróć do arkusza"
            : data.paper?.phase === "grading"
              ? "Dokończ ocenianie"
              : "Bank zadań i symulacja matury"}{" "}
          →
        </Link>
        <Link className="plain" to="/cwiczenia" search={{ id: "", mode: "diagrams" }}>
          Interaktywne schematy →
        </Link>
      </details>
      {lessons.length ? (
        <Catalog lessons={lessons} />
      ) : (
        <p>{query ? "Brak pasujących lekcji." : "Dodaj pierwszą lekcję z pliku JSON."}</p>
      )}
      <ImportLink />
    </div>
  );
}
