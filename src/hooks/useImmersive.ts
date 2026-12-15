import { useEffect, useState } from "react";

export function useImmersive(running: boolean) {
  const [expanded, setExpanded] = useState(false);
  const [fallback, setFallback] = useState(false);
  async function toggle() {
    if (expanded) {
      setExpanded(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      return;
    }
    setExpanded(true);
    setFallback(false);
    if (matchMedia("(display-mode: standalone)").matches || document.fullscreenElement) return;
    try {
      if (document.fullscreenEnabled)
        await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      else setFallback(true);
    } catch {
      setFallback(true);
    }
  }
  useEffect(() => {
    if (!expanded) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("[role=dialog]")) setExpanded(false);
    };
    const change = () => {
      if (!document.fullscreenElement) setExpanded(false);
    };
    document.addEventListener("fullscreenchange", change);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      document.removeEventListener("keydown", escape);
      if (document.fullscreenElement === document.documentElement)
        void document.exitFullscreen().catch(() => {});
    };
  }, [expanded]);
  useEffect(() => {
    if (!expanded || !running || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | undefined;
    let cancelled = false;
    async function keepAwake() {
      if (document.hidden || (lock && !lock.released)) return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (cancelled) await next.release();
        else lock = next;
      } catch {
        /* Power saving mode may prevent a screen lock. */
      }
    }
    void keepAwake();
    document.addEventListener("visibilitychange", keepAwake);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", keepAwake);
      void lock?.release();
    };
  }, [expanded, running]);
  return { expanded, fallback, toggle };
}
