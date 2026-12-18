import { Link } from "@tanstack/react-router";
import { ChevronDown, Map as MapIcon } from "lucide-react";
import { textbook } from "@/lib/textbook";
import { slug } from "@/lib/topics";
import { dueEntries, todayStr } from "@/lib/logic";
import { useAppData } from "@/lib/store";

const parts = [
  "Podstawy i metabolizm",
  "Różnorodność organizmów",
  "Człowiek",
  "Genetyka, ewolucja i ekologia",
];

function shade(count: number, total: number) {
  return count === 0 ? "bg-muted-foreground/30" : count === total ? "bg-complete" : "bg-review";
}
export function ChapterMap() {
  const { data } = useAppData();
  const done = data.planDone ?? {};
  const due = dueEntries(data, todayStr());
  const lessons = [...new Set(due.map((e) => e.lesson.topic))];
  return (
    <details className="group/map rounded-2xl bg-card border">
      <summary className="flex items-center gap-2 min-h-12 cursor-pointer px-3 text-sm font-semibold list-none">
        <MapIcon size={18} className="text-primary" />
        Mapa postępów
        {due.length > 0 && <span className="text-xs text-primary">Dziś · {due.length}</span>}
        <ChevronDown size={16} className="ml-auto group-open/map:rotate-180" />
      </summary>
      <div className="px-3 pb-3 grid gap-2">
        <Link to="/powtorki" className="grid gap-1 bg-secondary rounded-xl p-3 text-sm">
          <strong>Powtórki na dziś · {due.length} →</strong>
          <span className="text-xs">
            {lessons.length
              ? lessons.slice(0, 2).join(" · ") + (lessons.length > 2 ? "…" : "")
              : "Na dziś nie ma zaplanowanych ćwiczeń."}
          </span>
        </Link>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Każdy pasek to rozdział. Szary oznacza brak odhaczeń, złoty rozpoczęty rozdział, a zielony
          ukończony. Liczymy odhaczone tematy.
        </p>
        {parts.map((name, i) => {
          const chapters = textbook
            .filter((g) => g.topics[0]!.grade === i + 1)
            .map((g) => ({ ...g, count: g.topics.filter((t) => done[t.items[0]!.id]).length }));
          const total = chapters.reduce((n, g) => n + g.topics.length, 0);
          const count = chapters.reduce((n, g) => n + g.count, 0);
          return (
            <details key={name} className="border rounded-xl">
              <summary className="p-3 cursor-pointer text-sm">
                <span className="float-right text-xs tabular-nums text-primary font-semibold">
                  {count}/{total}
                </span>
                <b>Część {i + 1}</b>
                <span className="block my-1 text-xs">{name}</span>
                <span className="flex gap-1" aria-hidden>
                  {chapters.map((g) => (
                    <span key={g.number} className="flex-1 rounded h-3 bg-muted overflow-hidden">
                      <span
                        className={"block h-full transition-all " + shade(g.count, g.topics.length)}
                        style={{ width: g.count ? (100 * g.count) / g.topics.length : 100 + "%" }}
                      />
                    </span>
                  ))}
                </span>
              </summary>
              {chapters.map((g) => (
                <details key={g.number} className="border-t mx-3">
                  <summary className="cursor-pointer text-sm py-3">
                    <span className="float-right text-xs ml-1">
                      <span
                        className={
                          "inline-block size-2 rounded-full mr-1 " + shade(g.count, g.topics.length)
                        }
                      />
                      {g.count}/{g.topics.length}
                    </span>
                    {g.topics[0]!.chapter}. {g.title}
                  </summary>
                  {g.topics.map((t) => (
                    <Link
                      className="block min-h-11 border-t py-3 text-sm text-primary"
                      key={t.num}
                      to="/biologia/$slug"
                      params={{ slug: slug(t) }}
                    >
                      {done[t.items[0]!.id] && <span aria-label="Przerobiono">✓ </span>}
                      {t.title}
                    </Link>
                  ))}
                </details>
              ))}
            </details>
          );
        })}
      </div>
    </details>
  );
}
