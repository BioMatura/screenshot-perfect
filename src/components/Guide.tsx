import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  PanelsTopLeft,
  CalendarCheck,
  ChevronDown,
  Palette,
  Filter,
  ClipboardPaste,
  FileJson,
  Trees,
  Volume2,
  type LucideIcon,
  Settings2,
  BookOpen,
  NotebookPen,
  ListChecks,
  CirclePlay,
  Sparkles,
  Timer,
  Repeat,
  ChartNoAxesCombined,
  Archive,
} from "lucide-react";

type Step = {
  page:
    "/import" | "/" | "/lekcje" | "/filmy" | "/wymagania" | "/skupienie" | "/powtorki" | "/postepy";
  target: string;
  title: string;
  text: string;
  icon: LucideIcon;
};
const steps: Step[] = [
  {
    page: "/",
    target: "navigation",
    icon: Compass,
    title: "Poznaj Biolcę",
    text: "Dolny pasek prowadzi do pięciu zakładek. Domek przywraca ekran startowy. Dotknij numeru kroku u góry tej karty, żeby wybrać temat poradnika.",
  },
  {
    page: "/",
    target: "settings",
    icon: Settings2,
    title: "Dopasuj aplikację",
    text: "Dotknij trzech kresek przy logo. W menu przełączysz tryb jasny i ciemny. W „Ustawieniach” zmienisz imię, datę matury i haptykę.",
  },
  {
    page: "/",
    target: "palette",
    icon: Palette,
    title: "Kolor i rozmiar",
    text: "W menu wybierz „Kolor i rozmiar”. Ustaw odcień na kole lub wybierz gotowy kolor. Suwakiem dopasuj rozmiar od 90% do 115% i zapisz.",
  },
  {
    page: "/",
    target: "shortcuts",
    icon: ListChecks,
    title: "Od czego zacząć?",
    text: "W „Tematach” odhaczysz tematy i wymagania. W „Filmach” znajdziesz nagrania i własne notatki.",
  },
  {
    page: "/",
    target: "planner",
    icon: CalendarCheck,
    title: "Plan na dziś",
    text: "Wybierz dzień tygodnia i dodaj zadanie plusem. Dotknij zadania, żeby je odhaczyć. Ołówek pozwala zmienić treść lub usunąć wpis.",
  },
  {
    page: "/wymagania",
    target: "module",
    icon: ListChecks,
    title: "Zaplanuj naukę",
    text: "Wybierz część podręcznika, rozdział i temat. Ikona książki otwiera kartę. Strzałki zmieniają temat, a „Spis tematów” pozwala przeskoczyć do innej części. Odhaczone tematy wypełniają paski na „Mapie postępów”, gdzie znajdziesz też powtórki na dziś.",
  },
  {
    page: "/wymagania",
    target: "requirementFilters",
    icon: Filter,
    title: "Co jeszcze zostało?",
    text: "„Do nauki” pokazuje tylko nieodhaczone tematy lub wymagania. Wybierz „Umiem”, żeby przejrzeć opanowane punkty, lub „Wszystkie”, żeby wrócić do pełnej listy.",
  },
  {
    page: "/filmy",
    target: "filmFilters",
    icon: Filter,
    title: "Znajdź film",
    text: "W „Polecanych” znajdziesz jeden lub dwa filmy do tematu. W „Notatkach” zachowasz też dostęp do wcześniejszych nagrań z własnymi wpisami.",
  },
  {
    page: "/filmy",
    target: "film",
    icon: CirclePlay,
    title: "Obejrzyj lekcję",
    text: "Dotknij tytułu, żeby otworzyć YouTube. Przy dłuższych nagraniach podany zakres czasu wskazuje, który fragment obejrzeć. Zadania znajdziesz w osobnym filtrze.",
  },
  {
    page: "/filmy",
    target: "note",
    icon: NotebookPen,
    title: "Zapisz własną notatkę",
    text: "Wybierz „Dodaj notatkę” pod filmem. Tekst zapisuje się na urządzeniu. Filtr „Notatki” pokaże filmy, przy których coś zapisano.",
  },
  {
    page: "/filmy",
    target: "more",
    icon: Sparkles,
    title: "Z filmu do lekcji",
    text: "Rozwiń „Więcej”. Znajdziesz tam wymagania i pytanie. „Utwórz lekcję” kopiuje polecenie z linkiem do filmu. Wybierz Gemini, ChatGPT lub Claude. Wklej polecenie i wyślij. Pobierz JSON lub skopiuj kod.",
  },
  {
    page: "/import",
    target: "paste",
    icon: ClipboardPaste,
    title: "Wczytaj gotową lekcję",
    text: "Wybierz plik JSON lub „Wklej ze schowka”. Kod możesz też wkleić ręcznie. Po wklejeniu użyj „Sprawdź i importuj”.",
  },
  {
    page: "/import",
    target: "format",
    icon: FileJson,
    title: "Własne materiały",
    text: "Dołącz do notatek w czacie przykład JSON i dokumentację Biolki.",
  },
  {
    page: "/lekcje",
    target: "study",
    icon: BookOpen,
    title: "Przejdź do ćwiczeń",
    text: "Górny pasek łączy lekcje, filmy i wymagania. W „Lekcjach” wyszukaj temat i otwórz go, żeby przejść do notatek, fiszek lub quizu.",
  },
  {
    page: "/lekcje",
    target: "exam",
    icon: BookOpen,
    title: "Matura i schematy",
    text: "Rozwiń tę sekcję, żeby przejrzeć zadania według działu, rozpocząć arkusz na czas albo przejść krok po kroku przez proces biologiczny.",
  },
  {
    page: "/skupienie",
    target: "clock",
    icon: Timer,
    title: "Ustaw czas skupienia",
    text: "Przesuń palcem po tarczy. Jeden obrót to 60 minut, dwa to 120. Przed startem możesz wybrać temat. Czas ukończonej sesji zobaczysz w Postępach.",
  },
  {
    page: "/skupienie",
    target: "sound",
    icon: Volume2,
    title: "Dźwięki sesji",
    text: "Dotknij „Deszcz” lub „Tykanie”, żeby posłuchać i ustawić głośność. „Cisza” wyłącza tło. „Dzwonek” sygnalizuje koniec sesji. Możesz włączyć sam dzwonek i uczyć się w ciszy.",
  },
  {
    page: "/skupienie",
    target: "focusTools",
    icon: Trees,
    title: "Ogród i pełny ekran",
    text: "Dotknij liczby minut obok drzewek, żeby otworzyć swój ogród. Ikona w prawym rogu przełącza widok skupienia na pełny ekran.",
  },
  {
    page: "/powtorki",
    target: "reviews",
    icon: Repeat,
    title: "Wróć do trudnych zadań",
    text: "Tutaj znajdziesz powtórki na dziś. Po błędzie pojawi się też przycisk „Powtórz moje błędy”. Zeszyt błędów zawiera też zadania z ostatniego ocenionego arkusza.",
  },
  {
    page: "/postepy",
    target: "stats",
    icon: ChartNoAxesCombined,
    title: "Sprawdź postępy",
    text: "Zobaczysz tu ukończone lekcje, skuteczność, opanowane fiszki i serię dni nauki. Niżej są wyniki modułów i zadań maturalnych.",
  },
  {
    page: "/",
    target: "widgets",
    icon: PanelsTopLeft,
    title: "Twój ekran startowy",
    text: "Po zamknięciu poradnika wybierz „Widżety” przy logo, a potem „Wybierz widżety”. Wolisz szybką zmianę? Na dole wybierz „Edytuj ekran”, użyj minusa lub „Dodaj” i zapisz przez „Gotowe”.",
  },
  {
    page: "/",
    target: "files",
    icon: Archive,
    title: "Import i kopia zapasowa",
    text: "„Importuj” przyjmuje plik lub wklejony JSON. „Kopia zapasowa” zapisuje lekcje, planer, notatki i postępy w jednym pliku. Zrób ją przed zmianą telefonu.",
  },
];

export function Guide({ onExit, active }: { onExit: () => void; active: boolean }) {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const step = steps[index]!;
  const last = index === steps.length - 1;
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const path = useLocation({ select: (l) => l.pathname });
  useLayoutEffect(() => {
    const el = dialog.current!;
    // Keep mobile browsers from focusing the step picker when the dialog opens.
    card.current!.autofocus = true;
    el.showModal();
    return () => el.close();
  }, []);
  async function go(next: number) {
    if (busy) return;
    const dest = steps[next];
    setBusy(true);
    try {
      const el = dialog.current;
      if (!dest && el?.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        await el
          .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 185, fill: "forwards" })
          .finished.catch(() => {});
      }
      if ((dest?.page ?? "/") !== path) {
        if (dest?.page === "/filmy")
          await navigate({
            to: "/filmy",
            search: { dzial: 21 },
            replace: true,
          });
        else await navigate({ to: dest?.page ?? "/", replace: true });
      }
      if (dest) setIndex(next);
      else {
        onExit();
        window.scrollTo(0, 0);
        requestAnimationFrame(() =>
          document.querySelector<HTMLElement>("[data-guide=start]")?.focus({ preventScroll: true }),
        );
      }
    } finally {
      setBusy(false);
    }
  }
  useLayoutEffect(() => {
    if (busy || step.page !== path) return;
    const target = document.querySelector<HTMLElement>(`[data-guide="${step.target}"]`);
    const panel = card.current!,
      ring = spot.current!,
      screen = dialog.current!;
    const place = () => {
      const h = screen.clientHeight,
        w = screen.clientWidth;
      const rect = target?.getBoundingClientRect();
      const below = rect ? rect.bottom + 16 : 0;
      const above = rect ? rect.top - 16 : 0;
      const bottomSide = h - below >= above;
      const maxHeight = Math.max(138, (bottomSide ? h - below : above) - 16);
      panel.style.maxHeight = maxHeight + "px";
      panel.style.left =
        Math.max(
          10,
          Math.min(
            w - panel.offsetWidth - 10,
            (rect ? rect.left + rect.width / 2 : w / 2) - panel.offsetWidth / 2,
          ),
        ) + "px";
      panel.style.top =
        Math.max(
          10,
          Math.min(h - panel.offsetHeight - 10, bottomSide ? below : above - panel.offsetHeight),
        ) + "px";
      if (rect) {
        Object.assign(ring.style, {
          left: rect.left - 4 + "px",
          top: rect.top - 4 + "px",
          width: rect.width + 8 + "px",
          height: rect.height + 8 + "px",
        });
      }
    };
    if (target && step.target !== "navigation" && step.target !== "study") {
      const r = target.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 88 || r.top < 64)
        target.scrollIntoView({ block: "start", behavior: "instant" });
    }
    panel.scrollTop = 0;
    panel.querySelector("[aria-live]")?.scrollTo(0, 0);
    place();
    const observer = new ResizeObserver(place);
    observer.observe(screen);
    if (target) observer.observe(target);
    window.addEventListener("scroll", place, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", place);
    };
  }, [busy, path, step]);
  useLayoutEffect(() => {
    // Leave the tour if browser history takes the user to another page.
    if (!busy && path !== step.page) onExit();
  }, [busy, path, step, onExit]);
  const Icon = step.icon;
  return (
    <dialog
      className="guide"
      ref={dialog}
      aria-label="Poradnik aplikacji Biolca"
      onCancel={(e) => {
        e.preventDefault();
        void go(-1);
      }}
    >
      <div ref={spot} aria-hidden className="guide-spot" />
      <section
        ref={card}
        tabIndex={-1}
        className="guide-card outline-none rounded-3xl bg-card text-foreground shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-2 items-center text-primary text-xs font-semibold">
            <span className="grid place-items-center size-9 rounded-xl bg-secondary">
              <Icon size={19} />
            </span>
            <label className="relative flex items-center gap-1 min-h-11 rounded-lg focus-within:ring-2 whitespace-nowrap">
              Poradnik · {index + 1} z {steps.length}
              <ChevronDown size={15} />
              <select
                aria-label="Wybierz krok poradnika"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base"
                value={index}
                disabled={busy}
                onChange={(e) => void go(Number(e.currentTarget.value))}
              >
                {steps.map((item, i) => (
                  <option key={item.target} value={i}>
                    {i + 1}. {item.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            className="text-sm font-medium min-h-11 px-2 text-muted-foreground"
            disabled={busy}
            onClick={() => void go(-1)}
          >
            Pomiń
          </button>
        </div>
        <div className="flex gap-1 my-2" aria-hidden>
          {steps.map((s, i) => (
            <span
              key={s.target}
              className={"flex-1 rounded-full h-1 " + (i <= index ? "bg-primary" : "bg-secondary")}
            />
          ))}
        </div>
        <div key={index} aria-live="polite" aria-atomic="true">
          <h2 className="text-lg mt-3">{step.title}</h2>
          <p className="text-sm leading-snug my-2">
            {active && step.target === "clock"
              ? "Twoja sesja nadal trwa. Tutaj możesz ją wstrzymać lub wznowić. Po jej zakończeniu ustawisz kolejny czas na tarczy."
              : step.text}
          </p>
        </div>
        <div className="flex gap-2 pt-2">
          {index > 0 && (
            <button
              disabled={busy}
              className="flex items-center justify-center gap-1 min-h-11 flex-1 text-sm font-semibold rounded-2xl bg-secondary"
              onClick={() => void go(index - 1)}
            >
              <ArrowLeft size={16} />
              Wstecz
            </button>
          )}
          <button
            disabled={busy}
            className="flex items-center justify-center gap-1 min-h-11 flex-1 text-sm font-semibold rounded-2xl bg-primary text-primary-foreground"
            onClick={() => void go(index + 1)}
          >
            {last ? "Gotowe" : "Dalej"}
            {last ? <Check size={16} /> : <ArrowRight size={16} />}
          </button>
        </div>
      </section>
    </dialog>
  );
}
