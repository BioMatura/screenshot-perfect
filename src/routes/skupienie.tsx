import { useSwipe } from "@/hooks/useSwipe";
import { hapticsEnabled, nativeSwitch, vibrates } from "@/lib/haptics";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  AudioLines,
  ArrowLeftRight,
  Maximize,
  Minimize,
  Trees,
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
import { setVolume } from "@/lib/clockAudio";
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
  const { f, act, settings, active, time, ms, audioOK, audioFailed, unlock } = useClock();
  const [confirm, setConfirm] = useState(false);
  const [volume, draftVolume] = useState(f.volume ?? 55);
  function commitVolume() {
    if (volume !== (f.volume ?? 55)) settings({ volume });
  }
  const [minutes, draftMinutes] = useState(f.minutes);
  function setMinutes(value: number) {
    draftMinutes(value);
    settings({ minutes: value });
  }
  const plant = f.plant;
  const running = f.timer.state === "running",
    finished = f.timer.state === "finished";
  const { expanded, toggle, fallback } = useImmersive(running);
  const swipe = useSwipe<HTMLElement>(!active && !finished, 36, (direction) => {
    settings({ plant: (plant - direction + plants.length) % plants.length });
  });
  const today = todayStr();
  const [gardenOpen, showGarden] = useState(false);
  const { total, daily, counts } = useMemo(() => {
    const counts = plants.map(() => 0);
    let total = 0,
      daily = 0;
    for (const session of f.garden) {
      total += session.minutes;
      if (session.day === today) daily += session.minutes;
      counts[session.plant] = (counts[session.plant] ?? 0) + 1;
    }
    return { total, daily, counts };
  }, [f.garden, today]);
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
        <h1 className="text-xl whitespace-nowrap">Skupienie</h1>
        <button
          className="ml-auto flex whitespace-nowrap items-center gap-1.5 rounded-2xl bg-secondary px-2 min-h-10 text-xs font-semibold"
          aria-label={`Mój ogród, dzisiaj ${daily} min`}
          aria-haspopup="dialog"
          onClick={() => showGarden(true)}
        >
          <Trees size={17} /> <span className="hidden min-[360px]:inline">Dziś ·</span> {daily} min
        </button>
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
      <section
        ref={swipe}
        className="timer-panel overflow-hidden rounded-3xl border bg-card shadow-soft"
      >
        <div data-swipe={!active && !finished ? "tree" : undefined} className="zen-sky pt-3">
          <p className="text-center text-xs text-primary font-semibold">
            {finished
              ? "Drzewko trafiło do ogrodu!"
              : running
                ? "Drzewko rośnie"
                : active
                  ? "Pauza"
                  : "Czas skupienia"}
          </p>
          <div role="timer" className="clock-digits">
            {preview}
          </div>
          {!active && !finished && (
            <span className="tree-hint" aria-live="polite">
              <ArrowLeftRight size={14} aria-hidden />{" "}
              <span className="sr-only">{plants[plant]}. </span>Przesuń
            </span>
          )}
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
              <div
                data-swipe="plants"
                className="relative isolate grid grid-cols-3 rounded-2xl bg-background p-1"
              >
                <span
                  aria-hidden
                  className="plant-tab"
                  style={{ transform: "translateX(" + plant * 100 + "%)" }}
                />
                {plants.map((x, i) => (
                  <button
                    key={x}
                    aria-pressed={i === plant}
                    onClick={() => settings({ plant: i })}
                    className="min-h-10 rounded-xl text-sm font-medium aria-pressed:text-primary aria-pressed:font-semibold"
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
          <label
            key={key}
            className={`relative cursor-pointer flex items-center justify-center gap-1.5 rounded-2xl border text-xs font-semibold min-h-11 focus-within:ring-2 focus-within:ring-primary ${f[key] ? "bg-secondary" : "bg-card"}`}
          >
            <input
              type="checkbox"
              role="switch"
              checked={f[key]}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              {...(nativeSwitch && !vibrates && hapticsEnabled() ? { switch: "" } : {})}
              onChange={() => {
                if (key === "ticking" && !f.ticking && volume === 0) {
                  draftVolume(55);
                  settings({ ticking: true, volume: 55 });
                } else settings({ [key]: !f[key] });
              }}
            />
            {key === "ticking" ? <AudioLines size={16} /> : <Bell size={16} />}
            {key === "ticking" ? "Tykanie" : "Dzwonek"}
            <span
              className={`w-7 shrink-0 rounded-full p-0.5 ${f[key] ? "bg-primary" : "bg-muted-foreground"}`}
            >
              <span
                className={`block size-3 rounded-full bg-background transition-transform ${f[key] ? "translate-x-3" : ""}`}
              />
            </span>
          </label>
        ))}
      </div>
      {(running || audioFailed) && (f.ticking || f.chime) && !audioOK && (
        <button className="plain" onClick={() => unlock(true)}>
          <Volume2 size={17} />
          Dotknij, aby wznowić dźwięk
        </button>
      )}
      {f.ticking && (
        <div className="volume flex gap-2 items-center text-xs font-medium">
          {volume === 0 ? (
            <button
              className="min-h-10 text-primary font-semibold"
              onClick={() => {
                draftVolume(55);
                settings({ volume: 55 });
                void unlock(!running);
              }}
            >
              Włącz dźwięk
            </button>
          ) : running ? (
            <Volume2 size={17} />
          ) : (
            <button
              className="flex items-center gap-1 min-h-10 text-primary font-semibold"
              aria-label="Odsłuchaj tykanie"
              onClick={() => void unlock(true)}
            >
              <Volume2 size={17} /> Odsłuch
            </button>
          )}
          <input
            type="range"
            min="0"
            max="100"
            aria-label="Głośność tykania"
            value={volume}
            onChange={(event) => {
              const value = Number(event.target.value);
              draftVolume(value);
              setVolume(value);
            }}
            onPointerUp={commitVolume}
            onPointerCancel={commitVolume}
            onKeyUp={commitVolume}
            onBlur={commitVolume}
            className="min-w-0 flex-1 h-9 accent-primary"
          />
          <span className="tabular-nums">{volume}%</span>
        </div>
      )}
      <Modal
        open={gardenOpen}
        onClose={() => showGarden(false)}
        title="Mój ogród"
        description={
          f.garden.length
            ? `Drzewka: ${f.garden.length} · Łącznie ${total} min · Dzisiaj ${daily} min`
            : "Po ukończeniu pierwszej sesji pojawi się tu Twoje drzewko."
        }
      >
        {gardenOpen && f.garden.length > 0 && (
          <>
            <Grove garden={f.garden} />
            {f.garden.length > 12 && (
              <p className="text-center text-xs text-muted-foreground">
                Widok ostatnich 12 drzewek
              </p>
            )}
            <div className="flex justify-around text-sm">
              {plants.map((x, i) => (
                <span key={x}>
                  {x} · {counts[i]}
                </span>
              ))}
            </div>
          </>
        )}
        <Button onClick={() => showGarden(false)}>Wróć do licznika</Button>
      </Modal>
      {expanded && fallback && !active && (
        <p className="text-xs text-center text-muted-foreground">
          Przeglądarka zachowała swoje paski. Na iPhonie otwórz stronę w Safari i wybierz Udostępnij
          → Dodaj do ekranu początkowego.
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
