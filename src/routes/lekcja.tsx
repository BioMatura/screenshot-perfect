import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  CheckCheck,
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
import { Button, Modal } from "@/components/ui-kit";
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
  const [reqs, setReqs] = useState(false);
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
  const done = !!data.completed[id];
  return (
    <div className="stack gap-3">
      <div className="flex items-center justify-between">
        <Back />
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
        <h1 className="text-[1.3rem] sm:text-2xl leading-tight tracking-tight">{l.topic}</h1>
      </div>
      {(kinds.length > 0 || l.notes.length > 0) && (
        <section className="grid grid-cols-2 activity-grid min-[544px]:grid-cols-4 gap-2">
          {!!l.notes.length && (
            <button
              className="mini-card bg-secondary border-transparent"
              onClick={() => setNotes(true)}
            >
              <span className="flex items-center justify-between text-primary text-xs">
                <BookText size={20} />
                <span>{l.notes.length}</span>
              </span>
              <span>Notatki</span>
            </button>
          )}
          {kinds.map((t) => {
            const Icon = icons[t];
            return (
              <Link key={t} to="/cwiczenia" search={{ id, mode: t }} className="mini-card">
                <span className="flex items-center justify-between text-primary text-xs">
                  <Icon size={20} />
                  <span>{l[t].length}</span>
                </span>
                <span>{EXERCISE_LABELS[t]}</span>
              </Link>
            );
          })}
        </section>
      )}
      <div className="flex gap-2">
        {!!l.requirements.length && (
          <button onClick={() => setReqs(true)} className="quick-action flex-1 border bg-card">
            <CheckCheck size={17} className="max-[370px]:hidden" />
            Wymagania {mastered}/{l.requirements.length}
          </button>
        )}
        <button
          aria-pressed={done}
          onClick={() => toggleCompleted(id)}
          className={
            "quick-action flex-1 " + (done ? "bg-secondary" : "bg-primary text-primary-foreground")
          }
        >
          <CircleCheck size={16} />
          {done ? "Cofnij ukończenie" : "Ukończ lekcję"}
        </button>
      </div>
      {n && (
        <Modal open={notes} onClose={() => setNotes(false)} title="Notatki" description={l.topic}>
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
          <article
            key={page}
            className="max-h-[50dvh] overflow-y-auto space-y-3 leading-relaxed whitespace-pre-line"
          >
            <h3>{n.heading}</h3>
            {n.body && <p>{n.body}</p>}
            {n.definitions?.map((d, j) => (
              <p key={j}>
                <strong>{d.term}</strong> — {d.definition}
              </p>
            ))}
            {n.examples?.map((x, j) => (
              <p className="border-l-4 pl-3" key={j}>
                Przykład · {x}
              </p>
            ))}
            {n.keyPoints?.length && (
              <div className="rounded-2xl bg-secondary p-4">
                <b>Zapamiętaj na maturę</b>
                <ul className="list-disc pl-5">
                  {n.keyPoints.map((x, j) => (
                    <li key={j}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        </Modal>
      )}
      <Modal
        open={reqs}
        onClose={() => setReqs(false)}
        title="Opanowane wymagania"
        description={mastered + " z " + l.requirements.length}
      >
        <div className="max-h-[52dvh] overflow-y-auto">
          {" "}
          {l.requirements.map((r) => (
            <label key={r.id} className="flex items-start gap-3 mt-4 border-t pt-4">
              <input
                className="size-5 mt-1 shrink-0 accent-primary"
                type="checkbox"
                checked={!!data.masteredReqs[itemKey(id, r.id)]}
                onChange={() => toggleRequirement(id, r.id)}
              />
              {r.text}
            </label>
          ))}
        </div>
        <Button size="md" onClick={() => setReqs(false)}>
          Gotowe
        </Button>
      </Modal>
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
