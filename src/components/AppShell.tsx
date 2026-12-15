import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, House, Leaf, Repeat, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";

import { dueEntries, todayStr } from "@/lib/logic";
import { useAppData } from "@/lib/store";

const itemClass =
  "flex min-h-12 sm:min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-medium text-muted-foreground transition-colors";
const activeClass = "bg-secondary text-foreground";

export function AppShell({ children }: { children: ReactNode }) {
  const { ready, data, saveError } = useAppData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const focus = pathname.startsWith("/cwiczenia");
  const due = ready ? dueEntries(data, todayStr()).length : 0;

  return (
    <div className="min-h-dvh bg-background">
      <main
        className={`mx-auto w-full max-w-2xl px-4 sm:px-7 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:pt-[calc(1.25rem+env(safe-area-inset-top))] ${focus ? "pb-10" : "pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:pb-[calc(5.5rem+env(safe-area-inset-bottom))]"}`}
      >
        {saveError ? (
          <p
            role="alert"
            className="mb-4 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive"
          >
            Nie udało się zapisać danych na tym urządzeniu. Zrób kopię zapasową w zakładce importu.
          </p>
        ) : null}
        {ready ? (
          children
        ) : (
          <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-3 text-muted-foreground">
            <Leaf className="size-8 animate-pulse text-primary" aria-hidden />
            <p className="text-sm">Wczytywanie BioMatury…</p>
          </div>
        )}
      </main>
      {focus ? null : (
        <nav
          aria-label="Główna nawigacja"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
        >
          <div className="mx-auto flex max-w-2xl gap-1 px-3 py-1.5 sm:py-2">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className={itemClass}
              activeProps={{ className: activeClass }}
            >
              <House className="size-5" aria-hidden />
              Start
            </Link>
            <Link to="/lekcje" className={itemClass} activeProps={{ className: activeClass }}>
              <BookOpen className="size-5" aria-hidden />
              Lekcje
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
