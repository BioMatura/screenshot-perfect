const key = "biomatura:haptics";
export const vibrates = typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
export const nativeSwitch =
  typeof document !== "undefined" && "switch" in document.createElement("input");

let enabled = true;
try {
  enabled = localStorage.getItem(key) !== "off";
} catch {
  /* Keep the in-memory preference. */
}

export function hapticsEnabled() {
  return enabled;
}

export function saveHaptics(value: boolean) {
  enabled = value;
  try {
    localStorage.setItem(key, enabled ? "on" : "off");
  } catch {
    /* Storage is optional. */
  }
}

export function installHaptics() {
  if (!vibrates) return;
  document.addEventListener(
    "click",
    (event) => {
      if (!enabled || !event.isTrusted || !event.detail || !(event.target instanceof Element))
        return;
      const target = event.target.closest(
        "button, a[href], input[type=checkbox], input[type=radio], summary, [role=button]",
      );
      if (!target || target.matches(":disabled, [aria-disabled=true]")) return;
      pulse(target.matches("input") ? 12 : 8);
    },
    true,
  );
}

export function pulse(ms: number) {
  if (!enabled || !vibrates) return;
  try {
    navigator.vibrate(ms);
  } catch {
    /* System settings may block feedback. */
  }
}
