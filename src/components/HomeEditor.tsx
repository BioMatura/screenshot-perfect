import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  PanelsTopLeft,
  RotateCcw,
  X,
  Minus,
  Plus,
  Palette,
  Moon,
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
  appearance: Palette,
  theme: Moon,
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
    if (save && draft) updateSettings({ hiddenHome: draft });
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
