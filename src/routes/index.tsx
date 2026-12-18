import { bookChecks } from "@/lib/textbook";
import { useHomeEditor, useHomeSetup } from "@/components/HomeEditor";

import { Planner } from "@/components/Planner";
import { Disclosure } from "@/components/Reveal";
import { StartGuide } from "@/lib/guide";
import { Compass } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { AppearanceDialog } from "@/components/Appearance";
import { applyAppearance, readAppearance } from "@/lib/appearance";
import { Emoji } from "@/components/Emoji";

import { hapticsEnabled, saveHaptics, vibrates, nativeSwitch } from "@/lib/haptics";
import { useOfflineStatus } from "@/lib/offline";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Upload,
  Archive,
  ChevronRight,
  Settings2,
  Menu,
  Palette,
  Moon,
  Sprout,
  ArrowRight,
} from "lucide-react";
import { useContext, useState, useRef } from "react";
import { LessonLink } from "@/components/catalog";
import { Button, Modal } from "@/components/ui-kit";
import { useAppData, updateSettings } from "@/lib/store";
import {
  groupByModule,
  computeStats,
  daysBetween,
  dueEntries,
  parseDay,
  todayStr,
} from "@/lib/logic";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/")({
  component: Home,
  head: () => pageHead("/"),
});

function Frond() {
  return (
    <svg
      viewBox="0 0 220 180"
      aria-hidden
      className="absolute overflow-visible right-0 bottom-0 h-full max-w-[44%] max-[460px]:opacity-45"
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
const menuRow =
  "flex items-center w-full min-h-12 gap-3 rounded-xl px-3 text-sm font-medium hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-primary";
function ThemeSwitch() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const label = dark ? "Włącz tryb jasny" : "Włącz tryb ciemny";
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    applyAppearance(readAppearance());
    try {
      localStorage.setItem("biomatura:theme", next ? "dark" : "light");
    } catch {
      // The switch still works when storage is disabled.
    }
  }
  return (
    <button className={menuRow} role="switch" aria-checked={dark} title={label} onClick={toggle}>
      <Moon size={19} className="text-primary" />
      Tryb ciemny
      <span
        aria-hidden
        className={
          "ml-auto flex rounded-full p-1 w-10 transition-colors " +
          (dark ? "bg-primary" : "bg-border")
        }
      >
        <span
          className={
            "size-4 rounded-full bg-card shadow-sm transition-transform " +
            (dark ? "translate-x-4" : "")
          }
        />
      </span>
    </button>
  );
}

function Home() {
  const { start: startGuide, active: tour } = useContext(StartGuide);
  const offlineStatus = useOfflineStatus();
  const { data } = useAppData();
  const [open, set] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLButtonElement | null>(null);
  const restoreFocus = () =>
    (returnTo.current ?? menuButton.current)?.focus({ preventScroll: true });
  const [menu, setMenu] = useState(false);
  const [appearance, setAppearance] = useState(false);
  const planItems = bookChecks;
  const { name, examDate, hiddenHome = [] } = data.settings;
  const { show, widget, toolbar, trigger, editing } = useHomeEditor(hiddenHome, tour);
  const setup = useHomeSetup({
    hidden: hiddenHome,
    welcome: !!data.settings.welcomeHome,
    startGuide,
    tour,
  });
  const statsVisible = show("reviews") || show("completed");
  const today = todayStr(),
    days = daysBetween(today, examDate),
    stats = computeStats(data, today);
  const recent = data.recent.flatMap((id) => data.lessons.filter((l) => l.id === id)).slice(0, 2);
  const groups = groupByModule(data.lessons);
  const due = dueEntries(data, today).length;
  return (
    <div className="stack dashboard" data-editing={editing || undefined}>
      <h1 className="sr-only">Biolca – biologia rozszerzona do matury 2027</h1>
      {toolbar}
      <header data-guide="settings" className="row justify-between">
        <div className="mr-auto row gap-2 font-display text-xl sm:text-2xl font-bold tracking-tight">
          <Sprout size={29} className="text-primary" />
          Biolca
        </div>
        {!editing && setup.controls}
        <Popover open={menu} onOpenChange={setMenu}>
          <PopoverTrigger asChild>
            <button
              ref={menuButton}
              data-guide="palette"
              className="stamp"
              disabled={editing}
              aria-label="Menu"
            >
              <Menu className="home-burger" size={22} />
            </button>
          </PopoverTrigger>
          <PopoverContent
            aria-label="Menu aplikacji"
            align="end"
            sideOffset={10}
            collisionPadding={12}
            className="home-popover w-64 max-w-[calc(100vw-24px)] rounded-3xl p-2 shadow-xl"
            onCloseAutoFocus={(e) => {
              if (appearance || open) e.preventDefault();
            }}
          >
            <ThemeSwitch />
            <button
              className={menuRow}
              aria-haspopup="dialog"
              onClick={() => {
                returnTo.current = menuButton.current;
                setMenu(false);
                setAppearance(true);
              }}
            >
              <Palette size={19} className="text-primary" />
              Kolor i rozmiar
              <ChevronRight size={16} className="ml-auto text-muted-foreground" />
            </button>
            <div className="border-t mx-3 my-1" />
            <button
              className={menuRow}
              aria-haspopup="dialog"
              onClick={() => {
                returnTo.current = menuButton.current;
                setMenu(false);
                set(true);
              }}
            >
              <Settings2 size={19} className="text-primary" />
              Ustawienia
              <ChevronRight size={16} className="ml-auto text-muted-foreground" />
            </button>
          </PopoverContent>
        </Popover>
      </header>
      {(show("greeting") || show("guide")) && (
        <div className="row justify-between gap-1">
          {show("greeting") &&
            widget(
              "greeting",
              <p className="font-bold tracking-tight text-[min(6.1vw,1.4rem)] sm:text-2xl">
                {name ? "Cześć, " + name + "!" : "Dzień dobry!"} <Emoji>👋</Emoji>
              </p>,
            )}
          {show("guide") &&
            widget(
              "guide",
              <button
                data-guide="start"
                onClick={setup.openGuide}
                className="flex items-center gap-1.5 min-h-11 px-2.5 rounded-2xl border bg-card text-primary font-semibold text-xs shrink-0"
                aria-haspopup="dialog"
              >
                <Compass size={17} />
                Poradnik
              </button>,
            )}
        </div>
      )}
      {!editing && setup.invite}
      {(show("exam") || statsVisible) && (
        <section className={show("exam") && statsVisible ? "grid grid-cols-2 gap-2.5" : "grid"}>
          {show("exam") &&
            widget(
              "exam",
              <button
                onClick={(e) => {
                  returnTo.current = e.currentTarget;
                  set(true);
                }}
                className="relative overflow-hidden rounded-[1.15rem] bg-(--hero) p-3.5 text-left text-[#fafbf7]"
              >
                <Frond />
                <div className="relative flex flex-col gap-1">
                  <span className="text-xs font-medium">Matura z biologii</span>
                  <strong className="text-[1.75rem] font-semibold tracking-tight leading-tight">
                    {days === 0
                      ? "Dzisiaj"
                      : days < 0
                        ? "Po maturze"
                        : days + (days === 1 ? " dzień" : " dni")}
                  </strong>
                  <span className="text-xs">
                    {parseDay(examDate).toLocaleDateString("pl-PL", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </button>,
            )}
          {statsVisible && (
            <div
              className={
                !show("exam") && show("reviews") && show("completed")
                  ? "grid grid-cols-2 gap-2"
                  : "grid gap-2"
              }
            >
              {show("reviews") &&
                widget(
                  "reviews",
                  <Link
                    to="/powtorki"
                    className="summary-stat bg-question/10 text-question border border-question/25"
                  >
                    <Emoji>🧠</Emoji>
                    <span>
                      Powtórki<span className="sr-only"> na dziś</span>
                    </span>
                    <b>{due}</b>
                  </Link>,
                )}
              {show("completed") &&
                widget(
                  "completed",
                  <Link
                    to="/postepy"
                    className="summary-stat bg-complete/10 text-complete border border-complete/25"
                  >
                    <Emoji>✅</Emoji>
                    <span>Ukończone</span>
                    <b>
                      {stats.lessonsCompleted}/{stats.lessonsTotal}
                    </b>
                  </Link>,
                )}
            </div>
          )}
        </section>
      )}
      {(show("requirements") || show("videos")) && (
        <div
          data-guide="shortcuts"
          className={
            "grid gap-2 text-sm font-semibold " +
            (show("requirements") && show("videos") ? "grid-cols-[1.4fr_1fr]" : "")
          }
        >
          {show("requirements") &&
            widget(
              "requirements",
              <Link
                to="/wymagania"
                className="flex items-center justify-center gap-1.5 rounded-2xl bg-review/10 border border-review/25 text-review px-1 min-h-12"
              >
                <Emoji>🎯</Emoji> Tematy
                <span className="text-xs tabular-nums">
                  {planItems.filter((g) => data.planDone?.[g.id]).length}/{planItems.length}
                </span>
              </Link>,
            )}
          {show("videos") &&
            widget(
              "videos",
              <Link
                to="/filmy"
                className="flex items-center justify-center gap-2 rounded-2xl border border-film/25 bg-film/10 text-film min-h-12"
              >
                <Emoji>🎬</Emoji>
                Filmy
              </Link>,
            )}
        </div>
      )}
      {show("planner") && widget("planner", <Planner today={today} />)}
      {show("recent") &&
        (editing || recent.length > 0) &&
        widget(
          "recent",
          <section>
            <div className="row justify-between">
              <h2 className="text-lg">Ostatnie lekcje</h2>
              <Link to="/lekcje" className="plain text-xs">
                Wszystkie <ArrowRight size={15} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {!recent.length && (
                <p className="hint col-span-full">Tu pojawią się otwarte lekcje.</p>
              )}
              {recent.map((l) => (
                <Link
                  key={l.id}
                  to="/lekcja"
                  search={{ id: l.id }}
                  className="mini-card only:col-span-full"
                >
                  <span className="flex items-center gap-1.5 text-primary text-xs font-medium">
                    <Emoji>📖</Emoji>
                    {l.demo ? "Demo" : "Moduł " + l.moduleNumber}
                    <ChevronRight size={14} className="ml-auto" />
                  </span>
                  <span className="line-clamp-3 text-[0.875rem] font-semibold leading-snug">
                    {l.topic}
                  </span>
                </Link>
              ))}
            </div>
          </section>,
        )}
      {show("modules") &&
        widget(
          "modules",
          <section className="modules grid gap-2">
            <h2 className="text-lg col-span-full">Moje moduły</h2>
            {groups.length === 0 && <p className="hint">Zaimportuj lekcje, aby zacząć naukę.</p>}
            {groups.map((g) => (
              <Disclosure
                key={g.key}
                className="rounded-2xl border bg-card data-[expanded=true]:col-span-full"
                summaryClass="px-3 min-h-12 py-2 text-sm font-medium"
                label={
                  <>
                    <span className="grid min-w-7 min-h-7 place-items-center rounded-lg bg-secondary px-1 text-primary text-xs">
                      {g.lessons.every((l) => l.demo) ? <Emoji>🔬</Emoji> : g.number}
                    </span>
                    {g.title}
                    <span className="ml-auto text-xs text-muted-foreground">
                      {g.lessons.length}
                    </span>
                  </>
                }
              >
                <div className="grid gap-2 p-2 pt-0 sm:grid-cols-2">
                  {g.lessons.map((l) => (
                    <LessonLink key={l.id} lesson={l} />
                  ))}
                </div>
              </Disclosure>
            ))}
          </section>,
        )}
      {(show("import") || show("backup")) && (
        <div
          data-guide="files"
          className={show("import") && show("backup") ? "grid grid-cols-2 gap-2.5" : "grid"}
        >
          {show("import") &&
            widget(
              "import",
              <Link to="/import" className="quick-action bg-primary text-primary-foreground">
                <Upload size={16} />
                Importuj<span className="sr-only"> materiały</span>
              </Link>,
            )}
          {show("backup") &&
            widget(
              "backup",
              <Link to="/import" hash="kopia" className="quick-action border bg-card">
                <Archive size={16} />
                Kopia zapasowa
              </Link>,
            )}
        </div>
      )}
      {trigger}
      <AppearanceDialog
        restoreFocus={restoreFocus}
        open={appearance}
        onClose={() => setAppearance(false)}
      />
      <Modal
        open={open}
        onClose={() => set(false)}
        restoreFocus={restoreFocus}
        focusDialogOnOpen
        title="Ustawienia"
        description="Imię i data matury są zapisane na tym urządzeniu."
      >
        <p role="status" className="text-sm rounded-xl bg-secondary px-3 py-2">
          {offlineStatus}
        </p>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            saveHaptics(f.has("haptics"));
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
          <label className="flex items-center justify-between gap-3 min-h-11">
            <span>
              Haptyka
              <span className="block text-xs text-muted-foreground">
                {vibrates
                  ? "Delikatna wibracja przy dotknięciu."
                  : nativeSwitch
                    ? "Na tym urządzeniu działa przy przełącznikach dźwięku."
                    : "Ta przeglądarka nie obsługuje wibracji."}
              </span>
            </span>
            <input
              type="checkbox"
              name="haptics"
              className="size-5 shrink-0 accent-primary"
              disabled={!vibrates && !nativeSwitch}
              defaultChecked={(vibrates || nativeSwitch) && hapticsEnabled()}
            />
          </label>
          <details className="text-sm">
            <summary className="min-h-11 cursor-pointer font-semibold">Dane i prywatność</summary>
            <p>
              Biolca zapisuje lekcje, wyniki, plan, notatki i ustawienia w tej przeglądarce. Pliki
              aplikacji są przechowywane do pracy offline. Przed usunięciem danych witryny pobierz
              kopię zapasową. Plik zawiera również Twoje notatki.
            </p>
            <p className="mt-2">
              Hosting zapewnia Vercel. Przy połączeniu otrzymuje m.in. adres IP i adres żądanej
              strony. Filmy i czaty otwierają się w zewnętrznych usługach. Przed wysłaniem sprawdź
              treść wklejaną ze schowka.
            </p>
          </details>
          <Button type="submit">Zapisz</Button>
          <Button variant="outline" onClick={() => set(false)}>
            Anuluj
          </Button>
        </form>
      </Modal>
    </div>
  );
}
