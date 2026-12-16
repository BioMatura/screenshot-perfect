export type Appearance = { hue: number | null; scale: number };
export const defaults: Appearance = { hue: null, scale: 100 };
const key = "biolca:appearance";
export function readAppearance(): Appearance {
  try {
    const { hue, scale } = JSON.parse(localStorage.getItem(key) ?? "{}");
    return {
      hue: Number.isInteger(hue) && hue >= 0 && hue < 360 ? hue : null,
      scale: Number.isInteger(scale) && scale >= 90 && scale <= 115 ? scale : 100,
    };
  } catch {
    return defaults;
  }
}
export function applyAppearance({ hue, scale }: Appearance) {
  const root = document.documentElement;
  root.toggleAttribute("data-tinted", hue !== null);
  root.style.setProperty("--hue", String(hue ?? 149));
  root.style.fontSize = scale + "%";
  const bar = document.querySelector('meta[name="theme-color"]');
  if (bar)
    bar.setAttribute(
      "content",
      hue === null
        ? root.classList.contains("dark")
          ? "#0e1914"
          : "#487650"
        : getComputedStyle(root).backgroundColor,
    );
}
export function saveAppearance(a: Appearance) {
  try {
    localStorage.setItem(key, JSON.stringify(a));
    return true;
  } catch {
    return false;
  }
}
