import { StudyTips, studyIntro } from "./StudyTips";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  PanelsTopLeft,
  RotateCcw,
  X,
  Minus,
  Plus,
  Hand,
  Compass,
  CalendarDays,
  Repeat,
  BookOpen,
  ListChecks,
  CirclePlay,
  CalendarCheck,
  History,
  Layers,
  Upload,
  Archive,
  type LucideIcon,
} from "lucide-react";
import { homeGroups, type HomeItem } from "@/lib/homeLayout";
import { updateSettings } from "@/lib/store";
import { Modal } from "./ui-kit";

const icons: Record<HomeItem, LucideIcon> = {
  greeting: Hand,
  guide: Compass,
  exam: CalendarDays,
  reviews: Repeat,
  completed: BookOpen,
  requirements: ListChecks,
  videos: CirclePlay,
  planner: CalendarCheck,
  recent: History,
  modules: Layers,
  import: Upload,
  backup: Archive,
};
const labels = new Map<HomeItem, string>();
for (const [, items] of homeGroups) for (const [id, title] of items) labels.set(id, title);

export function useHomeEditor(hidden: HomeItem[], tour: boolean) {
  const [draft, setDraft] = useState<HomeItem[] | null>(null);
  const [gallery, setGallery] = useState(false);
  const [message, setMessage] = useState("");
  const bar = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<string, DOMRect>());
  const added = useRef<HomeItem | null>(null);
  const show = (id: HomeItem) => tour || !(draft ?? hidden).includes(id);
  const editing = draft !== null;
  function change(next: HomeItem[], id: HomeItem | null = null) {
    previous.current.clear();
    document
      .querySelectorAll<HTMLElement>("[data-widget]")
      .forEach((el) => previous.current.set(el.dataset["widget"]!, el.getBoundingClientRect()));
    added.current = id;
    setDraft(next);
    setGallery(false);
  }
  useLayoutEffect(() => {
    if (!draft) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const positions = previous.current;
    document.querySelectorAll<HTMLElement>("[data-widget]").forEach((el) => {
      const key = el.dataset["widget"]!;
      const old = positions.get(key);
      if (old && !reduced && el.animate) {
        const rect = el.getBoundingClientRect();
        const x = old.left - rect.left,
          y = old.top - rect.top;
        if (x || y)
          el.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: "none" }], {
            duration: 280,
            easing: "ease-out",
          });
      }
      if (key === added.current)
        el.scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
    });
    positions.clear();
    added.current = null;
  }, [draft]);
  function finish(save: boolean) {
    if (save && draft) updateSettings({ hiddenHome: draft, welcomeHome: false });
    setDraft(null);
    setMessage("");
    window.scrollTo(0, 0);
  }
  function widget(id: HomeItem, children: ReactNode) {
    if (!draft) return children;
    return (
      <div key={id} data-widget={id} className="relative min-w-0 grid rounded-2xl">
        <div inert className="grid min-w-0 pointer-events-none">
          {children}
        </div>
        <button
          type="button"
          className="widget-remove absolute inset-0 rounded-2xl"
          aria-label={"Ukryj " + labels.get(id)}
          onClick={() => {
            setMessage("Ukryto · " + labels.get(id));
            change([...draft, id]);
            bar.current?.focus({ preventScroll: true });
          }}
        >
          <span className="absolute grid place-items-center rounded-full shadow-sm bg-foreground text-background border-2 border-background">
            <Minus size={14} strokeWidth={3} />
          </span>
        </button>
      </div>
    );
  }
  const toolbar = draft && (
    <>
      <div ref={bar} tabIndex={-1} className="edit-toolbar sticky z-30 bg-background outline-none">
        <div className="flex items-center justify-between gap-1 text-sm font-semibold">
          <button className="min-h-11 px-1 text-muted-foreground" onClick={() => finish(false)}>
            Anuluj
          </button>
          <button
            className="flex items-center justify-center gap-1 min-h-11 rounded-full bg-secondary text-primary px-3 disabled:opacity-50"
            aria-haspopup="dialog"
            disabled={!draft.length}
            onClick={() => setGallery(true)}
          >
            <Plus size={16} />
            Dodaj{draft.length > 0 && " (" + draft.length + ")"}
          </button>
          <button
            className="min-h-11 rounded-full bg-primary text-primary-foreground px-3"
            onClick={() => finish(true)}
          >
            Gotowe
          </button>
        </div>
        <p role="status" className="text-center text-xs text-muted-foreground pt-2">
          {message || "Dotknij minusa, aby ukryć element."}
        </p>
      </div>
      <Modal
        open={gallery}
        onClose={() => setGallery(false)}
        title="Dodaj widżet"
        description="Wybierz element, który ma wrócić na ekran."
      >
        <button
          className="absolute top-4 right-4 stamp"
          aria-label="Zamknij galerię"
          onClick={() => setGallery(false)}
        >
          <X size={18} />
        </button>
        <div className="grid grid-cols-2 gap-3">
          {draft.map((id) => {
            const Icon = icons[id];
            return (
              <button
                key={id}
                className="flex flex-col gap-3 items-start rounded-2xl border p-3 text-left bg-background text-sm max-[369px]:text-[13px] max-[369px]:p-2 font-semibold"
                onClick={() => {
                  setMessage("Dodano · " + labels.get(id));
                  change(
                    draft.filter((key) => key !== id),
                    id,
                  );
                }}
              >
                <span className="flex w-full items-center justify-between text-primary">
                  <Icon size={22} />
                  <span className="grid place-items-center size-7 rounded-full bg-secondary">
                    <Plus size={17} />
                  </span>
                </span>
                {labels.get(id)}
              </button>
            );
          })}
        </div>
        <button
          className="plain justify-center"
          onClick={() => {
            setMessage("Wszystkie elementy są widoczne.");
            change([]);
          }}
        >
          <RotateCcw size={16} />
          Pokaż wszystko
        </button>
      </Modal>
    </>
  );
  const trigger = !editing && (
    <button
      data-guide="layout"
      className="plain self-center px-3 text-xs"
      onClick={() => {
        setDraft(hidden);
        window.scrollTo(0, 0);
        requestAnimationFrame(() => bar.current?.focus({ preventScroll: true }));
      }}
    >
      <PanelsTopLeft size={16} />
      Edytuj ekran
    </button>
  );
  return { show, widget, toolbar, trigger, editing };
}

export function useHomeSetup({
  hidden,
  welcome,
  startGuide,
  tour,
}: {
  hidden: HomeItem[];
  welcome: boolean;
  startGuide: () => void;
  tour: boolean;
}) {
  const [page, setPage] = useState<number | null>(null);
  const [draft, setDraft] = useState<HomeItem[]>([]);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const step = page ?? -1;
  const group = homeGroups[step];
  const tips = step === -2;
  const last = step === homeGroups.length - 1;
  function open(first: number) {
    setDraft(hidden);
    setPage(first);
  }
  function save(items: HomeItem[]) {
    updateSettings({ hiddenHome: items, welcomeHome: false });
    setPage(null);
  }
  useLayoutEffect(() => {
    if (page !== null) {
      heading.current?.closest('[role="dialog"]')?.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
  }, [page]);
  const button =
    "flex items-center justify-center gap-2 min-h-11 rounded-2xl text-sm font-semibold px-3";
  const primary = button + " bg-primary text-primary-foreground";
  const controls = (
    <>
      <button
        ref={trigger}
        data-guide="widgets"
        className="flex items-center gap-1.5 min-h-11 rounded-full bg-secondary text-primary px-3 text-xs font-semibold"
        aria-haspopup="dialog"
        onClick={() => open(-1)}
      >
        <PanelsTopLeft size={16} /> Widżety
      </button>
      <Modal
        open={page !== null}
        onClose={() => setPage(null)}
        focusDialogOnOpen
        restoreFocus={() => {
          if (!document.querySelector("dialog.guide[open]"))
            trigger.current?.focus({ preventScroll: true });
        }}
        title={tips ? "Jak się uczyć?" : group ? group[0] : "Poznaj Biolcę"}
        description={
          tips
            ? studyIntro
            : group
              ? "Zaznacz widżety, które chcesz mieć na ekranie startowym."
              : "Wybierz, od czego chcesz zacząć."
        }
      >
        <div ref={heading} tabIndex={-1} className="outline-none empty:hidden" aria-live="polite">
          {group ? (
            <>
              <div className="flex items-center justify-between text-xs font-semibold text-primary">
                <span className="sr-only">{group[0]}</span>Krok {step + 1} z {homeGroups.length}
                <span>
                  Wybrano {labels.size - draft.length} z {labels.size}
                </span>
              </div>
              <div className="mt-2 flex gap-1" aria-hidden>
                {homeGroups.map(([name], i) => (
                  <span
                    key={name}
                    className={
                      "h-1 flex-1 rounded-full " + (i <= step ? "bg-primary" : "bg-secondary")
                    }
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>
        {tips ? (
          <>
            <StudyTips />
            <button className={button + " bg-secondary"} onClick={() => setPage(-1)}>
              Wróć do poradnika
            </button>
          </>
        ) : group ? (
          <>
            <div key={step} className="grid gap-2 widget-step">
              {group[1].map(([id, title, copy]) => {
                const Icon = icons[id];
                const selected = !draft.includes(id);
                return (
                  <label
                    key={id}
                    className={
                      "flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition-colors " +
                      (selected ? "border-primary/50 bg-secondary/60" : "bg-background")
                    }
                  >
                    <Icon size={19} className="text-primary shrink-0 mt-0.5" aria-hidden />
                    <span className="flex-1 text-sm">
                      <strong>{title}</strong>
                      <span
                        id={"widget-copy-" + id}
                        className="block text-xs leading-relaxed mt-1 text-muted-foreground"
                      >
                        {copy}
                      </span>
                    </span>
                    <input
                      className="size-5 mt-0.5 shrink-0 accent-primary"
                      type="checkbox"
                      checked={selected}
                      aria-label={title}
                      aria-describedby={"widget-copy-" + id}
                      onChange={() =>
                        setDraft((prev) =>
                          prev.includes(id) ? prev.filter((key) => key !== id) : [...prev, id],
                        )
                      }
                    />
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {draft.length === labels.size
                ? "Start będzie pusty. Przycisk „Widżety” pozostanie u góry."
                : "Ukrywanie nie usuwa danych. Układ zmienisz ponownie przez „Widżety” przy logo."}
            </p>
            <div className="flex gap-2">
              <button className={button + " bg-secondary flex-1"} onClick={() => setPage(step - 1)}>
                Wstecz
              </button>
              <button
                className={primary + " flex-1"}
                onClick={() => (last ? save(draft) : setPage(step + 1))}
              >
                {last ? "Zapisz układ" : "Dalej"}
              </button>
            </div>
          </>
        ) : (
          <>
            <button
              className="flex gap-3 items-center rounded-2xl border p-4 text-left"
              onClick={() => setPage(-2)}
            >
              <BookOpen className="shrink-0 text-primary" />
              <span>
                <strong>Jak się uczyć?</strong>
                <span className="block text-sm mt-1">
                  Od filmu do powtórek. Wybór czatu i plan na 25 minut.
                </span>
              </span>
            </button>
            <button
              className="flex gap-3 items-center rounded-2xl p-4 bg-secondary text-left"
              onClick={() => setPage(0)}
            >
              <PanelsTopLeft className="shrink-0 text-primary" />
              <span>
                <strong>Wybierz widżety</strong>
                <span className="block text-sm mt-1">
                  Poznaj każdy element i zdecyduj, co zostaje na starcie.
                </span>
              </span>
            </button>
            <button
              className="flex gap-3 items-center rounded-2xl border p-4 text-left"
              onClick={() => {
                setPage(null);
                startGuide();
              }}
            >
              <Compass className="shrink-0 text-primary" />
              <span>
                <strong>Zwiedź aplikację</strong>
                <span className="block text-sm mt-1">
                  Zobacz, gdzie są lekcje, skupienie i powtórki.
                </span>
              </span>
            </button>
            <p className="text-xs text-muted-foreground">
              Szybkie zmiany zrobisz też przez „Edytuj ekran” na dole strony.
            </p>
          </>
        )}
        <button className={button + " text-muted-foreground"} onClick={() => setPage(null)}>
          {group ? "Anuluj zmiany" : "Zamknij"}
        </button>
      </Modal>
    </>
  );

  const invite = welcome && !tour && (
    <section className="rounded-3xl bg-secondary p-4">
      <h2 className="text-lg">Ułóż swój ekran</h2>
      <p className="text-sm mt-1 leading-relaxed">
        Na początek widać tylko kilka kart. W czterech krokach wybierzesz, co przyda Ci się w nauce.
      </p>
      <div className="flex flex-wrap items-center gap-1 mt-3">
        <button className={primary} onClick={() => open(0)}>
          Wybierz widżety
        </button>
        <button className={button} onClick={() => save(hidden)}>
          Pomiń
        </button>
      </div>
    </section>
  );
  return { controls, invite, openGuide: () => open(-1) };
}
