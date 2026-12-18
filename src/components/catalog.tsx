import { Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight, CircleCheck, FilePlus2, Microscope } from "lucide-react";
import { groupByModule, lessonEntries, itemKey } from "@/lib/logic";
import { useAppData } from "@/lib/store";
import type { Lesson } from "@/lib/types";
import { buttonClass } from "./ui-kit";

export { Back } from "./study-nav";
export function ImportLink() {
  return (
    <Link to="/import" className={buttonClass()}>
      <FilePlus2 size={20} />
      Importuj materiały
    </Link>
  );
}
export function LessonLink({ lesson: l }: { lesson: Lesson }) {
  const { data } = useAppData();
  const Icon = data.completed[l.id] ? CircleCheck : l.demo ? Microscope : BookOpen;
  const count = lessonEntries(l).length;
  const [category, ...title] = l.topic.split(" • ");
  const mastered = l.requirements.filter((r) => data.masteredReqs[itemKey(l.id, r.id)]).length;
  return (
    <Link to="/lekcja" search={{ id: l.id }} className="tile row">
      <span
        className={
          data.completed[l.id] ? "stamp text-complete bg-complete/10" : "stamp text-note bg-note/10"
        }
      >
        <Icon />
      </span>
      <div className="grow min-w-0 space-y-1.5">
        {title.length > 0 && (
          <div className="text-xs text-muted-foreground leading-snug">{category}</div>
        )}
        <div className="font-semibold leading-snug">{title.join(" • ") || l.topic}</div>
        <div className="flex flex-wrap gap-1.5 text-xs font-medium">
          {count > 0 && (
            <span className="rounded-lg text-question bg-question/10 px-2 py-1">
              Ćwiczenia: {count}
            </span>
          )}
          {l.requirements.length > 0 && (
            <span className="rounded-lg text-review bg-review/10 px-2 py-1">
              Cele: {mastered}/{l.requirements.length}
            </span>
          )}
          {data.completed[l.id] && <span className="py-1 text-complete">Ukończono</span>}
        </div>
      </div>
      <ChevronRight size={19} />
    </Link>
  );
}
export function Catalog({ lessons }: { lessons: Lesson[] }) {
  return (
    <div className="space-y-5">
      {groupByModule(lessons).map((g) => (
        <section key={g.key} className="space-y-2">
          <p className="eyebrow">
            {g.lessons.every((l) => l.demo)
              ? "Lekcja demonstracyjna"
              : "Moduł " + g.number + " · " + g.title}
          </p>
          {g.lessons.map((l) => (
            <LessonLink key={l.id} lesson={l} />
          ))}
        </section>
      ))}
    </div>
  );
}
