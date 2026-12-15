import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarDays,
  ChevronRight,
  BookOpenCheck,
  Repeat2,
  Settings2,
  Moon,
  Sun,
  Sprout,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";
import { Catalog, ImportLink, LessonLink } from "@/components/catalog";
import { Button, Modal } from "@/components/ui-kit";
import { useAppData, updateSettings } from "@/lib/store";
import { computeStats, daysBetween, dueEntries, parseDay, todayStr } from "@/lib/logic";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/")({
  component: Home,
  head: () => pageHead("Start", "Twój plan nauki biologii"),
});

function Frond() {
  return (
    <svg
      viewBox="0 0 220 180"
      aria-hidden
      className="absolute overflow-visible right-0 bottom-0 h-full max-w-[48%]"
      preserveAspectRatio="xMaxYMax meet"
    >
      <defs>
        <g id="blade">
          <path d="M0 0 Q-31 -32 0 -87 Q32 -23 0 0" fill="currentColor" />
          <path
            d="M0 -1V-80 M0 -13L-11 -31 M0 -27L-13 -45 M0 -42L-10 -58 M0 -10L12 -28 M0 -26L12 -43 M0 -40L9 -56"
            fill="none"
            stroke="#233d2c"
            opacity=".48"
          />
        </g>
      </defs>
      {[
        [44, 205, 18, 1.08],
        [117, 223, 40, 1.33],
        [212, 195, -4, 0.79],
      ].map(([x, y, a, s], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}
          opacity={[0.94, 0.72, 0.48][i]}
        >
          <path d="M0 0 Q-6 -65 0 -125" stroke="#c0d19f" strokeWidth="1.7" fill="none" />
          {[-54, 56, -47, 45, -39, 37, 0].map((angle, j) => (
            <use
              key={j}
              href="#blade"
              color={["#91b082", "#c6d6a0", "#719974"][j % 3]}
              transform={`translate(-2 ${-22 - j * 16}) rotate(${angle}) scale(${1 - j * 0.055})`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
function ThemeSwitch() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const label = dark ? "Włącz tryb jasny" : "Włącz tryb ciemny";
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next ? "#0e1914" : "#487650");
    try {
      localStorage.setItem("biomatura:theme", next ? "dark" : "light");
    } catch {
      // The switch still works when storage is disabled.
    }
  }
  return (
    <button className="stamp ml-auto" aria-label={label} title={label} onClick={toggle}>
      {dark ? <Sun size={21} /> : <Moon size={21} />}
    </button>
  );
}

function Home() {
  const { data } = useAppData();
  const [open, set] = useState(false);
  const { name, examDate } = data.settings;
  const today = todayStr(),
    days = daysBetween(today, examDate),
    stats = computeStats(data, today);
  const recent = data.recent.flatMap((id) => data.lessons.filter((l) => l.id === id)).slice(0, 2);
  const due = dueEntries(data, today).length;
  return (
    <div className="stack">
      <header className="row justify-between">
        <div className="row gap-2 font-display text-xl sm:text-2xl font-bold tracking-tight">
          <Sprout size={29} className="text-primary" />
          BioMatura
        </div>
        <ThemeSwitch />
        <button className="stamp" aria-label="Ustawienia" onClick={() => set(true)}>
          <Settings2 size={21} />
        </button>
      </header>
      <h1>{name ? "Cześć, " + name + "!" : "Dzień dobry!"}</h1>
      <button
        onClick={() => set(true)}
        className="relative overflow-hidden rounded-3xl bg-(--hero) p-4 text-left text-[#fafbf7] sm:p-7"
      >
        <Frond />
        <div className="relative space-y-1 sm:space-y-2">
          <div className="text-xs font-semibold tracking-widest uppercase text-[#e7efdf]">
            Matura z biologii
          </div>
          <div className="font-display text-[2.5rem] leading-none font-semibold tracking-tight sm:text-6xl">
            {days === 0 ? (
              "Dzisiaj"
            ) : days < 0 ? (
              "Po maturze"
            ) : (
              <>
                {days} <span className="text-2xl sm:text-3xl">{days === 1 ? "dzień" : "dni"}</span>
              </>
            )}
          </div>
          <div className="row gap-2 pt-1 text-sm">
            <CalendarDays size={16} />
            {parseDay(examDate).toLocaleDateString("pl-PL", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        </div>
      </button>
      <div className="grid grid-cols-2 gap-3">
        <Link to="/powtorki" className="tile bg-secondary border-transparent">
          <div className="row">
            <Repeat2 />
            <b className="text-xl sm:text-2xl">{due}</b>
            <ChevronRight className="ml-auto" size={16} />
          </div>
          <div className="mt-1 text-[0.875rem] sm:text-sm font-medium">Powtórki na dziś</div>
        </Link>
        <Link to="/postepy" className="tile bg-muted border-transparent">
          <div className="row">
            <BookOpenCheck />
            <b className="text-xl sm:text-2xl">
              {stats.lessonsCompleted}
              <span className="text-base font-normal"> / {stats.lessonsTotal}</span>
            </b>
            <ChevronRight className="ml-auto" size={16} />
          </div>
          <div className="mt-1 text-[0.875rem] sm:text-sm font-medium">Ukończone lekcje</div>
        </Link>
      </div>
      {recent.length > 0 && (
        <section className="space-y-2">
          <h2>Ostatnie lekcje</h2>
          {recent.map((l) => (
            <LessonLink key={l.id} lesson={l} />
          ))}
        </section>
      )}
      <div className="row justify-between">
        <h2>Moje moduły</h2>
        <Link to="/lekcje" className="plain">
          Lekcje <ArrowRight size={16} />
        </Link>
      </div>
      <ImportLink />
      {data.lessons.length > 0 ? (
        <Catalog lessons={data.lessons} />
      ) : (
        <p className="hint">Zaimportuj lekcje, aby zacząć naukę.</p>
      )}
      <Link className="plain justify-center" to="/import">
        Kopia zapasowa i format JSON
      </Link>
      <Modal
        open={open}
        onClose={() => set(false)}
        title="Ustawienia"
        description="Imię i data matury są zapisane na tym urządzeniu."
      >
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            updateSettings({ name: String(f.get("name")).trim(), examDate: String(f.get("date")) });
            set(false);
          }}
        >
          <label>
            Imię (opcjonalnie)
            <input className="field" name="name" defaultValue={name} maxLength={40} />
          </label>
          <label>
            Data matury
            <input
              required
              type="date"
              min="2000-01-01"
              max="2099-12-31"
              className="field"
              name="date"
              defaultValue={examDate}
            />
          </label>
          <Button type="submit">Zapisz</Button>
          <Button variant="outline" onClick={() => set(false)}>
            Anuluj
          </Button>
        </form>
      </Modal>
    </div>
  );
}
