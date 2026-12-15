import { Lightbulb, Bookmark, Clock3 } from "lucide-react";
import type { NoteSection } from "@/lib/types";

function Paragraph({ line }: { line: string }) {
  const step = line.match(/^(\d+)[.)]\s+(.+)$/);
  if (step)
    return (
      <p className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-sm font-bold text-primary">
          {step[1]}
        </span>
        <span>{step[2]}</span>
      </p>
    );
  if (line.includes("→") && line.length < 240)
    return (
      <p className="rounded-2xl bg-secondary p-4 text-center font-medium leading-loose">{line}</p>
    );
  if (line.length > 155 && typeof Intl.Segmenter === "function") {
    const sentences = new Intl.Segmenter("pl", { granularity: "sentence" }).segment(line);
    const blocks: string[] = [];
    for (const { segment } of sentences) {
      const last = blocks.length - 1;
      if (last >= 0 && (blocks[last]!.length < 80 || segment.length < 38)) blocks[last] += segment;
      else blocks.push(segment);
    }
    return (
      <>
        {blocks.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </>
    );
  }
  return <p>{line}</p>;
}
export function StudyNote({ note }: { note: NoteSection }) {
  const parts = note.heading.match(/^(\d{1,2}:\d{2}.*?)\s+·\s+(.+)$/);
  return (
    <article className="study-note space-y-4 overflow-y-auto overscroll-contain max-h-[56dvh] leading-[1.7]">
      <header className="space-y-2">
        {parts && (
          <div className="flex items-center gap-1.5 text-primary text-xs font-semibold">
            <Clock3 size={15} />
            {parts[1]}
          </div>
        )}
        <h3 className="text-xl tracking-tight">{parts?.[2] ?? note.heading}</h3>
      </header>
      {note.body
        ?.split(/\n+/)
        .map((text, i) => text.trim() && <Paragraph key={i} line={text.trim()} />)}
      {!!note.definitions?.length && (
        <dl className="divide-y rounded-2xl border px-4">
          {note.definitions.map((d, i) => (
            <div key={i} className="py-3">
              <dt className="font-semibold text-primary">{d.term}</dt>
              <dd className="whitespace-pre-line">{d.definition}</dd>
            </div>
          ))}
        </dl>
      )}
      {note.examples?.map((x, i) => (
        <aside key={i} className="rounded-2xl bg-muted p-4">
          <h4 className="mb-1 flex items-center gap-2 text-sm font-bold">
            <Lightbulb size={17} />
            Przykład
          </h4>
          <p className="whitespace-pre-line">{x}</p>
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
              <li className="whitespace-pre-line border-l-2 border-primary/60 pl-3" key={i}>
                {x}
              </li>
            ))}
          </ul>
        </aside>
      )}
    </article>
  );
}
