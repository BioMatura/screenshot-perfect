import { Paper } from "@/components/Paper";
import { Diagrams } from "@/components/Diagrams";
import { Disclosure } from "@/components/Reveal";
import { Emoji, ExerciseEmoji } from "@/components/Emoji";
import { ExerciseClock } from "@/components/FocusClock";
import { createFileRoute, Link, useRouter, useCanGoBack } from "@tanstack/react-router";
import { useState } from "react";
import { Reward } from "@/components/Reward";
import { X, Flame } from "lucide-react";
import { Button, ProgressBar, buttonClass } from "@/components/ui-kit";
import {
  FlashcardView,
  QuizView,
  TrueFalseView,
  MemoryView,
  OrderingView,
  ExamView,
  MatchingView,
  type DoneFn,
} from "@/components/exercises";
import { EXERCISE_LABELS, EXERCISE_TYPES, type Entry } from "@/lib/types";
import { getData, recordResult } from "@/lib/store";
import { dueEntries, errorEntries, lessonEntries, todayStr } from "@/lib/logic";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/cwiczenia")({
  component: Player,
  head: () => pageHead("/cwiczenia"),
  validateSearch: (s) => ({ id: String(s["id"] ?? ""), mode: String(s["mode"] ?? "") }),
});
function Player() {
  const search = Route.useSearch();
  if (search.mode === "paper") return <Paper />;
  if (search.mode === "diagrams") return <Diagrams />;
  return <Session key={JSON.stringify(search)} {...search} />;
}
function exercise(e: Entry, onDone: DoneFn) {
  switch (e.type) {
    case "flashcards":
      return <FlashcardView item={e.item} onDone={onDone} />;
    case "quiz":
      return <QuizView item={e.item} onDone={onDone} />;
    case "trueFalse":
      return <TrueFalseView item={e.item} onDone={onDone} />;
    case "matching":
      return <MatchingView item={e.item} onDone={onDone} />;
    case "memory":
      return <MemoryView item={e.item} onDone={onDone} />;
    case "ordering":
      return <OrderingView item={e.item} onDone={onDone} />;
    case "examTasks":
      return <ExamView item={e.item} onDone={onDone} />;
  }
}
// Zamrożona kolejka zapobiega przeskakiwaniu pytań po zmianie terminu.
function Session({ id, mode }: { id: string; mode: string }) {
  const [queue] = useState(() => {
    const d = getData();
    if (mode === "today") return dueEntries(d, todayStr());
    if (mode === "errors") return errorEntries(d);
    const l = d.lessons.find((x) => x.id === id),
      type = EXERCISE_TYPES.find((t) => t === mode);
    return l && type ? lessonEntries(l, type) : [];
  });
  const [index, setIndex] = useState(0),
    [results, setResults] = useState<boolean[]>([]);
  const e = queue[index];
  const streak = results.length - results.lastIndexOf(false) - 1;
  const hits = results.filter(Boolean).length;
  const next = () => {
    setIndex(index + 1);
    window.scrollTo(0, 0);
  };
  const router = useRouter();
  const canGoBack = useCanGoBack();
  function returnToSource(event: React.MouseEvent) {
    if (canGoBack && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      router.history.back();
    }
  }
  const exit = id ? { to: "/lekcja" as const, search: { id } } : { to: "/powtorki" as const };
  if (!e)
    return (
      <div className="stack text-center pt-14">
        {queue.length > 0 && <Reward />}
        <h1>
          <Emoji>{queue.length ? "🏆" : "📚"}</Emoji>{" "}
          {queue.length ? "Sesja ukończona" : "Brak ćwiczeń"}
        </h1>
        {queue.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-secondary p-4">
              <b className="block text-3xl">{hits}</b>Opanowane
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <b className="block text-3xl">{results.length - hits}</b>Do powtórki
            </div>
          </div>
        )}
        <Link {...exit} onClick={returnToSource} replace className={buttonClass()}>
          {id ? "Wróć do lekcji" : "Wróć do powtórek"}
        </Link>
        {results.includes(false) && id && (
          <Link to="/powtorki" className={buttonClass("outline")}>
            Przejdź do powtórek
          </Link>
        )}
      </div>
    );
  const done: DoneFn = (ok, extra) => {
    if (results.length > index) return;
    recordResult(e.lesson.id, e.item.id, ok, extra, e.type === "flashcards");
    setResults([...results, ok]);
    if (e.type === "flashcards") next();
  };
  const req = e.lesson.requirements.find((r) => r.id === e.item.requirementId);
  return (
    <div className="stack">
      <div className="row flex-wrap justify-between gap-2">
        <h1 className="text-lg">
          <ExerciseEmoji type={e.type} /> {EXERCISE_LABELS[e.type]}
        </h1>
        <ExerciseClock />
        <span className="ml-auto">
          {index + 1} / {queue.length}
        </span>
        <Link
          {...exit}
          onClick={returnToSource}
          replace
          aria-label="Zakończ sesję"
          className="stamp"
        >
          <X />
        </Link>
      </div>
      <ProgressBar value={results.length} max={queue.length} label="Sesja" />
      <div role="group" key={index} className="stack question-step">
        {streak >= 2 && (
          <div
            key={streak}
            role="status"
            className="score-pop flex items-center gap-1 self-start rounded-full bg-muted px-3 py-1 text-xs font-semibold"
          >
            <Flame size={16} />
            Seria trafień: {streak}
          </div>
        )}
        <div className="hint">
          {e.lesson.topic}
          {req && <Disclosure label={<>Wymaganie z lekcji</>}>{req.text}</Disclosure>}
        </div>
        {exercise(e, done)}
        {results.length > index && (
          <Button className="sticky bottom-4" onClick={next}>
            {index + 1 === queue.length ? "Podsumowanie" : "Dalej"}
          </Button>
        )}
      </div>
    </div>
  );
}
