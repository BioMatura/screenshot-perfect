import { TopicNav } from "@/components/TopicNav";
import { slug } from "@/lib/topics";
import { GradeTabs } from "@/components/GradeTabs";
import { byNumber, textbook } from "@/lib/textbook";

import { Reveal } from "@/components/Reveal";
import { LessonAssistant } from "@/components/LessonAssistant";
import { Emoji } from "@/components/Emoji";
import { Search } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { LayoutGrid, ChevronDown, ExternalLink, NotebookPen, Play, Copy } from "lucide-react";
import { StudyNav, ModuleIcon } from "@/components/study-nav";
import { useViewState } from "@/lib/view-state";
import { useAppData, saveVideoNote, getData } from "@/lib/store";
import { pageHead } from "@/lib/head";

import { sections } from "@/lib/checklist";
import { channel, filmAuthor, filmsForTopics, videos, watchUrl, type Film } from "@/lib/videos";

export const Route = createFileRoute("/filmy")({
  component: Library,
  validateSearch: (s): { dzial?: number } =>
    Number.isInteger(Number(s["dzial"])) &&
    (sections[Number(s["dzial"]) - 1] || byNumber.has(Number(s["dzial"])))
      ? { dzial: Number(s["dzial"]) }
      : {},
  head: () => pageHead("/filmy"),
});
function Library() {
  const { dzial } = Route.useSearch();
  return <Films key={dzial ?? "all"} initial={dzial} />;
}
function norm(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}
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

function Films({ initial }: { initial: number | undefined }) {
  const { data } = useAppData();
  // Keep old shared links to a specific section working.
  const legacy = initial && !byNumber.has(initial) ? sections[initial - 1] : undefined;
  const plan =
    legacy && initial
      ? [
          {
            number: initial,
            icon: legacy.module,
            label: "Biologia",
            title: legacy.title,
            topics: [{ num: initial, ids: [initial], title: legacy.title }],
          },
        ]
      : textbook;
  const groups = [
    ...plan,
    {
      number: 8,
      icon: 8,
      label: "",
      title: "Całe arkusze",
      topics: [{ num: 0, ids: [0], title: "Arkusze maturalne" }],
    },
  ];
  const current = initial
    ? plan.flatMap((g) => g.topics).find((t) => t.ids.includes(initial))
    : undefined;
  const [query, search] = useViewState("query", "");
  const [filter, setFilter] = useViewState("filter", "Polecane");
  const [note, setNote] = useViewState("note", "");
  const [open, setOpen] = useViewState("open", undefined as number | undefined);
  const q = norm(query.trim());
  const filtered = videos.filter((v) =>
    filter === "Notatki"
      ? !!data.videoNotes?.[v.id]
      : filter === "Polecane"
        ? v.kind === "Lekcja"
        : filter === v.kind,
  );
  const matches = filtered.filter(
    (v) =>
      !q ||
      norm(
        [
          v.title,
          v.kind,
          filmAuthor(v),
          !v.author ? "Ania od biologii @aniodbiologii" : "",
          data.videoNotes?.[v.id],
          ...v.topics.map((t) => sections[t - 1]?.title),
        ].join(" "),
      ).includes(q),
  );
  function renderFilm(v: Film, topic: number) {
    const noteKey = topic + ":" + v.id;
    return (
      <div data-guide="film" key={v.id} className="border-t mx-3">
        <div className="pb-1">
          <a
            href={watchUrl(v.id, v.start)}
            target="_blank"
            rel="noreferrer"
            className="flex min-w-0 items-center gap-3 pt-3 pb-2 text-sm leading-snug font-semibold [overflow-wrap:anywhere]"
          >
            <span className="grid size-9 place-items-center rounded-full bg-film/15 text-film shrink-0">
              <Play size={16} fill="currentColor" aria-hidden />
            </span>
            <span>
              {v.title}
              <span className="block text-xs text-muted-foreground font-medium mt-0.5">
                {v.kind} · {filmAuthor(v)}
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
          <div className="grid grid-cols-2 gap-1">
            {" "}
            <button
              data-guide="note"
              title={data.videoNotes?.[v.id] ? "Edytuj notatkę" : "Dodaj notatkę"}
              aria-expanded={note === noteKey}
              aria-label={"Notatka · " + v.title}
              onClick={() => setNote(note === noteKey ? "" : noteKey)}
              className={`min-h-11 flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-note ${note === noteKey ? "bg-note/15" : "active:bg-note/10"}`}
            >
              <NotebookPen size={16} />
              {note === noteKey
                ? "Zwiń notatkę"
                : data.videoNotes?.[v.id]
                  ? "Moja notatka"
                  : "Dodaj notatkę"}
            </button>
            <LessonAssistant film={v} topic={topic} />
          </div>
        </div>
        <Reveal open={note === noteKey}>
          <Notes film={v} />
        </Reveal>
      </div>
    );
  }
  const rows = groups
    .filter(
      (g) =>
        initial ||
        q ||
        filter === "Notatki" ||
        g.number === 8 ||
        Math.floor(g.number / 100) === (data.settings.grade ?? 1),
    )
    .map(({ title, number, icon, label, topics }) => {
      const used = new Set<string>();
      const parts = topics
        .filter((t) => !initial || t.ids.includes(initial))
        .map((t) => {
          const films = filmsForTopics(
            t.ids,
            q && norm(label + " " + title + " " + t.title).includes(q) ? filtered : matches,
            filter === "Notatki" || filter === "Zadania",
          );
          films.forEach((v) => used.add(v.id));
          return { ...t, films };
        })
        .filter((t) => t.films.length);
      return { num: number, icon, label, title, parts, count: used.size };
    })
    .filter((r) => r.count);
  return (
    <div className="stack gap-3">
      {initial && byNumber.has(initial) ? (
        <TopicNav topic={byNumber.get(initial)!} films />
      ) : (
        <StudyNav />
      )}
      <div>
        <h1 className="text-xl">
          <Emoji>🎬</Emoji> {current?.title ?? "Filmy i notatki"}
        </h1>
        <div className="flex items-center justify-between gap-1 text-xs">
          {initial ? (
            <Link to="/filmy" search={{}} className="plain text-xs gap-1">
              <LayoutGrid size={14} />
              Wszystkie filmy
            </Link>
          ) : (
            <span>Według podręcznika</span>
          )}
          <a href={channel} target="_blank" rel="noreferrer" className="plain text-xs gap-1">
            @aniodbiologii <ExternalLink size={13} />
          </a>
        </div>
      </div>
      {!initial && (
        <GradeTabs
          onSelect={() => {
            search("");
            setFilter("Polecane");
            setOpen(undefined);
          }}
        />
      )}
      <div className="relative">
        <Search
          size={17}
          aria-hidden
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground"
        />{" "}
        <input
          className="field pl-9"
          type="search"
          aria-label="Szukaj filmu, kanału lub notatki"
          placeholder="Szukaj filmu, kanału lub notatki…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div data-guide="filmFilters" className="switcher grid-cols-3">
        {["Polecane", "Zadania", "Notatki"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className="text-xs sm:text-sm"
          >
            {f}
          </button>
        ))}
      </div>
      {!rows.length && (
        <p className="hint">
          {filter === "Notatki" && !query
            ? "Wybierz „Dodaj notatkę” pod filmem w zakładce „Polecane”."
            : "Brak pasujących nagrań."}
        </p>
      )}
      {rows.map((r) => {
        const show = rows.length === 1 || open === r.num;
        return (
          <section key={r.num} className={show ? "space-y-2" : "rounded-2xl bg-card border"}>
            {rows.length > 1 && (
              <button
                className="flex gap-2.5 items-center w-full text-left px-3 py-3 font-bold leading-snug rounded-2xl aria-expanded:bg-secondary aria-expanded:text-foreground"
                aria-expanded={show}
                onClick={() => setOpen(show ? undefined : r.num)}
              >
                <ModuleIcon number={r.icon} />
                <span className="flex-1">
                  {r.label && (
                    <span className="block text-xs font-medium mb-0.5 text-muted-foreground">
                      {r.label}
                    </span>
                  )}
                  {r.title}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">{r.count}</span>
                <ChevronDown size={16} className={show ? "rotate-180" : ""} />
              </button>
            )}
            <Reveal open={show}>
              {r.parts.map((t) => (
                <div key={t.num} className="rounded-2xl bg-card border mb-3 last:mb-0">
                  <h2 className="text-base px-3 pt-3 leading-snug">
                    {initial ? (
                      r.label + " · Filmy"
                    ) : rows.length === 1 && r.label ? (
                      r.label + " · " + t.title
                    ) : byNumber.has(t.num) ? (
                      <span className="flex gap-2 items-baseline">
                        <span className="shrink-0 text-xs tabular-nums rounded-md bg-secondary text-primary px-2 py-1">
                          {t.title.split(" ")[0]}
                        </span>
                        {t.title.slice(t.title.indexOf(" ") + 1)}
                      </span>
                    ) : (
                      t.title
                    )}
                  </h2>
                  {byNumber.has(t.num) && (
                    <Link
                      className="plain text-xs px-3 text-question"
                      to="/biologia/$slug"
                      params={{ slug: slug(byNumber.get(t.num)!) }}
                    >
                      Karta tematu i pytanie →
                    </Link>
                  )}
                  {t.films.map((v) =>
                    renderFilm(v, t.ids.find((id) => v.topics.includes(id)) ?? t.num),
                  )}
                </div>
              ))}
            </Reveal>
          </section>
        );
      })}
    </div>
  );
}
