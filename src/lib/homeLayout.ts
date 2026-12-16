export const homeGroups = [
  [
    "Nagłówek",
    [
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
