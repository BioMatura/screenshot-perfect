import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ExternalLink, BookOpen, Check, Bookmark, ArrowRight } from "lucide-react";
import { modules, plan, source } from "@/lib/plan";
import { sections } from "@/lib/checklist";
import { useAppData, togglePlan } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { ProgressBar } from "@/components/ui-kit";
import { Back } from "@/components/catalog";
export const Route = createFileRoute("/wymagania")({
  component: Requirements,
  head: () => pageHead("Wymagania", "Plan nauki według modułów BIOPoli"),
});
function normalize(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}
const review = modules.map((_, i) => ({
  module: i + 1,
  title: "Pytania do samooceny",
  items: plan
    .filter((g) => g.module === i + 1)
    .map((g) => ({ id: g.id, page: g.page, text: g.title + " · " + g.question })),
}));
const bookmarkKey = "biomatura:section";
function readBookmark() {
  try {
    return localStorage.getItem(bookmarkKey);
  } catch {
    return null;
  }
}
function Requirements() {
  const { data } = useAppData();
  const done = data.planDone ?? {};
  const [legacy, setLegacy] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Wszystkie");
  const [bookmark, saveBookmark] = useState(readBookmark);
  const [opened, open] = useState<number | null>(null);
  const [selected, select] = useState<string | null>(null);
  const list = legacy ? review : sections;
  const last = sections.find((s) => s.items[0]?.id === bookmark);
  const search = normalize(query.trim());
  const items = list.flatMap((s) => s.items);
  const count = items.filter((g) => done[g.id]).length;
  const rows = modules
    .map((title, i) => {
      const number = i + 1;
      const group = list.filter((s) => s.module === number);
      const all = group.flatMap((s) => s.items);
      const visible = group
        .map((s) => ({
          ...s,
          matches: s.items.filter(
            (g) =>
              (filter === "Wszystkie" || (filter === "Umiem") === !!done[g.id]) &&
              normalize("Moduł " + number + " " + title + " " + s.title + " " + g.text).includes(
                search,
              ),
          ),
        }))
        .filter((s) => s.matches.length);
      return {
        number,
        title,
        all,
        visible,
        mastered: all.filter((g) => done[g.id]).length,
        lessons: data.lessons.filter((l) => !l.demo && Number(l.moduleNumber) === number),
      };
    })
    .filter((r) => r.visible.length);
  function choose(id: string | null) {
    select(id);
    if (!legacy && id) {
      saveBookmark(id);
      try {
        localStorage.setItem(bookmarkKey, id);
      } catch {
        /* optional */
      }
    }
  }
  function resume() {
    if (!last || !bookmark) return;
    setFilter("Wszystkie");
    setQuery("");
    open(last.module);
    select(bookmark);
    requestAnimationFrame(() =>
      document.getElementById(bookmark)?.scrollIntoView({ block: "start" }),
    );
  }
  return (
    <div className="stack gap-3">
      <div className="row justify-between">
        <Back />
        <a className="plain text-sm" href={source} target="_blank" rel="noreferrer">
          PDF BIOPoli <ExternalLink size={15} />
        </a>
      </div>
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-secondary p-1">
        {["Planer BIOPoli", "Samoocena"].map((title, i) => (
          <button
            key={title}
            aria-pressed={legacy === !!i}
            onClick={() => {
              setLegacy(!!i);
              setQuery("");
              setFilter("Wszystkie");
              open(null);
              select(null);
            }}
            className="min-h-10 rounded-xl text-sm font-semibold aria-pressed:bg-card aria-pressed:shadow-sm"
          >
            {title}
          </button>
        ))}
      </div>
      <section className="rounded-3xl bg-secondary p-4 space-y-2">
        <div className="row justify-between">
          <h1 className="text-xl">{legacy ? "Samoocena" : "Wymagania"}</h1>
          <b className="text-sm tabular-nums">
            {count} / {items.length}
          </b>
        </div>
        <ProgressBar value={count} max={items.length} label="Zaznaczone punkty" />
        <p className="text-xs leading-relaxed">
          {legacy
            ? "Wcześniejsza lista pytań. Jej wyniki są liczone osobno."
            : "Jedna kratka odpowiada jednej kratce w PDF-ie. Hasła są skrócone. Numeracja zaczyna się od 1 w każdym dziale."}
        </p>
        {!legacy && last && (
          <button
            onClick={resume}
            className="flex items-center w-full text-left text-sm font-semibold gap-2 min-h-11 rounded-xl bg-card px-3 py-2"
          >
            <Bookmark className="shrink-0 text-primary" size={16} />
            Wróć do działu · {last.title}
            <ArrowRight size={16} className="shrink-0 ml-auto" />
          </button>
        )}
      </section>
      <input
        type="search"
        className="field"
        placeholder="Szukaj, np. fotosynteza"
        aria-label="Szukaj w planie"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          open(null);
          select(null);
        }}
      />
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-secondary p-1">
        {["Wszystkie", "Do nauki", "Umiem"].map((f) => (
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
      <div className="grid gap-2">
        {rows.map(({ title, number, all, visible, lessons, mastered }) => {
          const expanded = search ? opened !== -number : opened === number;
          return (
            <section key={number} className="rounded-2xl bg-card border">
              <button
                aria-expanded={expanded}
                onClick={() => {
                  open(search ? (expanded ? -number : null) : expanded ? null : number);
                  select(null);
                }}
                className="flex w-full items-center gap-2.5 p-3 text-left"
              >
                <span className="grid place-items-center rounded-xl size-9 shrink-0 bg-secondary text-primary font-semibold">
                  {mastered === all.length ? <Check size={18} /> : number}
                </span>
                <span className="flex-1 text-sm font-semibold">
                  {title}
                  <span className="mt-1.5 block rounded-full h-1 bg-secondary overflow-hidden">
                    <span
                      className="block h-full bg-primary transition-all"
                      style={{ width: (100 * mastered) / all.length + "%" }}
                    />
                  </span>
                </span>
                <span className="text-xs tabular-nums">
                  {mastered}/{all.length}
                </span>
                <ChevronDown size={16} className={expanded ? "rotate-180" : ""} />
              </button>
              {expanded && (
                <div className="px-3">
                  {lessons.length > 0 && (
                    <details className="rounded-xl bg-secondary px-3 mb-2">
                      <summary className="text-xs font-semibold py-3 cursor-pointer">
                        Lekcje z modułu {number} ({lessons.length})
                      </summary>
                      {lessons.map((l) => (
                        <Link
                          className="flex gap-2 items-center text-sm font-medium min-h-11 py-1 text-primary"
                          key={l.id}
                          to="/lekcja"
                          search={{ id: l.id }}
                        >
                          <BookOpen className="shrink-0" size={16} />
                          {l.topic}
                        </Link>
                      ))}
                    </details>
                  )}
                  {visible.map((s) => {
                    const id = s.items[0]!.id;
                    const show =
                      legacy ||
                      selected === id ||
                      (!!search && visible.length === 1 && selected === null);
                    const n = s.items.filter((g) => done[g.id]).length;
                    return (
                      <div key={id} id={id} className="border-t scroll-mt-3">
                        {!legacy && (
                          <button
                            aria-expanded={show}
                            className="flex w-full min-h-12 py-2 gap-2 items-center text-left text-sm font-semibold"
                            onClick={() => choose(show ? "" : id)}
                          >
                            <span className="flex-1">{s.title}</span>
                            <span className="text-xs text-primary">
                              {n === s.items.length ? "✓ " : ""}
                              {n}/{s.items.length}
                            </span>
                            <ChevronDown size={15} className={show ? "rotate-180" : ""} />
                          </button>
                        )}
                        {show && (
                          <>
                            <div className="flex flex-wrap gap-3 items-center text-xs text-primary">
                              {[...new Set(s.items.map((g) => g.page))].map((page) => (
                                <a
                                  key={page}
                                  className="plain text-xs"
                                  href={source + "#page=" + page}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  PDF · s. {page}
                                  <ExternalLink size={13} />
                                </a>
                              ))}
                            </div>
                            {s.matches.map((g) => (
                              <label
                                key={g.id}
                                className={`flex gap-2 px-2 py-3 items-start min-h-12 cursor-pointer border-t ${done[g.id] ? "bg-secondary/60 text-primary" : ""}`}
                              >
                                <input
                                  type="checkbox"
                                  className="size-5 shrink-0 accent-primary"
                                  checked={!!done[g.id]}
                                  onChange={() => {
                                    togglePlan(g.id);
                                    if (!legacy) choose(id);
                                  }}
                                />
                                <span className="text-xs mt-0.5 text-muted-foreground tabular-nums">
                                  {s.items.indexOf(g) + 1}.
                                </span>
                                <span className="flex-1 text-sm leading-relaxed">{g.text}</span>
                              </label>
                            ))}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
        {!rows.length && (
          <p role="status" className="hint py-4">
            {search
              ? "Brak wyników dla tych filtrów."
              : filter === "Umiem"
                ? "Tutaj pojawią się zaznaczone punkty."
                : "Wszystkie punkty planu są zaznaczone."}
          </p>
        )}
      </div>
    </div>
  );
}
