import { useEffect, useRef, useState } from "react";
import { Link, useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ChevronLeft, ChevronRight, ListTree, Check, X } from "lucide-react";
import { bookTopics, textbook } from "@/lib/textbook";
import { slug, type Topic } from "@/lib/topics";
import { useAppData } from "@/lib/store";
import { Modal } from "./ui-kit";

function fold(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l").trim();
}
const searchRows = bookTopics.map((topic) => ({
  topic,
  keywords: fold(topic.title + " " + topic.moduleTitle),
}));

export function TopicNav({ topic, films = false }: { topic: Topic; films?: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const back = useCanGoBack();
  const navigate = useNavigate();
  const index = bookTopics.indexOf(topic);
  const arrow = "grid place-items-center size-11 shrink-0 rounded-full bg-secondary text-primary";
  const go = (t: Topic) =>
    films
      ? { to: "/filmy" as const, search: { dzial: t.num } }
      : { to: "/biologia/$slug" as const, params: { slug: slug(t) } };
  useEffect(() => {
    setOpen(false);
    try {
      localStorage.setItem("biomatura:section", topic.items[0]!.id);
    } catch {
      /* optional bookmark */
    }
  }, [topic]);
  return (
    <>
      <nav
        aria-label="Nawigacja po tematach"
        className="sticky top-0 z-30 bg-background pt-[env(safe-area-inset-top)] -mt-[env(safe-area-inset-top)] flex items-center gap-1.5 py-1 border-b"
      >
        {back ? (
          <button
            aria-label="Wstecz"
            onClick={() => router.history.back()}
            className="grid place-items-center size-11"
          >
            <ArrowLeft size={20} />
          </button>
        ) : (
          <Link
            aria-label="Wszystkie tematy"
            to="/wymagania"
            className="grid place-items-center size-11"
          >
            <ArrowLeft size={20} />
          </Link>
        )}
        <button
          ref={trigger}
          aria-haspopup="dialog"
          className="flex-1 flex items-center gap-2 min-h-12 text-left text-primary"
          onClick={() => setOpen(true)}
        >
          <ListTree size={19} aria-hidden />
          <span className="text-sm font-semibold">
            Spis tematów
            <span className="block text-xs text-muted-foreground font-medium">
              Część {topic.grade} · {topic.title.split(" ")[0]}
            </span>
          </span>
        </button>
        {[-1, 1].map((offset) => {
          const next = bookTopics[index + offset];
          const Icon = offset < 0 ? ChevronLeft : ChevronRight;
          const label = offset < 0 ? "Poprzedni temat" : "Następny temat";
          return next ? (
            <Link
              key={offset}
              {...go(next)}
              aria-label={label + " · " + next.title}
              title={next.title}
              className={arrow}
            >
              <Icon size={20} />
            </Link>
          ) : (
            <button key={offset} disabled aria-label={label} className={arrow + " opacity-30"}>
              <Icon size={20} />
            </button>
          );
        })}
      </nav>
      <Modal
        open={open}
        title="Spis tematów"
        description="Wybierz rozdział lub szukaj we wszystkich częściach."
        hideDescription
        focusDialogOnOpen
        onClose={() => setOpen(false)}
        restoreFocus={() => trigger.current?.focus({ preventScroll: true })}
      >
        <button
          className="stamp absolute top-4 right-4"
          aria-label="Zamknij spis"
          onClick={() => setOpen(false)}
        >
          <X size={18} />
        </button>
        <Picker
          key={topic.num}
          topic={topic}
          choose={(t) => {
            setOpen(false);
            if (t !== topic) void navigate(go(t));
          }}
        />
        <Link
          to="/wymagania"
          className="plain justify-center text-sm"
          onClick={() => setOpen(false)}
        >
          Wszystkie tematy i postępy <ChevronRight size={16} />
        </Link>
      </Modal>
    </>
  );
}
function Picker({ topic, choose }: { topic: Topic; choose: (t: Topic) => void }) {
  const { data } = useAppData();
  const [query, setQuery] = useState("");
  const [chapter, setChapter] = useState(topic.grade * 100 + topic.chapter);
  const grade = Math.floor(chapter / 100);
  const term = fold(query);
  const results = term
    ? searchRows
        .filter((row) => term.split(/\s+/).every((word) => row.keywords.includes(word)))
        .map((row) => row.topic)
    : textbook.find((g) => g.number === chapter)!.topics;
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const current = box.querySelector<HTMLElement>('[aria-current="page"]');
    box.scrollTop =
      !term && current ? current.offsetTop - (box.clientHeight - current.offsetHeight) / 2 : 0;
  }, [chapter, term]);
  return (
    <>
      <input
        className="field"
        type="search"
        aria-label="Szukaj we wszystkich częściach"
        placeholder="Szukaj we wszystkich częściach"
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
      />
      {term ? (
        <p className="hint" role="status">
          Liczba wyników · {results.length}
        </p>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-1 bg-secondary rounded-2xl p-1">
            {[1, 2, 3, 4].map((n) => (
              <button
                key={n}
                className="min-h-11 rounded-xl text-sm font-semibold aria-pressed:bg-card aria-pressed:text-primary"
                aria-pressed={grade === n}
                onClick={() =>
                  setChapter(n === topic.grade ? n * 100 + topic.chapter : n * 100 + 1)
                }
              >
                Cz. {n}
              </button>
            ))}
          </div>
          <select
            aria-label="Rozdział"
            className="field w-full truncate"
            value={chapter}
            onChange={(e) => setChapter(Number(e.currentTarget.value))}
          >
            {textbook
              .filter((g) => Math.floor(g.number / 100) === grade)
              .map((g) => (
                <option key={g.number} value={g.number}>
                  {g.number % 100}. {g.title}
                </option>
              ))}
          </select>
        </>
      )}
      <div
        ref={list}
        className="relative max-h-[39dvh] overflow-y-auto overscroll-contain divide-y"
      >
        {results.map((t) => (
          <button
            key={t.num}
            aria-current={t === topic ? "page" : undefined}
            className="w-full text-left flex gap-2 items-center min-h-12 p-2 text-sm aria-[current=page]:bg-secondary aria-[current=page]:rounded-xl"
            onClick={() => choose(t)}
          >
            <span className="flex-1">
              {(term || t === topic) && (
                <span className="block text-xs font-semibold text-primary">
                  {term && "Część " + t.grade + " · "}
                  {t === topic ? "Tutaj jesteś" : t.moduleTitle}
                </span>
              )}
              {t.title}
            </span>
            {data.planDone?.[t.items[0]!.id] && (
              <Check size={18} aria-label="Przerobiono" className="text-primary shrink-0" />
            )}
          </button>
        ))}
        {!results.length && (
          <p className="hint py-4">Nie znaleziono tematu. Spróbuj krótszego hasła.</p>
        )}
      </div>
    </>
  );
}
