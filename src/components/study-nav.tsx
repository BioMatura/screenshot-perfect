import { Link, useCanGoBack, useRouter, useLocation } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, ListChecks, CirclePlay } from "lucide-react";

export function Back({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const cls = compact ? "study-tab text-primary" : "plain";
  return canGoBack ? (
    <button className={cls} onClick={() => router.history.back()}>
      <ArrowLeft size={18} />
      Wstecz
    </button>
  ) : (
    <Link to="/" replace className={cls}>
      <ArrowLeft size={18} />
      Start
    </Link>
  );
}

const tabs = [
  { to: "/lekcje", label: "Lekcje", Icon: BookOpen },
  { to: "/filmy", label: "Filmy", Icon: CirclePlay },
  { to: "/wymagania", label: "Wymagania", Icon: ListChecks },
] as const;

export function StudyNav() {
  const path = useLocation({ select: (l) => l.pathname });
  const filtered = useLocation({ select: (l) => !!l.searchStr });
  return (
    <nav
      data-guide="study"
      aria-label="Materiały do nauki"
      className="sticky top-0 z-30 bg-background pt-[env(safe-area-inset-top)] -mt-[env(safe-area-inset-top)] py-1 border-b grid grid-cols-[.8fr_1fr_1fr_1.25fr] gap-1"
    >
      <Back compact />
      {tabs.map(({ to, label, Icon }) => {
        const active = path === to;
        return (
          <Link
            key={to}
            to={to}
            search={{}}
            className={
              "study-tab " + (active ? "bg-secondary text-primary" : "text-muted-foreground")
            }
            onClick={(e) => {
              if (active && !filtered && !e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                window.scrollTo(0, 0);
              }
            }}
          >
            <Icon size={18} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

const symbols = ["🔬", "🌱", "🦋", "🐟", "🧬", "🌍", "🫀", "📝"];
export function ModuleIcon({ number }: { number: number }) {
  return (
    <span
      aria-hidden
      className="grid place-items-center rounded-xl size-9 shrink-0 bg-secondary text-xl"
    >
      {symbols[number - 1]}
    </span>
  );
}
