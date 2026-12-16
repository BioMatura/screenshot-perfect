import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ExternalLink, BookOpen, Check } from "lucide-react";
import { modules, plan, source } from "@/lib/plan";
import { useAppData, togglePlan } from "@/lib/store";
import { pageHead } from "@/lib/head";
import { ProgressBar } from "@/components/ui-kit";
import { Back } from "@/components/catalog";

export const Route = createFileRoute("/wymagania")({
  component: Requirements,
  head: () => pageHead("Wymagania", "Plan nauki według modułów BIOPoli"),
});

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}

function Requirements() {
  const { data } = useAppData();
  const done = data.planDone ?? {};
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Wszystkie");
  const search = normalize(query.trim());
  const count = plan.filter((g) => done[g.id]).length;
  const rows = modules
    .map((title, i) => {
      const number = i + 1;
      const topics = plan.filter((g) => g.module === number);
      const lessons = data.lessons.filter((l) => !l.demo && Number(l.moduleNumber) === number);
      const groupMatch = normalize("Moduł " + number + " " + title).includes(search);
      const visible = topics.filter(
        (g) =>
          (filter === "Wszystkie" || (filter === "Umiem") === !!done[g.id]) &&
          (groupMatch || normalize(g.title + " " + g.question).includes(search)),
      );
      return {
        title,
        number,
        topics,
        visible,
        lessons,
        mastered: topics.filter((g) => done[g.id]).length,
      };
    })
    .filter((r) => r.visible.length);
  return (
    <div className="stack gap-3">
      <div className="row justify-between">
        <Back />
        <a className="plain text-sm" href={source} target="_blank" rel="noreferrer">
          PDF BIOPoli <ExternalLink size={15} />
        </a>
      </div>
      <section className="rounded-3xl bg-secondary p-4 space-y-2">
        <div className="row justify-between">
          <h1 className="text-xl">Wymagania</h1>
          <b className="text-sm tabular-nums">
            {count} / {plan.length}
          </b>
        </div>
        <ProgressBar value={count} max={plan.length} label="Opanowane punkty planu" />
        <p className="text-xs leading-relaxed">
          Plan samooceny według modułów BIOPoli. Zaznacz, co potrafisz wyjaśnić bez notatek. Pełną
          listę wymagań CKE znajdziesz w PDF-ie.
        </p>
      </section>
      <input
        type="search"
        className="field"
        placeholder="Szukaj, np. fotosynteza"
        aria-label="Szukaj w planie"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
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
        {rows.map(({ title, number, topics, visible, lessons, mastered }) => (
          <details
            key={number + "-" + search + "-" + filter}
            open={!!search}
            className="group rounded-2xl bg-card border"
          >
            <summary className="flex items-center gap-2.5 p-3 cursor-pointer [&::-webkit-details-marker]:hidden">
              <span className="grid place-items-center rounded-xl size-9 shrink-0 bg-secondary text-primary font-semibold">
                {mastered === topics.length ? <Check size={18} /> : number}
              </span>
              <span className="flex-1 text-sm font-semibold">
                {title}
                <span className="mt-1.5 block rounded-full h-1 bg-secondary overflow-hidden">
                  <span
                    className="block h-full bg-primary transition-all"
                    style={{ width: (100 * mastered) / topics.length + "%" }}
                  />
                </span>
              </span>
              <span className="text-xs tabular-nums">
                {mastered}/{topics.length}
              </span>
              <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-3">
              {lessons.length > 0 && (
                <div className="rounded-xl bg-secondary px-3 py-2 mb-2">
                  <h2 className="text-xs">Twoje lekcje z modułu {number}</h2>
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
                </div>
              )}
              {visible.map((g) => (
                <label key={g.id} className="flex gap-3 py-3 border-t cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-5 shrink-0 accent-primary"
                    checked={!!done[g.id]}
                    onChange={() => togglePlan(g.id)}
                  />
                  <span className="flex-1 text-sm">
                    <strong className={done[g.id] ? "text-primary" : ""}>{g.title}</strong>
                    <span className="block mt-1 text-muted-foreground leading-relaxed">
                      {g.question}
                    </span>
                  </span>
                </label>
              ))}
              <div className="flex flex-wrap gap-x-3 items-center border-t">
                <span className="text-xs">PDF BIOPoli</span>
                {[...new Set(visible.map((g) => g.page))].map((page) => (
                  <a
                    key={page}
                    className="plain text-xs"
                    href={source + "#page=" + page}
                    target="_blank"
                    rel="noreferrer"
                  >
                    s. {page}
                    <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            </div>
          </details>
        ))}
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
