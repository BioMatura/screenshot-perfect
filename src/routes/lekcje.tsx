import { PlayCircle, ChevronRight } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Catalog, ImportLink } from "@/components/catalog";
import { useAppData } from "@/lib/store";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/lekcje")({
  component: Lessons,
  head: () => pageHead("Lekcje", "Moduły i tematy BIOPoli"),
});
function Lessons() {
  const { data } = useAppData();
  const [query, set] = useState("");
  const lessons = data.lessons.filter((l) =>
    [l.moduleNumber, l.moduleTitle, l.topic, ...l.requirements.map((r) => r.text)]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="stack">
      <div className="row justify-between">
        <h1>Lekcje</h1>
        <Link to="/wymagania" className="plain text-sm bg-secondary rounded-xl px-3">
          Wymagania
        </Link>
      </div>
      <Link
        to="/filmy"
        className="flex items-center gap-2 rounded-2xl bg-secondary px-3 py-3 text-sm font-semibold"
      >
        <PlayCircle className="text-primary" size={20} />
        Filmy i notatki · @aniodbiologii
        <ChevronRight className="ml-auto" size={16} />
      </Link>
      <input
        className="field"
        type="search"
        aria-label="Szukaj lekcji"
        placeholder="Szukaj tematu, modułu lub wymagania…"
        value={query}
        onChange={(e) => set(e.target.value)}
      />
      {lessons.length ? (
        <Catalog lessons={lessons} />
      ) : (
        <p>{query ? "Brak pasujących lekcji." : "Dodaj pierwszą lekcję z pliku JSON."}</p>
      )}
      <ImportLink />
    </div>
  );
}
