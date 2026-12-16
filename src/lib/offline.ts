import { useSyncExternalStore } from "react";

let updated = false;
export function useUpdateReady() {
  return useSyncExternalStore(subscribe, () => updated);
}
let status = "Przygotowuję aplikację do pracy offline…";
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function useOfflineStatus() {
  return useSyncExternalStore(subscribe, () => status);
}
function report(message: string) {
  status = message;
  listeners.forEach((listener) => listener());
}
export async function prepareOffline() {
  const unavailable =
    "Nie udało się potwierdzić dostępu offline. Otwórz aplikację ponownie z internetem.";
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
    report("Ta wersja lub przeglądarka nie obsługuje uruchamiania offline.");
    return;
  }
  try {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        updated = true;
        listeners.forEach((listener) => listener());
      });
    }
    const registration = await navigator.serviceWorker.register("/sw.js", {
      updateViaCache: "none",
    });
    // Check again when a long-lived installed app returns to the foreground.
    let checked = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && navigator.onLine && Date.now() - checked > 300000) {
        checked = Date.now();
        void registration.update().catch(() => {});
      }
    });
    const worker = registration.installing;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "redundant" && !registration.active) report(unavailable);
    });
    await navigator.serviceWorker.ready;
    report("Aplikacja jest gotowa do pracy offline na tym urządzeniu.");
  } catch {
    report(unavailable);
  }
}
