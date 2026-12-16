import { useEffect, useRef } from "react";
import { pulse } from "@/lib/haptics";

export function swipeDirection(x: number, y: number, threshold: number) {
  return Math.abs(x) >= threshold && Math.abs(x) > 1.6 * Math.abs(y) ? (x > 0 ? 1 : -1) : 0;
}

// Only the marked zones handle horizontal gestures. Keep scrolling and pinch zoom native.
export function useSwipe<T extends HTMLElement>(
  enabled: boolean,
  threshold: number,
  onSwipe: (direction: number) => void,
) {
  const ref = useRef<T>(null);
  const callback = useRef(onSwipe);
  useEffect(() => {
    callback.current = onSwipe;
  }, [onSwipe]);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let start: Touch | undefined;
    function reset() {
      start = undefined;
      el?.style.removeProperty("--drag");
      el?.removeAttribute("data-drag");
    }
    function begin(e: TouchEvent) {
      reset();
      if (e.touches.length === 1 && e.target instanceof Element && e.target.closest("[data-swipe]"))
        start = e.touches[0];
    }
    function move(e: TouchEvent) {
      const t = e.touches[0];
      if (!start || !t) return;
      const x = t.clientX - start.clientX,
        y = t.clientY - start.clientY;
      if (e.touches.length !== 1 || Math.abs(y) > Math.max(10, Math.abs(x))) return reset();
      if (!el || Math.abs(x) < 4) return;
      el.dataset["drag"] = String(swipeDirection(x, y, threshold));
      el.style.setProperty("--drag", Math.max(-32, Math.min(32, x * 0.42)) + "px");
    }
    function end(e: TouchEvent) {
      const t = e.changedTouches[0];
      if (!start || !t || t.identifier !== start.identifier || e.touches.length) return reset();
      const x = t.clientX - start.clientX,
        y = t.clientY - start.clientY;
      const direction = swipeDirection(x, y, threshold);
      reset();
      if (Math.abs(x) > 10 && e.cancelable) e.preventDefault();
      if (direction) {
        pulse(10);
        callback.current(direction);
      }
    }
    el.addEventListener("touchstart", begin, { passive: true });
    el.addEventListener("touchmove", move, { passive: true });
    el.addEventListener("touchend", end, { passive: false });
    el.addEventListener("touchcancel", reset);
    return () => {
      reset();
      el.removeEventListener("touchstart", begin);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", reset);
    };
  }, [enabled, threshold]);
  return ref;
}
