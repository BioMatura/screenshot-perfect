import { useRouter } from "@tanstack/react-router";
import { useState, useLayoutEffect } from "react";

// Keep transient UI state per history entry, separate from learning progress.
const views = new Map<string, Map<string, unknown>>();
export function useViewState<T>(field: string, initial: T) {
  // The router updates its location before unmounting the outgoing screen.
  const router = useRouter();
  const [key] = useState(() => router.state.location.state.__TSR_key ?? router.state.location.href);
  const [value, setValue] = useState<T>(() => {
    const view = views.get(key);
    return view?.has(field) ? (view.get(field) as T) : initial;
  });
  useLayoutEffect(() => {
    const view = views.get(key) ?? new Map<string, unknown>();
    view.set(field, value);
    views.delete(key);
    views.set(key, view);
    if (views.size > 50) views.delete(views.keys().next().value!);
  }, [key, field, value]);
  return [value, setValue] as const;
}
