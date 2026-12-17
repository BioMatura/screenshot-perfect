import { ExternalLink } from "lucide-react";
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
  const { question, answer, name } = topicInfo(t);
  const i = bookTopics.indexOf(t);
  const films = filmsForTopics(t.ids);
  return (
    <article className="grid gap-4 [overflow-wrap:anywhere]">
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
      <header className="rounded-3xl bg-secondary p-5 space-y-2">
        <p className="text-xs font-semibold text-primary">
          {t.moduleTitle} · {t.title.split(" ")[0]}
        </p>
        <h1 className="text-2xl leading-tight">{name}</h1>
        <p className="text-sm leading-relaxed">{question}</p>
        <details key={t.num} className="rounded-2xl bg-card px-4">
          <summary className="cursor-pointer py-3 text-primary font-semibold text-sm">
            Sprawdź odpowiedź
          </summary>
          <p className="pb-4 leading-relaxed text-sm">{answer}</p>
        </details>
      </header>
      <section className="space-y-2">
        <h2 className="text-lg">Materiały wideo</h2>
        {films.map((f) => (
          <a
            key={f.id}
            href={watchUrl(f.id, f.start)}
            target="_blank"
            rel="noreferrer"
            className="block p-4 border rounded-2xl bg-card text-sm font-semibold"
          >
            <span className="block text-xs text-primary mb-1">
              {filmAuthor(f)} · YouTube <ExternalLink size={14} className="inline" aria-hidden />
            </span>
            {f.title}
          </a>
        ))}
        <a className="plain text-sm" href={"/filmy?dzial=" + t.num}>
          Otwórz filmy i moje notatki →
        </a>
      </section>
      {t.related.length > 0 && (
        <section>
          <h2 className="text-lg">Zakres powtórki</h2>
          <ul className="list-disc pl-5 text-sm leading-relaxed space-y-1 mt-2">
            {t.related.map((x) => (
              <li key={x.id}>{x.text}</li>
            ))}
          </ul>
        </section>
      )}
      <div className="flex flex-wrap gap-x-4 text-xs">
        <a className="plain" target="_blank" rel="noreferrer" href={ckeGuide}>
          Informator CKE <ExternalLink size={14} className="inline" aria-hidden />
        </a>
        {t.pages.map((p) => (
          <a
            key={p}
            className="plain"
            target="_blank"
            rel="noreferrer"
            href={curriculum + "#page=" + p}
          >
            Podstawa · s. {p} <ExternalLink size={14} className="inline" aria-hidden />
          </a>
        ))}
      </div>
      {children}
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
    </article>
  );
}
