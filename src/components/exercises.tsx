import { StudyText } from "./StudyText";
import { StudyDrawing } from "./StudyDrawing";
import { useSwipe } from "@/hooks/useSwipe";
// Uniwersalne widoki ćwiczeń. Każdy dostaje dane z importu i raz wywołuje onDone z wynikiem.
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUp, Check, Leaf, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { plural } from "@/lib/logic";
import type {
  ExamTask,
  Flashcard,
  MatchingItem,
  MemoryItem,
  OrderingItem,
  QuizQuestion,
  TrueFalseItem,
} from "@/lib/types";
import { cn } from "@/lib/utils";

import { Button } from "./ui-kit";

export type DoneFn = (ok: boolean, extra?: { points: number; maxPoints: number }) => void;

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const x = a[i] as T;
    a[i] = a[j] as T;
    a[j] = x;
  }
  return a;
}

function Feedback({ ok, title, children }: { ok: boolean; title?: string; children?: ReactNode }) {
  return (
    <div
      role="status"
      className={cn(
        "feedback rounded-2xl border p-4",
        ok ? "success" : "retry",
        ok ? "border-complete/40 bg-complete/10" : "border-destructive/30 bg-destructive/10",
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 font-semibold",
          ok ? "text-complete" : "text-destructive",
        )}
      >
        {ok ? <Check className="size-5" aria-hidden /> : <X className="size-5" aria-hidden />}
        {title ?? (ok ? "Brawo, dobra odpowiedź!" : "Wrócimy do tego w powtórkach")}
      </p>
      {children ? (
        <div className="mt-2 space-y-2 text-base leading-relaxed text-foreground">{children}</div>
      ) : null}
    </div>
  );
}

const promptClass = "font-display text-xl font-semibold leading-snug text-foreground";

export function FlashcardView({ item, onDone }: { item: Flashcard; onDone: DoneFn }) {
  const [flipped, setFlipped] = useState(false);
  const swipe = useSwipe<HTMLDivElement>(flipped, 64, (direction) => onDone(direction > 0));
  return (
    <div ref={swipe} className="flash-swipe flex flex-col gap-4">
      <button
        type="button"
        data-swipe={flipped ? "answer" : undefined}
        aria-pressed={flipped}
        onClick={() => setFlipped((f) => !f)}
        className={cn(
          "flip-card flex min-h-72 w-full flex-col items-center justify-center gap-4 rounded-3xl border p-6 text-center shadow-soft transition-colors",
          flipped ? "reveal border-note/40 bg-note/10" : "border-border bg-card",
        )}
      >
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {flipped ? "Odpowiedź" : "Pytanie"}
        </span>
        <span
          key={flipped ? "b" : "f"}
          className="grid gap-3 w-full min-w-0 text-lg font-medium leading-relaxed animate-in fade-in zoom-in-95"
        >
          {flipped && <StudyDrawing title={item.front} />}
          <StudyText text={flipped ? item.back : item.front} />
        </span>
        {flipped ? (
          <span className="text-xs text-muted-foreground [@media(hover:hover)]:hidden">
            Przesuń kartę lub wybierz poniżej
          </span>
        ) : (
          <span className="text-sm text-muted-foreground">
            Dotknij karty, aby odsłonić odpowiedź
          </span>
        )}
      </button>
      {flipped ? (
        <div className="grid grid-cols-2 gap-3">
          <Button
            className="again px-1 text-[13px] gap-1"
            variant="outline"
            onClick={() => onDone(false)}
          >
            <ArrowLeft size={16} aria-hidden /> Do powtórki
          </Button>
          <Button className="known" onClick={() => onDone(true)}>
            Umiem <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function QuizView({ item, onDone }: { item: QuizQuestion; onDone: DoneFn }) {
  const [sel, setSel] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const multi = item.type === "multiple";
  const ok = sel.length === item.correct.length && item.correct.every((c) => sel.includes(c));

  const toggle = (i: number) => {
    if (checked) return;
    setSel((s) => (multi ? (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]) : [i]));
  };

  return (
    <div className="flex flex-col gap-4">
      <p className={promptClass}>{item.question}</p>
      <p className="text-sm text-muted-foreground">
        {multi ? "Zaznacz wszystkie poprawne odpowiedzi." : "Zaznacz jedną odpowiedź."}
      </p>
      <div role={multi ? "group" : "radiogroup"} className="flex flex-col gap-2.5">
        {item.options.map((opt, i) => {
          const picked = sel.includes(i);
          const right = item.correct.includes(i);
          return (
            <button
              key={i}
              type="button"
              role={multi ? "checkbox" : "radio"}
              aria-checked={picked}
              disabled={checked}
              onClick={() => toggle(i)}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-base transition-colors",
                !checked && (picked ? "border-primary bg-secondary" : "border-border bg-card"),
                checked && right && "score-pop border-complete bg-complete/10",
                checked && !right && picked && "retry border-destructive bg-destructive/10",
                checked && !right && !picked && "border-border bg-card opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center border-2",
                  multi ? "rounded-md" : "rounded-full",
                  picked || (checked && right)
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border",
                  checked && !right && picked && "border-destructive bg-destructive",
                )}
              >
                {checked && !right && picked ? (
                  <X className="size-4" aria-hidden />
                ) : picked || (checked && right) ? (
                  <Check className="size-4" aria-hidden />
                ) : null}
              </span>
              <span className="min-w-0">{opt}</span>
            </button>
          );
        })}
      </div>
      {checked ? (
        <Feedback ok={ok}>
          <StudyText text={item.explanation} />
        </Feedback>
      ) : (
        <Button
          disabled={sel.length === 0}
          onClick={() => {
            setChecked(true);
            onDone(ok);
          }}
        >
          Sprawdź odpowiedź
        </Button>
      )}
    </div>
  );
}

export function TrueFalseView({ item, onDone }: { item: TrueFalseItem; onDone: DoneFn }) {
  const [answer, setAnswer] = useState<boolean | null>(null);
  const pick = (a: boolean) => {
    setAnswer(a);
    onDone(a === item.answer);
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">Oceń, czy stwierdzenie jest prawdziwe.</p>
      <p className={promptClass}>{item.statement}</p>
      {answer === null ? (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => pick(true)}>
            Prawda
          </Button>
          <Button variant="outline" onClick={() => pick(false)}>
            Fałsz
          </Button>
        </div>
      ) : (
        <Feedback ok={answer === item.answer}>
          <p className="font-medium">
            To stwierdzenie jest {item.answer ? "prawdziwe" : "fałszywe"}.
          </p>
          <StudyText text={item.explanation} />
        </Feedback>
      )}
    </div>
  );
}

export function MatchingView({ item, onDone }: { item: MatchingItem; onDone: DoneFn }) {
  const [lefts] = useState(() => shuffle(item.pairs.map((_, i) => i)));
  const [rights] = useState(() => shuffle(item.pairs.map((_, i) => i)));
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [doneL, setDoneL] = useState<number[]>([]);
  const [doneR, setDoneR] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const finished = doneL.length === item.pairs.length;

  const evaluate = (l: number, r: number) => {
    if (item.pairs[l]?.right === item.pairs[r]?.right) {
      const next = [...doneL, l];
      setDoneL(next);
      setDoneR((d) => [...d, r]);
      setSelL(null);
      setSelR(null);
      if (next.length === item.pairs.length) onDone(mistakes === 0);
    } else {
      setMistakes((m) => m + 1);
      setWrong(true);
      timer.current = setTimeout(() => {
        setWrong(false);
        setSelL(null);
        setSelR(null);
      }, 700);
    }
  };

  const tap = (side: "l" | "r", i: number) => {
    if (wrong || finished) return;
    if (side === "l") {
      setSelL(i);
      if (selR !== null) evaluate(i, selR);
    } else {
      setSelR(i);
      if (selL !== null) evaluate(selL, i);
    }
  };

  const cell = (side: "l" | "r", i: number, text: string) => {
    const done = (side === "l" ? doneL : doneR).includes(i);
    const selected = (side === "l" ? selL : selR) === i;
    return (
      <button
        key={`${side}${i}`}
        type="button"
        disabled={done}
        aria-pressed={selected}
        onClick={() => tap(side, i)}
        className={cn(
          "min-h-16 rounded-2xl border px-3 py-2.5 text-left text-base leading-normal transition-colors",
          done && "score-pop border-complete/40 bg-complete/10 text-complete",
          !done && !selected && "border-border bg-card",
          !done && selected && !wrong && "border-primary bg-secondary ring-2 ring-primary/30",
          !done && selected && wrong && "border-destructive bg-destructive/10",
        )}
      >
        {text}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <p className={promptClass}>{item.title}</p>
      <p className="text-sm text-muted-foreground">
        Dotknij elementu po lewej, a potem pasującego elementu po prawej.
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-2.5">
          {lefts.map((i) => cell("l", i, item.pairs[i]?.left ?? ""))}
        </div>
        <div className="flex flex-col gap-2.5">
          {rights.map((i) => cell("r", i, item.pairs[i]?.right ?? ""))}
        </div>
      </div>
      {finished ? (
        <Feedback
          ok={mistakes === 0}
          title={
            mistakes === 0 ? "Wszystko dopasowane bez pomyłek!" : `Dopasowane, pomyłki: ${mistakes}`
          }
        >
          {item.explanation ? <StudyText text={item.explanation} /> : null}
        </Feedback>
      ) : null}
    </div>
  );
}

export function MemoryView({ item, onDone }: { item: MemoryItem; onDone: DoneFn }) {
  const [cards] = useState(() =>
    shuffle(
      item.pairs.flatMap((p, pair) => [
        { pair, text: p.term, term: true },
        { pair, text: p.definition, term: false },
      ]),
    ),
  );
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const finished = matched.length === item.pairs.length;

  const tap = (i: number) => {
    const card = cards[i];
    if (!card || open.length === 2 || open.includes(i) || matched.includes(card.pair)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const first = cards[next[0] ?? -1];
    if (first && first.pair === card.pair) {
      const m = [...matched, card.pair];
      setMatched(m);
      setOpen([]);
      if (m.length === item.pairs.length) onDone(true);
    } else {
      timer.current = setTimeout(() => setOpen([]), 1000);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className={promptClass}>{item.title}</p>
      <p className="text-sm text-muted-foreground">
        Odkrywaj po dwie karty i łącz pojęcia z definicjami. Ruchy: {moves}
      </p>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {cards.map((c, i) => {
          const done = matched.includes(c.pair);
          const shown = done || open.includes(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => tap(i)}
              aria-label={shown ? c.text : `Zakryta karta ${i + 1}`}
              className={cn(
                "flex min-h-28 items-center justify-center rounded-2xl border p-2.5 text-center text-base leading-normal transition-colors",
                !shown && "border-primary/30 bg-primary text-primary-foreground",
                shown && !done && "reveal border-primary bg-card",
                done && "score-pop border-complete/40 bg-complete/10 text-complete",
                shown && c.term && "font-semibold",
              )}
            >
              {shown ? c.text : <Leaf className="size-6 opacity-70" aria-hidden />}
            </button>
          );
        })}
      </div>
      {finished ? (
        <Feedback
          ok
          title={`Wszystkie pary odnalezione w ${moves} ${plural(moves, "ruchu", "ruchach", "ruchach")}`}
        />
      ) : null}
    </div>
  );
}

export function OrderingView({ item, onDone }: { item: OrderingItem; onDone: DoneFn }) {
  const [order, setOrder] = useState(() => {
    const idx = item.steps.map((_, i) => i);
    let s = shuffle(idx);
    for (let n = 0; n < 10 && s.every((v, i) => v === i); n++) s = shuffle(idx);
    return s;
  });
  const [checked, setChecked] = useState(false);
  const rowOk = (pos: number) => item.steps[order[pos] ?? -1] === item.steps[pos];
  const ok = order.every((_, pos) => rowOk(pos));

  const move = (pos: number, dir: -1 | 1) => {
    const to = pos + dir;
    if (checked || to < 0 || to >= order.length) return;
    setOrder((o) => {
      const n = [...o];
      const a = n[pos];
      const b = n[to];
      if (a === undefined || b === undefined) return o;
      n[pos] = b;
      n[to] = a;
      return n;
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <p className={promptClass}>{item.title}</p>
      <p className="text-sm text-muted-foreground">
        Przesuwaj etapy strzałkami, aż ułożą się we właściwej kolejności.
      </p>
      <ol className="flex flex-col gap-2.5">
        {order.map((step, pos) => (
          <li
            key={step}
            className={cn(
              "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-2.5 pl-4 transition-colors",
              !checked && "border-border",
              checked &&
                (rowOk(pos)
                  ? "border-primary bg-secondary"
                  : "border-destructive bg-destructive/10"),
            )}
          >
            <span className="font-display text-lg font-semibold text-primary">{pos + 1}</span>
            <span className="text-base leading-normal">{item.steps[step]}</span>
            {checked ? (
              <span className="px-2">
                {rowOk(pos) ? (
                  <Check className="size-5 text-primary" aria-hidden />
                ) : (
                  <X className="size-5 text-destructive" aria-hidden />
                )}
              </span>
            ) : (
              <span className="flex gap-1.5">
                <button
                  type="button"
                  aria-label={`Przesuń etap ${pos + 1} w górę`}
                  disabled={pos === 0}
                  onClick={() => move(pos, -1)}
                  className="flex size-11 items-center justify-center rounded-xl bg-secondary text-foreground disabled:opacity-30"
                >
                  <ArrowUp className="size-5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Przesuń etap ${pos + 1} w dół`}
                  disabled={pos === order.length - 1}
                  onClick={() => move(pos, 1)}
                  className="flex size-11 items-center justify-center rounded-xl bg-secondary text-foreground disabled:opacity-30"
                >
                  <ArrowDown className="size-5" aria-hidden />
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {checked ? (
        <Feedback ok={ok}>
          {ok ? null : (
            <>
              <p className="font-medium">Właściwa kolejność:</p>
              <ol className="list-decimal space-y-1 pl-5">
                {item.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </>
          )}
          <StudyText text={item.explanation} />
        </Feedback>
      ) : (
        <Button
          onClick={() => {
            setChecked(true);
            onDone(ok);
          }}
        >
          Sprawdź kolejność
        </Button>
      )}
    </div>
  );
}

export function ExamView({ item, onDone }: { item: ExamTask; onDone: DoneFn }) {
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [points, setPoints] = useState<number | null>(null);
  const pts = `${item.maxPoints} ${plural(item.maxPoints, "punkt", "punkty", "punktów")}`;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-medium text-muted-foreground">Zadanie maturalne · {pts}</p>
      <p className="whitespace-pre-line text-base leading-relaxed text-foreground">{item.prompt}</p>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Twoja odpowiedź
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          readOnly={revealed}
          rows={6}
          placeholder="Napisz odpowiedź tak, jak na maturze…"
          className="rounded-2xl border border-input bg-card p-4 text-base font-normal leading-relaxed outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
      {revealed ? (
        <>
          <div className="space-y-4 rounded-2xl border border-border bg-secondary p-4 text-base leading-relaxed animate-in fade-in">
            <div>
              <p className="font-semibold">Wzorcowa odpowiedź</p>
              <p className="mt-1 whitespace-pre-line">{item.modelAnswer}</p>
            </div>
            <div>
              <p className="font-semibold">Kryteria przyznawania punktów</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {item.criteria.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold">Wyjaśnienie</p>
              <StudyText text={item.explanation} />
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Ile punktów sobie przyznajesz?</p>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: item.maxPoints + 1 }, (_, p) => (
                <button
                  key={p}
                  type="button"
                  disabled={points !== null}
                  aria-pressed={points === p}
                  aria-label={`${p} ${plural(p, "punkt", "punkty", "punktów")}`}
                  onClick={() => {
                    setPoints(p);
                    onDone(p === item.maxPoints, { points: p, maxPoints: item.maxPoints });
                  }}
                  className={cn(
                    "flex size-14 items-center justify-center rounded-2xl border text-lg font-semibold transition-colors",
                    points === p
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card",
                    points !== null && points !== p && "opacity-40",
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            {points !== null ? (
              <p role="status" className="mt-3 text-sm text-muted-foreground">
                Zapisano wynik: {points}/{item.maxPoints}.
                {points < item.maxPoints ? " Zadanie wróci w powtórkach." : ""}
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <Button disabled={!answer.trim()} onClick={() => setRevealed(true)}>
          Pokaż wzorcową odpowiedź
        </Button>
      )}
    </div>
  );
}
