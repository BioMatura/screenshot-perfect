import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  AudioLines,
  Maximize,
  Minimize,
  ChevronDown,
  Bell,
  Play,
  Pause,
  Square,
  Sprout,
  BookOpen,
  Minus,
  Plus,
  Volume2,
} from "lucide-react";
import { useImmersive } from "@/hooks/useImmersive";
import { useClock } from "@/components/FocusClock";
import { Landscape, Grove } from "@/components/Garden";
import { Button, Modal, ProgressBar } from "@/components/ui-kit";
import { pageHead } from "@/lib/head";
import { plants } from "@/lib/focus";
import { todayStr } from "@/lib/logic";

export const Route = createFileRoute("/skupienie")({
  component: FocusPage,
  head: () => pageHead("Skupienie", "Minutnik i Twój ogród nauki"),
});

function FocusPage() {
  const { f, act, settings, active, time, ms, audioOK, unlock } = useClock();
  const [confirm, setConfirm] = useState(false);
  const [minutes, draftMinutes] = useState(f.minutes);
  function setMinutes(value: number) {
    draftMinutes(value);
    settings({ minutes: value });
  }
  const plant = f.plant;
  const running = f.timer.state === "running",
    finished = f.timer.state === "finished";
  const { expanded, toggle, fallback } = useImmersive(running);
  const today = todayStr();
  const total = f.garden.reduce((sum, s) => sum + s.minutes, 0);
  const daily = f.garden.reduce((sum, s) => (s.day === today ? sum + s.minutes : sum), 0);
  const progress = 1 - ms / (f.minutes * 60000);
  const choice = active || finished ? f.plant : plant;
  const preview = active || finished ? time : String(minutes).padStart(2, "0") + ":00";
  const start = () => {
    setConfirm(false);
    if (!active) settings({ plant, minutes });
    act(running ? "pause" : "start");
  };
  return (
    <div
      className={`zen stack gap-3 max-w-md mx-auto ${expanded ? "immersive" : ""} ${active || finished ? "in-session" : ""}`}
    >
      <header className="row justify-between">
        <h1 className="text-xl">Skupienie</h1>
        <span className="ml-auto rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
          Dziś · {daily} min
        </span>
        <button
          type="button"
          className="stamp"
          aria-label={expanded ? "Zamknij pełny ekran" : "Pełny ekran"}
          title={expanded ? "Zamknij pełny ekran" : "Pełny ekran"}
          onClick={() => void toggle()}
        >
          {expanded ? <Minimize size={19} /> : <Maximize size={19} />}
        </button>
      </header>
      <section className="timer-panel overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="zen-sky pt-3">
          <p className="text-center text-xs text-primary font-semibold">
            {finished
              ? "Drzewko trafiło do ogrodu!"
              : running
                ? "Drzewko rośnie"
                : active
                  ? "Pauza"
                  : "Wybierz czas i posadź drzewko"}
          </p>
          <div role="timer" className="clock-digits">
            {preview}
          </div>
          <div className="clock-picture">
            <Landscape
              paused={active && !running}
              plant={choice}
              progress={finished ? 1 : active ? progress : 0.84}
            />
          </div>
        </div>
        <div className="clock-controls p-3 space-y-2">
          {active ? (
            <>
              <ProgressBar
                label="Czas skupienia"
                value={f.minutes * 60000 - ms}
                max={f.minutes * 60000}
              />
              <div className="flex items-center justify-between text-sm font-medium">
                <span>
                  {plants[choice]} · {f.minutes} min
                </span>
                {!expanded && (
                  <Link to="/lekcje" className="plain">
                    <BookOpen size={16} />
                    Do lekcji
                  </Link>
                )}
              </div>
            </>
          ) : finished ? (
            <p role="status" className="text-center font-semibold">
              {plants[choice]} · {f.minutes} min skupienia
            </p>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-background p-1">
                {plants.map((x, i) => (
                  <button
                    key={x}
                    aria-pressed={i === plant}
                    onClick={() => settings({ plant: i })}
                    className="min-h-10 rounded-xl text-sm font-medium aria-pressed:bg-secondary aria-pressed:text-primary"
                  >
                    {x}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="stamp"
                  aria-label="Odejmij minutę"
                  disabled={minutes <= 1}
                  onClick={() => setMinutes(minutes - 1)}
                >
                  <Minus size={17} />
                </button>
                <input
                  aria-label="Czas skupienia w minutach"
                  type="range"
                  min="1"
                  max="120"
                  value={minutes}
                  onChange={(e) => draftMinutes(Number(e.target.value))}
                  onBlur={(e) => settings({ minutes: Number(e.target.value) })}
                  onPointerUp={(e) => settings({ minutes: Number(e.currentTarget.value) })}
                  className="h-10 min-w-0 flex-1 accent-primary"
                />
                <button
                  className="stamp"
                  aria-label="Dodaj minutę"
                  disabled={minutes >= 120}
                  onClick={() => setMinutes(minutes + 1)}
                >
                  <Plus size={17} />
                </button>
              </div>
              <div className="flex justify-between gap-1">
                {[10, 25, 45, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMinutes(m)}
                    aria-pressed={m === minutes}
                    className="rounded-xl flex-1 min-h-10 text-xs border font-medium aria-pressed:bg-secondary aria-pressed:border-primary"
                  >
                    {m} min
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="flex gap-2">
            {finished ? (
              <Button className="flex-1" onClick={() => act("reset")}>
                <Sprout />
                Kolejna sesja
              </Button>
            ) : (
              <Button className="flex-1" onClick={start}>
                {running ? <Pause size={18} /> : <Play size={18} />}
                {running ? "Pauza" : active ? "Wznów" : "Rozpocznij sesję"}
              </Button>
            )}
            {active && (
              <Button
                variant="outline"
                aria-label="Przerwij sesję"
                onClick={() => setConfirm(true)}
              >
                <Square size={17} />
              </Button>
            )}
          </div>
        </div>
      </section>
      <div className="sound-toggle grid grid-cols-2 gap-2">
        {(["ticking", "chime"] as const).map((key) => (
          <button
            key={key}
            role="switch"
            aria-checked={f[key]}
            className="flex items-center justify-center gap-1.5 rounded-2xl border bg-card text-xs font-semibold min-h-11 aria-checked:bg-secondary"
            onClick={() => settings({ [key]: !f[key] })}
          >
            {key === "ticking" ? <AudioLines size={16} /> : <Bell size={16} />}
            {key === "ticking" ? "Tykanie" : "Dzwonek"}
            <span
              className={`w-7 shrink-0 rounded-full p-0.5 ${f[key] ? "bg-primary" : "bg-muted-foreground"}`}
            >
              <span
                className={`block size-3 rounded-full bg-background transition-transform ${f[key] ? "translate-x-3" : ""}`}
              />
            </span>
          </button>
        ))}
      </div>
      {running && (f.ticking || f.chime) && !audioOK && (
        <button className="plain" onClick={() => unlock(true)}>
          <Volume2 size={17} />
          Dotknij, aby wznowić dźwięk
        </button>
      )}
      {f.ticking && (
        <label className="volume flex gap-3 items-center text-xs font-medium">
          <Volume2 size={17} />
          Tykanie
          <input
            type="range"
            min="0"
            max="100"
            aria-label="Głośność tykania"
            value={f.volume ?? 55}
            onChange={(event) => settings({ volume: Number(event.target.value) })}
            className="min-w-0 flex-1 h-9 accent-primary"
          />
          <span className="tabular-nums">{f.volume ?? 55}%</span>
        </label>
      )}
      {!expanded && !active && f.garden.length > 0 && (
        <details className="group rounded-2xl bg-card border px-3">
          <summary className="flex items-center min-h-11 gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <Sprout size={17} />
            Mój ogród
            <span className="ml-auto text-xs">
              {f.garden.length} szt. · {total} min
            </span>
            <ChevronDown size={16} className="group-open:rotate-180" />
          </summary>
          <Grove garden={f.garden} />
          <p className="text-xs text-muted-foreground pb-3">
            {f.garden.length > 12 ? "Ostatnie 12 drzewek. Łącznie: " : ""}
            {plants
              .map((x, i) => x + " " + f.garden.filter((s) => s.plant === i).length)
              .join(" · ")}
          </p>
        </details>
      )}
      {expanded && fallback && !active && (
        <p className="text-xs text-center text-muted-foreground">
          Przeglądarka zachowała swoje paski. Na iPhonie otwórz stronę w Safari i wybierz Udostępnij
          → Dodaj do ekranu początkowego.
        </p>
      )}
      {!expanded && (
        <p className="text-xs text-muted-foreground text-center">
          Po zablokowaniu telefonu dźwięk może się zatrzymać.
        </p>
      )}
      <Modal
        open={confirm && active}
        onClose={() => setConfirm(false)}
        title="Przerwać sesję?"
        description="Nieukończona sesja nie doda drzewka ani minut do ogrodu."
      >
        <Button onClick={() => setConfirm(false)}>Wróć do sesji</Button>
        <Button
          variant="danger"
          onClick={() => {
            act("reset");
            setConfirm(false);
          }}
        >
          Przerwij
        </Button>
      </Modal>
    </div>
  );
}
