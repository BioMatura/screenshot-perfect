import { useRef, useState } from "react";
import {
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { addDays, parseDay, weekOf } from "@/lib/logic";
import { saveTasks, useAppData } from "@/lib/store";
import type { StudyTask } from "@/lib/types";
import { Modal } from "./ui-kit";

const weekdays = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];
const label = (day: string) =>
  parseDay(day).toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });
function summary(tasks: StudyTask[]) {
  const next = tasks.find((t) => !t.done);
  const done = tasks.filter((t) => t.done).length;
  return { done, next, complete: !!tasks.length && !next };
}

export function Planner({ today }: { today: string }) {
  const { data, saveError } = useAppData();
  const tasks = data.tasks ?? [];
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(today);
  const [text, setText] = useState("");
  const [editing, edit] = useState<StudyTask | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const daily = tasks.filter((t) => t.day === today);
  const home = summary(daily);
  const list = tasks.filter((t) => t.day === day);
  const { done, complete } = summary(list);
  const week = weekOf(day);
  function select(date: string) {
    setDay(date);
    setText("");
    edit(null);
  }
  function change(task: StudyTask) {
    saveTasks(tasks.map((t) => (t.id === task.id ? task : t)));
  }
  return (
    <>
      <button
        className="flex items-center gap-3 rounded-2xl bg-card border px-3 py-2 text-left"
        data-guide="planner"
        aria-haspopup="dialog"
        onClick={() => {
          select(today);
          setOpen(true);
        }}
      >
        <span className="grid place-items-center size-9 shrink-0 rounded-xl bg-secondary text-primary">
          {home.complete ? <CircleCheck size={20} /> : <CalendarCheck size={20} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Plan na dziś</span>
          <span className="block truncate text-xs text-muted-foreground">
            {home.complete ? "Wszystko zrobione!" : (home.next?.text ?? "Zaplanuj tydzień")}
          </span>
        </span>
        {daily.length > 0 && (
          <span className="text-sm font-semibold text-primary tabular-nums">
            {home.done}/{daily.length}
          </span>
        )}
        <ChevronRight className="text-primary" size={17} />
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Plan tygodnia"
        hideDescription
        description="Wybierz dzień, wpisz zadanie i odhacz je po wykonaniu."
      >
        <button
          className="absolute top-4 right-4 stamp"
          aria-label="Zamknij planer"
          onClick={() => setOpen(false)}
        >
          <X size={19} />
        </button>
        <div className="flex items-center justify-between -mx-2">
          <button
            className="size-11 grid place-items-center"
            aria-label="Poprzedni tydzień"
            onClick={() => select(addDays(day, -7))}
          >
            <ChevronLeft size={19} />
          </button>
          <button
            className="text-sm font-semibold min-h-11 text-primary"
            onClick={() => day !== today && select(today)}
            aria-label="Wróć do dzisiaj"
          >
            Dziś
          </button>
          <span className="text-xs tabular-nums text-muted-foreground">
            {parseDay(day).toLocaleDateString("pl-PL", { month: "long", year: "numeric" })}
          </span>
          <button
            className="size-11 grid place-items-center"
            aria-label="Następny tydzień"
            onClick={() => select(addDays(day, 7))}
          >
            <ChevronRight size={19} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 -mx-3">
          {week.map((date, i) => {
            const items = tasks.filter((t) => t.day === date);
            const finished = summary(items).complete;
            return (
              <button
                key={date}
                aria-pressed={day === date}
                aria-current={date === today ? "date" : undefined}
                aria-label={
                  label(date) +
                  (finished ? ", wszystko zrobione" : items.length ? ", zaplanowano zadania" : "")
                }
                onClick={() => {
                  if (date !== day) select(date);
                }}
                className={
                  "rounded-2xl flex flex-col items-center py-1.5 gap-0.5 transition-colors " +
                  (date === day
                    ? "bg-primary text-primary-foreground"
                    : date === today
                      ? "bg-secondary text-primary"
                      : "")
                }
              >
                <span className="text-[11px] font-medium">{weekdays[i]}</span>
                <span className="text-sm font-semibold">{Number(date.slice(-2))}</span>
                <span className="h-3 grid place-items-center">
                  {finished ? (
                    <Check size={13} strokeWidth={3} />
                  ) : items.length > 0 ? (
                    <span className="size-1.5 rounded-full bg-current" />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
        <div aria-live="polite">
          <div className="flex items-center justify-between gap-2 text-sm font-semibold mb-2">
            <span className="first-letter:uppercase">{label(day)}</span>
            <span className="text-primary tabular-nums">
              {done}/{list.length}
            </span>
          </div>
          <div className="rounded-full bg-secondary h-1.5 overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-transform duration-300 origin-left"
              style={{ transform: "scaleX(" + (list.length ? done / list.length : 0) + ")" }}
            />
          </div>
          {complete && (
            <p className="mt-2 text-sm text-primary font-medium">Plan wykonany. Dobra robota!</p>
          )}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const value = text.trim();
            if (!value) return;
            if (editing)
              saveTasks(tasks.map((t) => (t.id === editing.id ? { ...t, text: value } : t)));
            else
              saveTasks([
                ...tasks,
                {
                  day,
                  text: value,
                  done: false,
                  id: crypto.randomUUID?.() ?? Date.now().toString(),
                },
              ]);
            select(day);
          }}
        >
          <div className="flex items-center gap-2">
            <input
              ref={field}
              aria-label={editing ? "Treść zadania" : "Nowe zadanie"}
              className="field"
              placeholder="Np. 10 fiszek"
              maxLength={150}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <button
              className="size-11 rounded-2xl shrink-0 grid place-items-center bg-primary text-primary-foreground disabled:opacity-50"
              disabled={!text.trim()}
              aria-label={editing ? "Zapisz zadanie" : "Dodaj zadanie"}
            >
              {editing ? <Check size={21} /> : <Plus size={21} />}
            </button>
          </div>
          {editing && (
            <div className="flex justify-between">
              <button type="button" className="plain" onClick={() => select(day)}>
                Anuluj
              </button>
              <button
                type="button"
                className="plain text-destructive"
                onClick={() => {
                  if (window.confirm("Usunąć to zadanie?")) {
                    saveTasks(tasks.filter((t) => t.id !== editing.id));
                    select(day);
                  }
                }}
              >
                <Trash2 size={16} />
                Usuń
              </button>
            </div>
          )}
        </form>
        {saveError && (
          <p role="alert" className="text-sm text-destructive">
            Nie udało się zapisać zmian na urządzeniu.
          </p>
        )}
        <ul className="divide-y">
          {list.map((t) => (
            <li key={t.id} className="flex items-center gap-1">
              <label className="flex flex-1 items-center gap-2 min-w-0 min-h-12 cursor-pointer py-2">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-primary"
                  checked={t.done}
                  onChange={() => change({ ...t, done: !t.done })}
                />
                <span
                  className={
                    "text-sm [overflow-wrap:anywhere] " +
                    (t.done ? "line-through text-muted-foreground" : "")
                  }
                >
                  {t.text}
                </span>
              </label>
              <button
                className="grid place-items-center size-11 shrink-0 text-muted-foreground"
                aria-label={"Edytuj " + t.text}
                onClick={() => {
                  edit(t);
                  setText(t.text);
                  field.current?.focus();
                }}
              >
                <Pencil size={16} />
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
