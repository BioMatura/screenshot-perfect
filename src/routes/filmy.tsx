import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { BookOpen, ChevronDown, ExternalLink, NotebookPen, Play, Copy } from "lucide-react";
import { Back } from "@/components/catalog";
import { useAppData, saveVideoNote, getData } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { modules } from "@/lib/plan";
import { sections } from "@/lib/checklist";
import { channel, videos, watchUrl, type Film } from "@/lib/videos";

export const Route = createFileRoute("/filmy")({
  component: Library,
  validateSearch: (s): { dzial?: number } =>
    Number.isInteger(Number(s["dzial"])) && sections[Number(s["dzial"]) - 1]
      ? { dzial: Number(s["dzial"]) }
      : {},
  head: () => pageHead("Filmy", "Lekcje wideo według działów i własne notatki"),
});
function Library() {
  const { dzial } = Route.useSearch();
  return <Films key={dzial ?? "all"} initial={dzial} />;
}
function norm(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}
const topics = sections.map((s, i) => ({ num: i + 1, title: s.title, module: s.module }));
topics.push({ num: 0, title: "Arkusze maturalne", module: 8 });
const groups = [...modules, "Całe arkusze"];

function Notes({ film }: { film: Film }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const url = watchUrl(film.id);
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

function Films({ initial }: { initial: number | undefined }) {
  const { data } = useAppData();
  const [query, search] = useState("");
  const [filter, setFilter] = useState("Wszystkie");
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(initial ? sections[initial - 1]?.module : undefined);
  const q = norm(query.trim());
  const matches = videos.filter(
    (v) =>
      (filter === "Wszystkie" ||
        (filter === "Notatki" ? !!data.videoNotes?.[v.id] : filter === v.kind)) &&
      (!initial || v.topics.includes(initial)) &&
      (!q ||
        norm(
          [
            v.title,
            v.kind,
            data.videoNotes?.[v.id],
            ...v.topics.map((t) => sections[t - 1]?.title),
          ].join(" "),
        ).includes(q)),
  );
  const rows = groups
    .map((title, i) => {
      const used = new Set<string>();
      const parts = topics
        .filter((t) => t.module === i + 1 && (!initial || t.num === initial))
        .map((t) => {
          const films = matches.filter((v) => v.topics.includes(t.num) && !used.has(v.id));
          const rank = (v: Film) =>
            v.kind === "Lekcja" ? (v.topics[0] === t.num ? 0 : 1) : v.kind === "Zadania" ? 2 : 3;
          films.sort((a, b) => rank(a) - rank(b));
          films.forEach((v) => used.add(v.id));
          return { ...t, films };
        })
        .filter((t) => t.films.length);
      return { num: i + 1, title, parts, count: used.size };
    })
    .filter((r) => r.count);
  return (
    <div className="stack gap-3">
      <div className="row justify-between">
        <Back />
        <a href={channel} target="_blank" rel="noreferrer" className="plain text-sm">
          @aniodbiologii <ExternalLink size={14} />
        </a>
      </div>
      <div>
        <h1>{initial ? sections[initial - 1]?.title : "Filmy i notatki"}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Dotknij tytułu, by otworzyć YouTube. Ikona notesu otwiera notatkę, która działa też
          offline.
        </p>
        {initial && (
          <Link to="/filmy" search={{}} className="plain text-sm">
            Wszystkie moduły
          </Link>
        )}
      </div>
      <input
        className="field"
        type="search"
        aria-label="Szukaj filmu lub notatki"
        placeholder="Szukaj filmu, tematu lub notatki…"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-secondary p-1">
        {["Wszystkie", "Zadania", "Notatki"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className="min-h-10 rounded-xl text-sm font-medium aria-pressed:bg-card aria-pressed:shadow-sm"
          >
            {f}
          </button>
        ))}
      </div>
      {!matches.length && (
        <p className="hint">
          {filter === "Notatki" && !query
            ? "Dotknij ikony notesu obok filmu, aby dodać notatkę."
            : "Brak pasujących nagrań."}
        </p>
      )}
      {rows.map((r) => {
        const show = rows.length === 1 || open === r.num;
        return (
          <section key={r.num} className="rounded-2xl bg-card border">
            {rows.length > 1 && (
              <button
                className="flex gap-2 items-center w-full text-left px-3 py-3 font-semibold text-sm"
                aria-expanded={show}
                onClick={() => setOpen(show ? undefined : r.num)}
              >
                <span className="size-8 grid place-items-center rounded-xl bg-secondary text-primary shrink-0">
                  {r.num === 8 ? <BookOpen size={16} /> : r.num}
                </span>
                <span className="flex-1">{r.title}</span>
                <span className="text-xs text-muted-foreground">{r.count}</span>
                <ChevronDown size={16} className={show ? "rotate-180" : ""} />
              </button>
            )}
            {show &&
              r.parts.map((t) => (
                <div key={t.num} className="px-3">
                  <h2 className="rounded-xl bg-secondary text-sm px-3 py-2 my-1">
                    {initial
                      ? "Moduł " + r.num + " · Filmy"
                      : rows.length === 1 && r.num <= modules.length
                        ? "Moduł " + r.num + " · " + t.title
                        : t.title}
                  </h2>
                  {t.films.map((v) => (
                    <div key={v.id} className="border-b last:border-0">
                      <div className="flex gap-1 items-center">
                        <a
                          href={watchUrl(v.id)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex flex-1 items-center gap-2 py-3 text-sm font-semibold"
                        >
                          <Play size={16} className="shrink-0 text-primary" fill="currentColor" />
                          <span>
                            {v.title}
                            <span className="block text-xs text-muted-foreground font-medium mt-0.5">
                              {v.kind} · {v.duration}
                            </span>
                          </span>
                        </a>
                        <button
                          aria-expanded={note === v.id}
                          aria-label={"Notatka · " + v.title}
                          onClick={() => setNote(note === v.id ? "" : v.id)}
                          className={`size-11 grid place-items-center shrink-0 rounded-xl ${data.videoNotes?.[v.id] || note === v.id ? "bg-secondary text-primary" : "text-muted-foreground"}`}
                        >
                          <NotebookPen size={19} />
                        </button>
                      </div>
                      {note === v.id && <Notes film={v} />}
                    </div>
                  ))}
                </div>
              ))}
          </section>
        );
      })}
      <Link className="plain text-sm" to="/wymagania">
        Wymagania
      </Link>
    </div>
  );
}
