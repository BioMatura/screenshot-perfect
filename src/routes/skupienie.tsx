import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  AudioLines,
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
    <div className="stack gap-3 max-w-md mx-auto">
      <header className="row justify-between">
        <h1 className="text-2xl">Skupienie</h1>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
          Dziś · {daily} min
        </span>
      </header>
      <section className="overflow-hidden rounded-3xl border bg-card shadow-soft">
        <div className="bg-gradient-to-b from-secondary to-card pt-3">
          <p className="text-center text-xs text-primary font-semibold">
            {finished
              ? "Drzewko trafiło do ogrodu!"
              : running
                ? "Drzewko rośnie"
                : active
                  ? "Pauza"
                  : "Wybierz czas i posadź drzewko"}
          </p>
          <div
            role="timer"
            className="text-center text-[2.8rem] leading-tight font-semibold tracking-tight tabular-nums"
          >
            {preview}
          </div>
          <div className="relative overflow-hidden">
            <Landscape plant={choice} progress={finished ? 1 : active ? progress : 0.76} />
          </div>
        </div>
        <div className="p-3.5 space-y-3">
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
                <Link to="/lekcje" className="plain">
                  <BookOpen size={16} />
                  Do lekcji
                </Link>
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
      <div className="grid grid-cols-2 gap-2">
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
      <section className="rounded-2xl border bg-card p-3.5">
        <div className="row justify-between">
          <h2 className="text-lg">Mój ogród</h2>
          <span className="text-xs font-medium">
            {f.garden.length} <Sprout className="inline" size={16} aria-label="drzewka" /> · {total}{" "}
            min
          </span>
        </div>
        {f.garden.length ? (
          <>
            <Grove garden={f.garden} />
            <p className="text-xs text-muted-foreground">
              {f.garden.length > 12 ? "Ostatnie 12 drzewek · " : ""}
              {plants
                .map((x, i) => x + " " + f.garden.filter((s) => s.plant === i).length)
                .join(" · ")}
            </p>
          </>
        ) : (
          <p className="hint mt-1">Po każdej ukończonej sesji wyrośnie tu jedno drzewko.</p>
        )}
      </section>
      <p className="text-xs text-muted-foreground">
        Po ukryciu strony lub zablokowaniu telefonu czas nadal płynie, ale dźwięk może się
        zatrzymać.
      </p>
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
