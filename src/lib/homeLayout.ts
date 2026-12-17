export const homeGroups = [
  [
    "Codzienna nauka",
    [
      ["requirements", "Tematy", "Idź po kolei przez podręcznik i odhaczaj opanowane wymagania."],
      ["videos", "Filmy", "Znajdź nagranie do tematu i zapisz własne notatki."],
      ["planner", "Plan na dziś", "Rozpisz tydzień i odhaczaj wykonane zadania."],
    ],
  ],
  [
    "Twoje lekcje",
    [
      [
        "recent",
        "Ostatnie lekcje",
        "Wróć do dwóch ostatnio otwartych lekcji. Karta pojawi się po otwarciu lekcji.",
      ],
      ["modules", "Moje moduły", "Przeglądaj zaimportowane lekcje według działów."],
      ["reviews", "Powtórki na dziś", "Sprawdź, ile ćwiczeń czeka na powtórkę, i zacznij ćwiczyć."],
    ],
  ],
  [
    "Motywacja",
    [
      [
        "exam",
        "Odliczanie do matury",
        "Zobacz, ile dni zostało do egzaminu. Dotknij daty, żeby ją zmienić.",
      ],
      [
        "completed",
        "Ukończone lekcje",
        "Porównaj liczbę ukończonych lekcji z liczbą dostępnych i przejdź do postępów.",
      ],
      ["greeting", "Powitanie", "Zacznij dzień od powitania. Imię możesz wpisać w ustawieniach."],
    ],
  ],
  [
    "Materiały i pomoc",
    [
      ["import", "Importuj", "Dodaj własne lekcje z pliku JSON lub ze schowka."],
      [
        "backup",
        "Kopia zapasowa",
        "Zapisz materiały i postępy w pliku lub przenieś je na inny telefon.",
      ],
      [
        "guide",
        "Poradnik",
        "Wróć do instrukcji obsługi aplikacji. Znajdziesz ją też pod przyciskiem „Widżety”.",
      ],
    ],
  ],
] as const;
export type HomeItem = (typeof homeGroups)[number][1][number][0];
const keys = new Set<string>(homeGroups.flatMap(([, items]) => items.map(([id]) => id)));
// Older backups can hide the two header buttons now inside the permanent menu.
const legacyKeys = new Set(["appearance", "theme"]);
export function readHiddenHome(value: unknown): HomeItem[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((id): id is HomeItem => keys.has(id));
}
export function validHiddenHome(value: unknown): boolean {
  return (
    Array.isArray(value) &&
    value.length <= keys.size + legacyKeys.size &&
    value.every((id) => keys.has(id) || legacyKeys.has(id)) &&
    new Set(value).size === value.length
  );
}
