import { videos, watchUrl } from "@/lib/videos";
import { PlayCircle } from "lucide-react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Target,
  CircleCheck,
  X,
  Trash2,
  BookText,
  Layers,
  ClipboardList,
  ListChecks,
  Network,
  Grid2X2,
  ListOrdered,
  NotebookPen,
} from "lucide-react";
import { StudyNote } from "@/components/StudyNote";
import { Button, Modal, ProgressBar } from "@/components/ui-kit";
import { Back } from "@/components/catalog";
import {
  useAppData,
  touchLesson,
  deleteLesson,
  toggleRequirement,
  toggleCompleted,
} from "@/lib/store";
import { itemKey } from "@/lib/logic";
import { EXERCISE_LABELS, EXERCISE_TYPES } from "@/lib/types";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/lekcja")({
  component: Topic,
  head: () => pageHead("Lekcja", "Notatki i ćwiczenia"),
  validateSearch: (s) => ({ id: String(s["id"] ?? "") }),
});
const icons = {
  flashcards: Layers,
  quiz: ClipboardList,
  trueFalse: ListChecks,
  matching: Network,
  memory: Grid2X2,
  ordering: ListOrdered,
  examTasks: NotebookPen,
};
function Topic() {
  const { id } = Route.useSearch(),
    { data } = useAppData(),
    navigate = useNavigate();
  const l = data.lessons.find((x) => x.id === id);
  const [notes, setNotes] = useState(false);
  const [page, setPage] = useState(0);

  const [remove, set] = useState(false);
  useEffect(() => {
    if (l) touchLesson(l.id);
  }, [l]);
  if (!l)
    return (
      <>
        <Back />
        Nie znaleziono lekcji.
      </>
    );
  const kinds = EXERCISE_TYPES.filter((t) => l[t].length);
  const mastered = l.requirements.filter((r) => data.masteredReqs[itemKey(id, r.id)]).length;
  const n = l.notes[page];
  const [category, ...subtitle] = l.topic.split(" • ");
  const done = !!data.completed[id];
  const film = videos.find((v) =>
    l.id
      .toLowerCase()
      .split("::")
      .some((part) => part.endsWith("-" + v.id.toLowerCase()) || part === v.id.toLowerCase()),
  );
  return (
    <div className="stack gap-2.5">
      <div className="flex items-center justify-between">
        <Back />
        <button
          className="ml-auto mr-2 flex min-h-11 items-center gap-1.5 text-xs font-semibold text-primary"
          aria-pressed={done}
          onClick={() => toggleCompleted(id)}
        >
          <CircleCheck size={17} className={done ? "score-pop fill-primary text-background" : ""} />
          {done ? "Cofnij ukończenie" : "Ukończ lekcję"}
        </button>
        <button
          aria-label="Usuń lekcję"
          title="Usuń lekcję"
          className="grid size-11 place-items-center text-muted-foreground hover:text-destructive"
          onClick={() => set(true)}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <div className="space-y-1">
        <div className="text-xs text-primary font-medium">
          {l.demo ? "Lekcja demonstracyjna" : "Moduł " + l.moduleNumber + " · " + l.moduleTitle}
        </div>
        {subtitle.length > 0 && <p className="text-sm text-muted-foreground">{category}</p>}
        <h1 className="text-[1.3rem] sm:text-2xl leading-tight tracking-tight">
          {subtitle.join(" • ") || l.topic}
        </h1>
      </div>
      {film && (
        <a
          href={watchUrl(film.id)}
          target="_blank"
          rel="noreferrer"
          className="plain text-sm bg-secondary rounded-xl px-3"
        >
          <PlayCircle size={17} />
          Obejrzyj lekcję · {film.duration}
        </a>
      )}
      {(kinds.length > 0 || l.notes.length > 0) && (
        <section
          aria-label="Materiały i ćwiczenia"
          className="grid grid-cols-2 activity-grid min-[544px]:grid-cols-4 gap-2"
        >
          {!!l.notes.length && (
            <button
              className="mini-card bg-secondary border-transparent"
              onClick={() => setNotes(true)}
            >
              <span className="activity-icon">
                <BookText size={20} />
              </span>
              <span>Notatki</span>
              <small>{l.notes.length}</small>
            </button>
          )}
          {kinds.map((t) => {
            const Icon = icons[t];
            return (
              <Link key={t} to="/cwiczenia" search={{ id, mode: t }} className="mini-card">
                <span className="activity-icon">
                  <Icon size={20} />
                </span>
                <span>{t === "matching" ? "Połącz pary" : EXERCISE_LABELS[t]}</span>
                <small>{l[t].length}</small>
              </Link>
            );
          })}
        </section>
      )}
      {!!l.requirements.length && (
        <section aria-label="Wymagania" className="rounded-2xl border bg-card px-3.5 pt-3 pb-1">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="flex items-center gap-2 text-base">
              <Target className="text-primary" size={19} />
              Wymagania
            </h2>
            <span role="status" className="text-xs font-semibold text-primary">
              <span className="score-pop inline-block" key={mastered}>
                {mastered === l.requirements.length
                  ? "Wszystko opanowane!"
                  : mastered + " z " + l.requirements.length + " opanowane"}
              </span>
            </span>
          </div>
          <ProgressBar value={mastered} max={l.requirements.length} label="Opanowane wymagania" />
          <div className="mt-1 divide-y">
            {l.requirements.map((r) => (
              <label
                key={r.id}
                className="goal flex min-h-11 cursor-pointer items-start gap-3 py-2 text-[0.875rem] leading-[1.45]"
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={!!data.masteredReqs[itemKey(id, r.id)]}
                  onChange={() => toggleRequirement(id, r.id)}
                />
                <span
                  aria-hidden
                  className="goal-box grid mt-0.5 size-5 shrink-0 place-items-center rounded-md border-[1.5px] border-primary/60 text-transparent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-checked:bg-primary peer-checked:text-primary-foreground"
                >
                  <Check size={15} strokeWidth={3} />
                </span>
                <span className="peer-checked:text-primary">{r.text}</span>
              </label>
            ))}
          </div>
        </section>
      )}
      {n && (
        <Modal
          open={notes}
          onClose={() => setNotes(false)}
          title="Notatki"
          description={l.topic}
          hideDescription
        >
          <button
            className="absolute right-3 top-3 stamp"
            aria-label="Zamknij notatki"
            onClick={() => setNotes(false)}
          >
            <X size={18} />
          </button>
          {l.notes.length > 1 && (
            <div className="flex gap-2 items-center">
              <button
                className="stamp disabled:opacity-40"
                aria-label="Poprzednia sekcja"
                disabled={!page}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft />
              </button>
              <select
                aria-label="Sekcja notatek"
                className="field flex-1 truncate"
                value={page}
                onChange={(e) => setPage(Number(e.target.value))}
              >
                {l.notes.map((note, i) => (
                  <option key={i} value={i}>
                    {i + 1}/{l.notes.length} · {note.heading}
                  </option>
                ))}
              </select>
              <button
                className="stamp disabled:opacity-40"
                aria-label="Następna sekcja"
                disabled={page === l.notes.length - 1}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          )}
          <StudyNote key={page} note={n} />
        </Modal>
      )}
      <Modal
        open={remove}
        onClose={() => set(false)}
        title="Usunąć lekcję?"
        description={l.topic + " — usuniesz też wyniki i powtórki tej lekcji."}
      >
        <Button
          variant="danger"
          onClick={() => {
            deleteLesson(id);
            void navigate({ to: "/lekcje", replace: true });
          }}
        >
          Usuń z postępami
        </Button>
        <Button variant="outline" onClick={() => set(false)}>
          Anuluj
        </Button>
      </Modal>
    </div>
  );
}
