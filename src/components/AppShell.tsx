import { Guide } from "./Guide";
import { StartGuide } from "@/lib/guide";
import { useUpdateReady } from "@/lib/offline";
import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Sprout, House, Leaf, Repeat, TrendingUp } from "lucide-react";
import { FocusClock, useClock } from "./FocusClock";
import { useState, useMemo, type ReactNode } from "react";

import { dueEntries, todayStr } from "@/lib/logic";
import { useAppData } from "@/lib/store";

const itemClass =
  "flex min-h-12 sm:min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-[clamp(0.65rem,3vw,0.8125rem)] font-medium text-muted-foreground transition-colors";
const activeClass = "bg-secondary text-foreground";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <FocusClock>
      <Shell>{children}</Shell>
    </FocusClock>
  );
}
function Shell({ children }: { children: ReactNode }) {
  const [tour, setTour] = useState(false);
  const updated = useUpdateReady();
  const { active, time, f, act } = useClock();
  const { ready, data, saveError } = useAppData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const focus = pathname.startsWith("/cwiczenia");
  const today = todayStr();
  const due = useMemo(() => (ready ? dueEntries(data, today).length : 0), [ready, data, today]);

  return (
    <div className="min-h-dvh bg-background">
      <main
        className={`mx-auto w-full max-w-2xl px-4 sm:px-7 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:pt-[calc(1.25rem+env(safe-area-inset-top))] ${focus ? "pb-10" : "pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:pb-[calc(5.5rem+env(safe-area-inset-bottom))]"}`}
      >
        {updated && !focus && !saveError && pathname === "/" && (
          <button
            onClick={() => location.reload()}
            className="mb-3 w-full rounded-2xl bg-primary text-primary-foreground text-sm font-semibold p-3"
          >
            Nowa wersja gotowa · Odśwież
          </button>
        )}
        {saveError ? (
          <p
            role="alert"
            className="mb-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive"
          >
            Nie udało się zapisać danych na tym urządzeniu. Zrób kopię zapasową w zakładce importu.
          </p>
        ) : null}
        {pathname !== "/skupienie" && f.timer.state === "finished" && (
          <div
            role="status"
            className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-secondary px-3 text-sm"
          >
            <Link className="plain" to="/skupienie">
              <Sprout size={18} />
              Sesja ukończona · Zobacz ogród
            </Link>
            <button className="min-h-11 font-semibold" onClick={() => act("reset")}>
              OK
            </button>
          </div>
        )}
        {ready ? (
          <StartGuide.Provider value={{ active: tour, start: () => setTour(true) }}>
            {children}
          </StartGuide.Provider>
        ) : (
          <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 text-muted-foreground">
            <Leaf className="size-8 animate-pulse text-primary" aria-hidden />
            <p className="text-sm">Wczytywanie aplikacji Biolca…</p>
          </div>
        )}
      </main>
      {tour && (
        <Guide active={active || f.timer.state === "finished"} onExit={() => setTour(false)} />
      )}
      {focus ? null : (
        <nav
          aria-label="Główna nawigacja"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)]"
        >
          <div data-guide="navigation" className="mx-auto flex max-w-2xl gap-0 px-1 py-1.5 sm:py-2">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={itemClass}
              activeProps={{ className: activeClass }}
            >
              <House className="size-5" aria-hidden />
              Start
            </Link>
            <Link
              to="/lekcje"
              className={
                itemClass +
                (pathname.startsWith("/biologia/") ||
                ["/lekcja", "/filmy", "/wymagania", "/import"].includes(pathname)
                  ? " " + activeClass
                  : "")
              }
              activeProps={{ className: activeClass }}
            >
              <BookOpen className="size-5" aria-hidden />
              Lekcje
            </Link>
            <Link to="/skupienie" className={itemClass} activeProps={{ className: activeClass }}>
              <Sprout className="size-5" aria-hidden />
              {active ? (
                <span className="tabular-nums font-bold text-primary">
                  <span className="sr-only">Skupienie </span>
                  {f.timer.state === "paused" ? "Ⅱ " : ""}
                  {time}
                </span>
              ) : (
                "Skupienie"
              )}
            </Link>
            <Link to="/powtorki" className={itemClass} activeProps={{ className: activeClass }}>
              <span className="relative">
                <Repeat className="size-5" aria-hidden />
                {due > 0 ? (
                  <span className="absolute -right-3 -top-2 min-w-5 rounded-full bg-primary px-1 text-center text-[11px] font-semibold leading-5 text-primary-foreground">
                    {due}
                  </span>
                ) : null}
              </span>
              Powtórki
            </Link>
            <Link to="/postepy" className={itemClass} activeProps={{ className: activeClass }}>
              <TrendingUp className="size-5" aria-hidden />
              Postępy
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}
