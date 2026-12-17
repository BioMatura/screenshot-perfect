import { ChapterMap } from "@/components/ChapterMap";
import { slug } from "@/lib/topics";
import { GradeTabs } from "@/components/GradeTabs";
import { bookChecks, textbook } from "@/lib/textbook";

import { Disclosure, Reveal } from "@/components/Reveal";
import { Emoji } from "@/components/Emoji";
import { Search } from "lucide-react";
import { filmsForTopics } from "@/lib/videos";
import { PlayCircle } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ExternalLink, BookOpen, Check, Bookmark, ArrowRight } from "lucide-react";
import { ckeGuide, curriculum } from "@/lib/plan";

import { useAppData, updateSettings, togglePlan } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { ProgressBar } from "@/components/ui-kit";
import { StudyNav, ModuleIcon } from "@/components/study-nav";
import { useViewState } from "@/lib/view-state";
export const Route = createFileRoute("/wymagania")({
  component: Requirements,
  head: () => pageHead("/wymagania"),
});
function normalize(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}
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
  const [query, setQuery] = useViewState("query", "");
  const [filter, setFilter] = useViewState("filter", "Wszystkie");
  const [bookmark, saveBookmark] = useState(readBookmark);
  const [opened, open] = useViewState<number | null>("opened", null);
  const [selected, select] = useViewState<string | null>("selected", null);
  const plan = textbook;
  const lastGroup = plan.find((g) =>
    g.topics.some(
      (s) =>
        s.items.some((item) => item.id === bookmark) ||
        s.related.some((item) => item.id === bookmark),
    ),
  );
  const last = lastGroup?.topics.find(
    (s) =>
      s.items.some((item) => item.id === bookmark) ||
      s.related.some((item) => item.id === bookmark),
  );
  const search = normalize(query.trim());
  const items = bookChecks;
  const count = items.filter((g) => done[g.id]).length;
  const rows = plan
    .filter((g) => search || Math.floor(g.number / 100) === (data.settings.grade ?? 1))
    .map(({ title, number, icon, label, topics: group }) => {
      const all = group.flatMap((s) => s.items);
      const requirements = new Set(group.flatMap((s) => s.related).map((item) => item.id));
      const visible = group.filter(
        (s) =>
          (filter === "Wszystkie" || (filter === "Umiem") === !!done[s.items[0]!.id]) &&
          normalize([label, title, s.title, ...s.related.map((r) => r.text)].join(" ")).includes(
            search,
          ),
      );
      return {
        number,
        icon,
        label,
        title,
        all,
        visible,
        mastered: all.filter((g) => done[g.id]).length,
        lessons: data.lessons.filter(
          (l) =>
            !l.demo &&
            (String(l.moduleNumber) === group[0]?.moduleNumber ||
              l.requirements.some((r) => requirements.has(r.id))),
        ),
      };
    })
    .filter((r) => r.visible.length);
  function choose(id: string | null) {
    select(id);
    remember(id);
  }
  function remember(id: string | null) {
    if (id) {
      saveBookmark(id);
      try {
        localStorage.setItem(bookmarkKey, id);
      } catch {
        /* optional */
      }
    }
  }
  function resume() {
    const target = last?.items[0]?.id;
    if (!lastGroup || !target) return;
    setFilter("Wszystkie");
    setQuery("");
    updateSettings({ grade: Math.floor(lastGroup.number / 100) });
    open(lastGroup.number);
    select(target);
    requestAnimationFrame(() =>
      document.getElementById(target)?.scrollIntoView({ block: "start" }),
    );
  }
  return (
    <div className="stack gap-3">
      <StudyNav />
      <section className="rounded-3xl bg-secondary p-4 space-y-2">
        <div className="row justify-between">
          <h1 className="text-xl">
            <Emoji>🎯</Emoji> Tematy z podręcznika
          </h1>
          <b className="text-sm tabular-nums">
            {count} / {items.length}
          </b>
        </div>
        <ProgressBar value={count} max={items.length} label="Zaznaczone punkty" />
        <div className="text-xs text-muted-foreground space-y-1">
          <p>Dotknij książki, aby otworzyć kartę tematu. Nazwa rozwija wymagania i filmy.</p>
          <div className="flex flex-wrap gap-x-4">
            <a className="plain text-xs" href={ckeGuide} target="_blank" rel="noreferrer">
              Informator CKE <ExternalLink size={14} />
            </a>
            <a
              className="plain text-xs"
              href={curriculum + "#page=248"}
              target="_blank"
              rel="noreferrer"
            >
              Podstawa programowa <ExternalLink size={14} />
            </a>
          </div>
        </div>
        {last && (
          <button
            onClick={resume}
            className="flex items-center w-full text-left text-sm font-semibold gap-2 min-h-11 rounded-xl bg-card px-3 py-2"
          >
            <Bookmark className="shrink-0 text-primary" size={16} />
            Wróć · {"Cz. " + last.grade + " · "}
            {last.title}
            <ArrowRight size={16} className="shrink-0 ml-auto" />
          </button>
        )}
      </section>
      <ChapterMap />
      <GradeTabs
        onSelect={() => {
          setQuery("");
          open(null);
          select(null);
          setFilter("Wszystkie");
        }}
      />
      <div className="relative">
        <Search
          size={17}
          aria-hidden
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground"
        />{" "}
        <input
          type="search"
          className="field pl-9"
          placeholder="Szukaj, np. fotosynteza"
          aria-label="Szukaj w planie"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            open(null);
            select(null);
          }}
        />
      </div>
      <div
        data-guide="requirementFilters"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-secondary p-1"
      >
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
        {rows.map(({ title, number, icon, label, all, visible, lessons, mastered }) => {
          const expanded = search ? opened !== -number : opened === number;
          return (
            <section data-guide="module" key={number} className="rounded-2xl bg-card border">
              <button
                aria-expanded={expanded}
                onClick={() => {
                  open(search ? (expanded ? -number : null) : expanded ? null : number);
                  select(null);
                }}
                className="flex w-full items-center gap-2.5 p-3 text-left"
              >
                <ModuleIcon number={icon} />
                <span className="flex-1 text-sm font-semibold">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {label} {mastered === all.length && <Check size={14} />}
                  </span>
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
              <Reveal open={expanded}>
                <div className="px-3">
                  {lessons.length > 0 && (
                    <Disclosure
                      className="rounded-xl bg-secondary px-3 mb-2"
                      summaryClass="text-xs font-semibold py-3"
                      label={<>Lekcje powiązane z wymaganiami ({lessons.length})</>}
                    >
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
                    </Disclosure>
                  )}
                  {visible.map((s) => {
                    const id = s.items[0]!.id;
                    const topic = s.num;

                    const checks = s.related;
                    const filmCount = filmsForTopics(s.ids).length;
                    const show =
                      selected === id || (!!search && visible.length === 1 && selected === null);

                    return (
                      <div
                        key={id}
                        id={id}
                        className="border-t scroll-mt-[calc(4rem+env(safe-area-inset-top))]"
                      >
                        <div className="flex items-center">
                          <label className="min-h-11 w-10 flex items-center shrink-0">
                            <input
                              type="checkbox"
                              className="size-5 accent-primary"
                              aria-label={"Przerobiono " + s.title}
                              checked={!!done[id]}
                              onChange={() => {
                                togglePlan(id);
                                remember(id);
                              }}
                            />
                          </label>
                          <button
                            aria-expanded={show}
                            className="flex w-full min-h-12 py-2 gap-2 items-center text-left text-sm font-semibold"
                            onClick={() => choose(show ? "" : id)}
                          >
                            <span className={done[id] ? "flex-1 text-primary" : "flex-1"}>
                              {s.title}
                            </span>
                            <ChevronDown size={15} className={show ? "rotate-180" : ""} />
                          </button>
                          <Link
                            to="/biologia/$slug"
                            params={{ slug: slug(s) }}
                            aria-label={"Karta tematu · " + s.title}
                            className="grid place-items-center size-11 shrink-0 text-primary rounded-xl ml-1 active:bg-secondary"
                          >
                            <BookOpen size={19} />
                          </Link>
                        </div>
                        <Reveal open={show}>
                          <div className="flex flex-wrap gap-3 items-center text-xs text-primary">
                            {filmCount > 0 && (
                              <Link
                                to="/filmy"
                                search={{ dzial: topic }}
                                className="plain text-xs rounded-xl bg-secondary px-2"
                              >
                                <PlayCircle size={16} />
                                {filmCount === 1 ? "Obejrzyj film" : "Filmy (" + filmCount + ")"}
                              </Link>
                            )}
                            {s.pages.map((page) => (
                              <a
                                key={page}
                                className="plain text-xs"
                                href={curriculum + "#page=" + page}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Podstawa · s. {page} <ExternalLink size={13} />
                              </a>
                            ))}
                          </div>

                          <p className="hint pb-2">
                            {checks.length
                              ? "Powiązane wymagania"
                              : "Brak osobnego wymagania na liście."}
                            {!filmCount && " Brak przypisanego filmu."}
                          </p>
                          {checks.map((g) => (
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
                                  choose(id);
                                }}
                              />
                              <span className="text-xs mt-0.5 text-muted-foreground tabular-nums">
                                {checks.indexOf(g) + 1}.
                              </span>
                              <span className="flex-1 text-sm leading-relaxed">{g.text}</span>
                            </label>
                          ))}
                        </Reveal>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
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
