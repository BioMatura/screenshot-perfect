import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  CircleCheck,
  FilePlus2,
  Microscope,
} from "lucide-react";
import { groupByModule, lessonEntries } from "@/lib/logic";
import { useAppData } from "@/lib/store";
import type { Lesson } from "@/lib/types";
import { buttonClass } from "./ui-kit";

export function Back() {
  return (
    <Link to="/lekcje" className="plain">
      <ArrowLeft size={18} /> Lekcje
    </Link>
  );
}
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
  return (
    <Link to="/lekcja" search={{ id: l.id }} className="tile row">
      <span className="stamp">
        <Icon />
      </span>
      <div className="grow">
        <div className="font-semibold leading-snug">{l.topic}</div>
        <div className="hint">
          {[
            l.demo ? "Demo" : "Moduł " + l.moduleNumber,
            count ? "Ćwiczenia: " + count : "",
            l.notes.length ? "Notatki" : "",
            data.completed[l.id] ? "Ukończono" : "",
          ]
            .filter(Boolean)
            .join(" · ")}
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
            {g.lessons.every((l) => l.demo) ? "Lekcja demonstracyjna" : g.number + " · " + g.title}
          </p>
          {g.lessons.map((l) => (
            <LessonLink key={l.id} lesson={l} />
          ))}
        </section>
      ))}
    </div>
  );
}
