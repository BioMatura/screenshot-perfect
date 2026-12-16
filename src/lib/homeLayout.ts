export const homeGroups = [
  [
    "Nagłówek",
    [
      ["appearance", "Paleta kolorów"],
      ["theme", "Tryb jasny i ciemny"],
      ["greeting", "Powitanie"],
      ["guide", "Poradnik"],
    ],
  ],
  [
    "Podsumowanie",
    [
      ["exam", "Odliczanie do matury"],
      ["reviews", "Powtórki na dziś"],
      ["completed", "Ukończone lekcje"],
    ],
  ],
  [
    "Nauka",
    [
      ["requirements", "Wymagania"],
      ["videos", "Filmy"],
      ["planner", "Plan na dziś"],
      ["recent", "Ostatnie lekcje"],
      ["modules", "Moje moduły"],
    ],
  ],
  [
    "Materiały",
    [
      ["import", "Importuj"],
      ["backup", "Kopia zapasowa"],
    ],
  ],
] as const;
export type HomeItem = (typeof homeGroups)[number][1][number][0];
const keys = new Set<string>(homeGroups.flatMap(([, items]) => items.map(([id]) => id)));
export function validHiddenHome(value: unknown): value is HomeItem[] {
  return (
    Array.isArray(value) &&
    value.length <= keys.size &&
    value.every((id) => keys.has(id)) &&
    new Set(value).size === value.length
  );
}
