import {
  ExternalLink,
  CircleHelp,
  ChevronDown,
  NotebookPen,
  Play,
  ArrowRight,
  ListChecks,
} from "lucide-react";
import * as React from "react";
import { bookTopics } from "../lib/textbook";
import { type Topic, topicInfo, topicPath } from "../lib/topics";
import { filmAuthor, filmsForTopics, watchUrl } from "../lib/videos";
import { curriculum, ckeGuide } from "../lib/plan";

export function TopicSheet({
  topic: t,
  children,
  interactive = false,
}: {
  topic: Topic;
  interactive?: boolean;
  children?: React.ReactNode;
}) {
  const { name } = topicInfo(t);
  const i = bookTopics.indexOf(t);
  const films = filmsForTopics(t.ids);
  return (
    <article className="topic-sheet grid gap-5 [overflow-wrap:anywhere]">
      {!interactive && (
        <nav
          aria-label="Ścieżka tematu"
          className="flex items-center gap-2 text-sm text-primary font-semibold"
        >
          <a href="/" className="plain">
            Biolca
          </a>{" "}
          /{" "}
          <a href="/wymagania" className="plain">
            Tematy
          </a>{" "}
          / Część {t.grade}
        </nav>
      )}
      <header className="space-y-1.5 pt-1">
        <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
          <span className="rounded-lg bg-secondary px-2 py-1 text-primary font-bold">
            {t.title.split(" ")[0]}
          </span>
          {t.moduleTitle}
        </p>
        <h1 className="text-[1.65rem] leading-tight text-balance">{name}</h1>
      </header>
      {children ?? (
        <>
          <section className="space-y-2">
            <h2 className="text-lg">Materiały wideo</h2>
            <div className="rounded-2xl border bg-card divide-y">
              {films.map((f) => (
                <a
                  key={f.id}
                  href={watchUrl(f.id, f.start)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 text-sm font-semibold"
                >
                  <span className="grid place-items-center size-10 shrink-0 rounded-xl bg-film/15 text-film">
                    <Play size={18} fill="currentColor" aria-hidden />
                  </span>
                  <span className="flex-1 leading-snug">
                    {f.title}
                    <span className="block text-xs text-muted-foreground mt-1 font-medium">
                      {filmAuthor(f)} · YouTube
                    </span>
                  </span>
                  <ExternalLink size={15} className="text-muted-foreground" aria-hidden />
                </a>
              ))}
              <a
                className="flex items-center gap-2 px-4 min-h-11 text-sm font-semibold text-note"
                href={"/filmy?dzial=" + t.num}
              >
                <NotebookPen size={17} aria-hidden />
                Otwórz filmy i moje notatki <ArrowRight size={16} className="ml-auto" aria-hidden />
              </a>
            </div>
          </section>
          <details>
            <summary className="plain">Więcej</summary>
            <TopicExtras topic={t} />
          </details>
          <nav aria-label="Sąsiednie tematy" className="grid grid-cols-2 gap-2">
            {[bookTopics[i - 1], bookTopics[i + 1]].map(
              (other, j) =>
                other && (
                  <a
                    key={other.num}
                    href={topicPath(other)}
                    className="rounded-2xl border p-3 text-sm bg-card font-semibold"
                  >
                    <span className="block text-xs text-primary mb-1">
                      {j ? "Następny →" : "← Poprzedni"} · Cz. {other.grade}
                    </span>
                    {other.title}
                  </a>
                ),
            )}
          </nav>
        </>
      )}{" "}
    </article>
  );
}

export function TopicExtras({
  topic: t,
  renderRequirement,
}: {
  topic: Topic;
  renderRequirement?: (item: Topic["related"][number]) => React.ReactNode;
}) {
  const { question, answer } = topicInfo(t);
  return (
    <div className="grid gap-4">
      <section className="topic-question rounded-2xl px-4 pt-3">
        <h2 className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-question">
          <CircleHelp size={17} aria-hidden />
          Sprawdź się
        </h2>
        <p className="text-base leading-snug font-medium my-2.5">{question}</p>
        <details key={t.num} className="group border-t border-question/20">
          <summary className="flex items-center justify-between min-h-11 list-none text-question text-sm font-semibold">
            <span className="group-open:hidden">Sprawdź odpowiedź</span>
            <span className="hidden group-open:block">Ukryj odpowiedź</span>
            <ChevronDown
              size={18}
              className="transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="pb-4 leading-relaxed text-sm">{answer}</p>
        </details>
      </section>
      {t.related.length > 0 && (
        <section>
          <h2 className="text-lg flex items-center gap-2">
            <ListChecks className="text-review" size={20} aria-hidden />
            Wymagania
          </h2>
          <ol className="divide-y divide-border/60 mt-1">
            {t.related.map((x, index) => (
              <li key={x.id} className="flex gap-2.5 items-baseline py-2 text-sm leading-normal">
                <span
                  aria-hidden
                  className="shrink-0 whitespace-nowrap text-review font-semibold tabular-nums text-xs"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                {renderRequirement ? renderRequirement(x) : x.text}
              </li>
            ))}
          </ol>
        </section>
      )}
      <div className="flex flex-wrap gap-x-4 text-xs border-t">
        <a className="plain text-muted-foreground" target="_blank" rel="noreferrer" href={ckeGuide}>
          Informator CKE <ExternalLink size={14} className="inline" aria-hidden />
        </a>
        {t.pages.map((p) => (
          <a
            key={p}
            className="plain text-muted-foreground"
            target="_blank"
            rel="noreferrer"
            href={curriculum + "#page=" + p}
          >
            Podstawa · s. {p} <ExternalLink size={14} className="inline" aria-hidden />
          </a>
        ))}
      </div>
    </div>
  );
}
