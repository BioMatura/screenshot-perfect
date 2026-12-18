import { Reveal } from "@/components/Reveal";
import { Dial } from "@/components/Dial";
import { Emoji } from "@/components/Emoji";
import { PlantPicker } from "@/components/PlantPicker";
import { useSwipe } from "@/hooks/useSwipe";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Clock3,
  CloudRain,
  VolumeX,
  BellOff,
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
import { adjustVolume, hasPlayback } from "@/lib/clockAudio";
import { useImmersive } from "@/hooks/useImmersive";
import { useClock } from "@/components/FocusClock";
import { Landscape, Grove } from "@/components/Garden";
import { Button, Modal, ProgressBar } from "@/components/ui-kit";
import { pageHead } from "@/lib/head";
import { textbook, byNumber } from "@/lib/textbook";
import { plants } from "@/lib/focus";
import { todayStr } from "@/lib/logic";

export const Route = createFileRoute("/skupienie")({
  component: FocusPage,
  head: () => pageHead("/skupienie"),
});

function FocusPage() {
  const { f, act, settings, active, time, ms, audioOK, audioFailed, unlock } = useClock();
  const [confirm, setConfirm] = useState(false);
  const [volume, draftVolume] = useState(f.volume ?? 55);
  // Native change fires when the slider is committed, including touch and assistive controls.
  function bindVolume(input: HTMLInputElement | null) {
    if (!input) return;
    function commit() {
      if (!input) return;
      const value = input.valueAsNumber;
      draftVolume(value);
      settings({ volume: value });
    }
    input.addEventListener("change", commit);
    return () => input.removeEventListener("change", commit);
  }
  const [minutes, draftMinutes] = useState(f.minutes);
  function setMinutes(value: number) {
    draftMinutes(value);
    settings({ minutes: value });
  }
  const plant = f.plant;
  const rain = f.ticking && f.sound === "rain";
  const running = f.timer.state === "running",
    finished = f.timer.state === "finished";
  const { expanded, toggle, fallback } = useImmersive(running);
  const [slide, setSlide] = useState(0);
  const swipe = useSwipe<HTMLElement>(!active && !finished, 36, (direction) => {
    setSlide(direction);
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

  const start = () => {
    setConfirm(false);
    if (!active) settings({ plant, minutes });
    act(running ? "pause" : "start");
  };
  return (
    <div
      data-weather={rain ? "rain" : "clear"}
      className={`zen stack gap-3 max-w-md mx-auto ${expanded ? "immersive" : ""} ${active || finished ? "in-session" : ""}`}
    >
      <header data-guide="focusTools" className="row justify-between">
        <h1 className="text-xl whitespace-nowrap">
          <Emoji>🌳</Emoji> Skupienie
        </h1>
        <button
          className="ml-auto flex whitespace-nowrap items-center gap-1.5 rounded-2xl bg-secondary px-2 min-h-10 text-xs font-semibold"
          aria-label={`Dziś · ${daily} min – Mój ogród`}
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
        <div data-guide="clock" className="zen-sky pt-3">
          {active || finished ? (
            <>
              <p className="text-center text-xs text-primary font-semibold">
                {finished ? "Drzewko trafiło do ogrodu!" : running ? "Drzewko rośnie" : "Pauza"}
              </p>
              <div role="timer" className="clock-digits">
                {time}
              </div>
            </>
          ) : (
            <Dial value={minutes} onChange={draftMinutes} onCommit={setMinutes} />
          )}
          <div
            className="clock-picture"
            data-slide={slide}
            data-swipe={!active && !finished ? "tree" : undefined}
          >
            <Landscape
              preview={!active && !finished}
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
              <PlantPicker
                plant={plant}
                onSelect={(index) => {
                  setSlide(0);
                  settings({ plant: index });
                }}
              />
              <div className="minute-options flex justify-between gap-1">
                <button
                  className="stamp"
                  aria-label="Odejmij minutę"
                  disabled={minutes <= 1}
                  onClick={() => setMinutes(minutes - 1)}
                >
                  <Minus size={17} />
                </button>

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
                <button
                  className="stamp"
                  aria-label="Dodaj minutę"
                  disabled={minutes >= 120}
                  onClick={() => setMinutes(minutes + 1)}
                >
                  <Plus size={17} />
                </button>
              </div>
            </>
          )}
          {!active && !finished ? (
            <select
              aria-label="Temat sesji"
              className="field text-sm py-2 truncate"
              value={f.topic ?? ""}
              onChange={(e) => settings({ topic: Number(e.target.value) || undefined })}
            >
              <option value="">Bez tematu · wybierz temat sesji</option>
              {textbook.map((g) => (
                <optgroup key={g.number} label={g.label + " · " + g.title}>
                  {g.topics.map((t) => (
                    <option key={t.num} value={t.num}>
                      {t.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          ) : (
            f.topic && <p className="text-sm text-center">{byNumber.get(f.topic)?.title}</p>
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
      <section
        data-guide="sound"
        aria-label="Dźwięki sesji"
        className="rounded-3xl border bg-card p-1.5 shadow-sm"
      >
        <div className="flex items-center gap-1">
          <div role="group" aria-label="Dźwięk tła" className="grid flex-1 grid-cols-3 gap-1">
            {(
              [
                ["off", "Cisza", VolumeX],
                ["rain", "Deszcz", CloudRain],
                ["clock", "Tykanie", Clock3],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                aria-pressed={id === (f.ticking ? (f.sound ?? "clock") : "off")}
                className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-[1.1rem] text-xs font-semibold text-muted-foreground transition-colors duration-300 aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                onClick={() => {
                  if (id === "off") return settings({ ticking: false });
                  const level = volume || 55;
                  draftVolume(level);
                  settings({ ticking: true, sound: id, volume: level });
                }}
              >
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>
          <div className="h-8 border-l" />
          <button
            role="switch"
            aria-checked={f.chime}
            aria-label="Dzwonek na koniec sesji"
            onClick={() => settings({ chime: !f.chime })}
            className="flex w-1/4 min-h-14 flex-col items-center justify-center gap-1 rounded-[1.1rem] text-xs font-semibold text-muted-foreground transition-colors aria-checked:text-primary"
          >
            {f.chime ? <Bell size={20} /> : <BellOff size={20} />}
            Dzwonek
          </button>
        </div>
        {(running || audioFailed) && (f.ticking || f.chime) && !audioOK && (
          <button className="plain" onClick={() => unlock(true)}>
            <Volume2 size={17} />
            Dotknij, aby wznowić dźwięk
          </button>
        )}
        <Reveal open={f.ticking}>
          <div className="volume mx-2 mt-1 border-t pt-1 flex gap-3 items-center text-xs font-medium">
            <div className={running ? "w-10 shrink-0" : "w-[5.25rem] shrink-0"}>
              {volume === 0 ? (
                <button
                  aria-label="Włącz dźwięk"
                  className="min-h-10 text-primary font-semibold flex items-center gap-1"
                  onClick={() => {
                    draftVolume(55);
                    settings({ ticking: true, volume: 55 });
                  }}
                >
                  <VolumeX size={17} />
                  {!running && "Włącz"}
                </button>
              ) : running ? (
                <Volume2 size={17} />
              ) : (
                <button
                  className="flex items-center gap-1 min-h-10 text-primary font-semibold"
                  aria-label="Odsłuchaj dźwięk tła"
                  onClick={() => void unlock(true)}
                >
                  <Volume2 size={17} /> Odsłuch
                </button>
              )}
            </div>
            <input
              type="range"
              min="0"
              max="100"
              aria-label="Głośność tła"
              value={volume}
              onChange={(event) => {
                const value = Number(event.target.value);
                draftVolume(value);
                adjustVolume(value);
              }}
              onPointerDown={() => {
                if (!hasPlayback() && volume > 0) unlock(true);
                adjustVolume(volume);
              }}
              ref={bindVolume}
              aria-valuetext={volume + "%"}
              style={{
                backgroundImage: `linear-gradient(to right, var(--primary) ${volume}%, var(--secondary) ${volume}%)`,
              }}
              className="sound-level min-w-0 flex-1 h-11 touch-none cursor-pointer"
            />
            <span className="w-10 text-right tabular-nums">{volume}%</span>
          </div>
        </Reveal>
      </section>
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
        {f.garden.length > 0 && (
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
