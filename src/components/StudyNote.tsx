import { StudyText } from "./StudyText";
import { StudyDrawing } from "./StudyDrawing";
import { Lightbulb, Bookmark, Clock3 } from "lucide-react";
import type { NoteSection } from "@/lib/types";

export function StudyNote({ note }: { note: NoteSection }) {
  const parts = note.heading.match(/^(\d{1,2}:\d{2}.*?)\s+·\s+(.+)$/);
  return (
    <article className="study-note -mr-4 pr-4 [scrollbar-width:thin] space-y-3 [overflow-wrap:anywhere] overflow-y-auto overscroll-contain max-h-[56dvh] leading-[1.7]">
      <header className="space-y-2">
        {parts && (
          <div className="flex items-center gap-1.5 text-primary text-xs font-semibold">
            <Clock3 size={15} />
            {parts[1]}
          </div>
        )}
        <h3 className="text-xl tracking-tight">{parts?.[2] ?? note.heading}</h3>
      </header>
      <StudyDrawing title={note.heading} />
      {note.body && <StudyText text={note.body} />}
      {!!note.definitions?.length && (
        <dl className="divide-y divide-question/20 rounded-2xl bg-question/5 px-4">
          {note.definitions.map((d, i) => (
            <div key={i} className="py-3">
              <dt className="font-semibold text-question">{d.term}</dt>
              <dd className="mt-1">
                <StudyText text={d.definition} />
              </dd>
            </div>
          ))}
        </dl>
      )}
      {note.examples?.map((x, i) => (
        <aside key={i} className="rounded-2xl bg-warning/10 p-4">
          <h4 className="mb-1 flex items-center gap-2 text-sm font-bold">
            <Lightbulb size={17} />
            Przykład
          </h4>
          <StudyText text={x} />
        </aside>
      ))}
      {!!note.keyPoints?.length && (
        <aside className="rounded-2xl bg-secondary p-4">
          <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-primary">
            <Bookmark size={17} />
            Zapamiętaj na maturę
          </h4>
          <ul className="space-y-2">
            {note.keyPoints.map((x, i) => (
              <li className="border-l-2 border-primary/60 pl-3" key={i}>
                <StudyText text={x} />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
