import { useEffect, useRef, useState } from "react";
import { ChevronDown, Copy, NotebookPen, Play } from "lucide-react";
import { filmAuthor, watchUrl, type Film } from "@/lib/videos";
import { byNumber } from "@/lib/textbook";
import { getData, saveVideoNote, togglePlan, useAppData } from "@/lib/store";
import { LessonAssistant } from "./LessonAssistant";
import { Reveal } from "./Reveal";
import { TopicExtras } from "./TopicSheet";

function Notes({ film }: { film: Film }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const url = watchUrl(film.id, film.start);
  useEffect(() => {
    const input = ref.current!;
    let timer: number;
    function flush() {
      clearTimeout(timer);
      if (input.value !== (getData().videoNotes?.[film.id] ?? ""))
        saveVideoNote(film.id, input.value);
    }
    function change() {
      clearTimeout(timer);
      timer = window.setTimeout(flush, 450);
    }
    input.addEventListener("input", change);
    input.addEventListener("blur", flush);
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      input.removeEventListener("input", change);
      input.removeEventListener("blur", flush);
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", flush);
    };
  }, [film.id]);
  return (
    <div className="pb-3 space-y-2">
      <textarea
        ref={ref}
        aria-label="Moja notatka"
        className="field min-h-36 resize-y"
        defaultValue={getData().videoNotes?.[film.id] ?? ""}
        placeholder="Moja notatka… np. 04:25 – ważny schemat"
      />
      <div className="flex flex-wrap justify-between items-center gap-1 text-xs">
        <span className="text-muted-foreground">Autozapis na urządzeniu</span>
        <button
          className="plain"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setMessage("Skopiowano link");
            } catch {
              setMessage(url);
            }
          }}
        >
          <Copy size={14} />
          Kopiuj link
        </button>
      </div>
      {message && (
        <p role="status" className="select-all break-all text-xs">
          {message}
        </p>
      )}
    </div>
  );
}

function formatOffset(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return (
    (minutes >= 60
      ? Math.floor(minutes / 60) + ":" + String(minutes % 60).padStart(2, "0")
      : String(minutes)) +
    ":" +
    String(seconds % 60).padStart(2, "0")
  );
}

function FilmRow({ v, topic, extra = false }: { v: Film; topic: number; extra?: boolean }) {
  const { data } = useAppData();
  const [open, setOpen] = useState(false);
  return (
    <div data-guide="film">
      <a
        href={watchUrl(v.id, v.start)}
        target="_blank"
        rel="noreferrer"
        className="flex min-w-0 items-center gap-3 py-3 text-sm leading-snug font-semibold [overflow-wrap:anywhere]"
      >
        <span className="grid size-9 place-items-center rounded-full bg-secondary text-primary shrink-0">
          <Play size={16} fill="currentColor" aria-hidden />
        </span>
        <span>
          {v.title}
          <span className="block text-xs text-muted-foreground font-medium mt-0.5">
            {filmAuthor(v)}
            {v.end
              ? " · " + formatOffset(v.start ?? 0) + "–" + formatOffset(v.end)
              : v.start
                ? " · od " + formatOffset(v.start)
                : v.duration
                  ? " · " + v.duration
                  : ""}
          </span>
        </span>
      </a>

      <div className="flex flex-wrap items-center justify-between gap-x-2 border-t">
        <button
          data-guide="note"
          aria-expanded={open}
          aria-label={"Notatka · " + v.title}
          onClick={() => setOpen(!open)}
          className="plain text-sm"
        >
          <NotebookPen size={17} aria-hidden />
          {open ? "Zwiń notatkę" : data.videoNotes?.[v.id] ? "Moja notatka" : "Dodaj notatkę"}
        </button>
        {extra && <LessonAssistant film={v} topic={topic} />}
      </div>
      <Reveal open={open}>
        <Notes film={v} />
      </Reveal>
    </div>
  );
}

export function StudyMedia({
  films,
  number,
  showAll = false,
}: {
  films: Film[];
  number: number;
  showAll?: boolean;
}) {
  const { data } = useAppData();
  const [more, setMore] = useState(false);
  const t = byNumber.get(number);
  const id = t?.items[0]?.id;
  const first = films[0];
  if (!first) return null;
  const primary = showAll || !t ? films : [first];
  return (
    <div className="rounded-2xl bg-card border px-3">
      <div className="divide-y">
        {primary.map((v) => (
          <FilmRow key={v.id} v={v} topic={number} extra={!t} />
        ))}
      </div>
      {t && id && (
        <>
          <div className="flex items-center justify-between flex-wrap gap-x-2 border-t">
            <label className="flex gap-2 min-h-12 items-center text-sm font-medium cursor-pointer has-checked:text-complete">
              <input
                type="checkbox"
                checked={!!data.planDone?.[id]}
                onChange={() => togglePlan(id)}
                className="accent-complete size-5"
              />
              Temat przerobiony
            </label>
            <button
              className="plain text-muted-foreground text-sm"
              aria-expanded={more}
              data-guide="more"
              onClick={() => setMore(!more)}
            >
              {more ? "Mniej" : "Więcej"}{" "}
              <ChevronDown size={16} aria-hidden className={more ? "rotate-180" : ""} />
            </button>
          </div>
          <Reveal open={more}>
            <div className="border-t py-2 grid gap-3">
              {primary.map((v) => (
                <div key={v.id} className="flex items-center gap-2 justify-between">
                  {primary.length > 1 && (
                    <span className="text-xs text-muted-foreground">{v.title}</span>
                  )}
                  <LessonAssistant film={v} topic={number} />
                </div>
              ))}
              {!showAll && films.length > 1 && (
                <section className="divide-y">
                  <h2 className="text-sm pb-2">Dodatkowe nagrania</h2>
                  {films.slice(1).map((v) => (
                    <FilmRow key={v.id} v={v} topic={number} extra />
                  ))}
                </section>
              )}
              <TopicExtras
                topic={t}
                renderRequirement={(item) => (
                  <label className="flex flex-1 items-start gap-2 cursor-pointer has-checked:text-complete">
                    <span className="flex-1">{item.text}</span>
                    <input
                      type="checkbox"
                      className="size-5 shrink-0 accent-complete"
                      checked={!!data.planDone?.[item.id]}
                      onChange={() => togglePlan(item.id)}
                    />
                  </label>
                )}
              />
            </div>
          </Reveal>
        </>
      )}
    </div>
  );
}
