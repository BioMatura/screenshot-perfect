import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ChevronRight,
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
import { Button, Card, Modal } from "@/components/ui-kit";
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
  return (
    <div className="stack">
      <Back />
      <div className="eyebrow">
        {l.demo ? "Lekcja demonstracyjna" : "Moduł " + l.moduleNumber + " · " + l.moduleTitle}
      </div>
      <h1>{l.topic}</h1>
      {!!l.notes.length && (
        <details className="tile">
          <summary className="font-semibold">
            <BookText className="inline mx-2" />
            Notatki
          </summary>
          {l.notes.map((n, i) => (
            <section
              className="mt-5 border-t pt-4 space-y-3 leading-relaxed whitespace-pre-line"
              key={i}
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
            </section>
          ))}
        </details>
      )}
      {!!kinds.length && (
        <section className="space-y-3">
          <h2>Ćwiczenia</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {kinds.map((t) => {
              const Icon = icons[t];
              return (
                <Link key={t} to="/cwiczenia" search={{ id, mode: t }} className="tile row py-3">
                  <span className="stamp">
                    <Icon size={21} />
                  </span>
                  <b className="grow">{EXERCISE_LABELS[t]}</b>
                  {l[t].length}
                  <ChevronRight size={16} />
                </Link>
              );
            })}
          </div>
        </section>
      )}
      {!!l.requirements.length && (
        <Card>
          <h2>Opanowane wymagania</h2>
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
        </Card>
      )}
      <Button
        variant={data.completed[id] ? "secondary" : "primary"}
        onClick={() => toggleCompleted(id)}
      >
        {data.completed[id] ? "Cofnij ukończenie" : "Oznacz jako ukończoną"}
      </Button>
      <button className="plain justify-center text-destructive" onClick={() => set(true)}>
        <Trash2 size={17} />
        Usuń lekcję
      </button>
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
