import { TopicNav } from "@/components/TopicNav";
import { slug } from "@/lib/topics";
import { GradeTabs } from "@/components/GradeTabs";
import { byNumber, textbook } from "@/lib/textbook";

import { Reveal } from "@/components/Reveal";
import { StudyMedia } from "@/components/StudyMedia";
import { Emoji } from "@/components/Emoji";
import { Search } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { LayoutGrid, ChevronRight, ChevronDown, ExternalLink } from "lucide-react";
import { StudyNav, ModuleIcon } from "@/components/study-nav";
import { useViewState } from "@/lib/view-state";
import { useAppData } from "@/lib/store";
import { pageHead } from "@/lib/head";

import { sections } from "@/lib/checklist";
import { channel, filmAuthor, filmsForTopics, videos } from "@/lib/videos";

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
                <div key={t.num} className="mb-5 last:mb-0">
                  {!initial && (
                    <h2 className="text-base leading-snug">
                      {byNumber.has(t.num) ? (
                        <Link
                          className="flex items-center justify-between gap-2 min-h-11 py-2 px-1"
                          to="/biologia/$slug"
                          params={{ slug: slug(byNumber.get(t.num)!) }}
                        >
                          {t.title}
                          <ChevronRight aria-hidden size={16} className="text-muted-foreground" />
                        </Link>
                      ) : (
                        t.title
                      )}
                    </h2>
                  )}
                  <StudyMedia
                    key={filter}
                    films={t.films}
                    number={t.num}
                    showAll={filter !== "Polecane" || !!q}
                  />
                </div>
              ))}
            </Reveal>
          </section>
        );
      })}
    </div>
  );
}
