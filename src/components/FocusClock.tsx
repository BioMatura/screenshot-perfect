import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { advance, displayTime, freshFocus, remaining, type Action, type Focus } from "@/lib/focus";
import { getData, saveFocus, useAppData } from "@/lib/store";
import {
  enableSound,
  ring,
  soundReady,
  playClock,
  stopClock,
  setVolume,
  playing,
  needsVolumeUpdate,
} from "@/lib/clockAudio";
import { Pause, Play } from "lucide-react";

const initial = freshFocus();
function useClockState() {
  const { data } = useAppData();
  const f = data.focus ?? initial;
  const [now, setNow] = useState(Date.now);
  const [audioOK, setAudioOK] = useState(soundReady);
  const [audioFailed, setAudioFailed] = useState(false);
  const active = f.timer.state === "running" || f.timer.state === "paused";
  const ms = remaining(f, now);
  function unlock(preview = false) {
    const state = getData().focus ?? initial;
    setAudioFailed(false);
    if (state.ticking && (preview || state.timer.state === "running")) {
      const end = state.timer.state === "running" ? state.timer.end : undefined;
      void playClock(state.sound ?? "clock", state.volume ?? 55, end).then((ok) => {
        if (ok === undefined) return;
        setAudioOK(ok);
        setAudioFailed(!ok);
      });
    }
    if (state.chime)
      void enableSound().then((ok) => {
        if (!state.ticking) {
          setAudioOK(ok);
          setAudioFailed(!ok);
        }
      });
  }
  function act(action: Action) {
    const time = Date.now(),
      state = getData().focus ?? initial;
    stopClock();
    setAudioFailed(false);
    setNow(time);
    saveFocus(advance(state, action, time));
    if (action === "start") unlock();
  }
  function settings(
    change: Partial<Pick<Focus, "minutes" | "plant" | "volume" | "sound" | "ticking" | "chime">>,
  ) {
    const state = getData().focus ?? initial;
    saveFocus({ ...state, ...change });
    if (change.ticking === false) {
      stopClock();
      setAudioFailed(false);
    } else if (
      change.ticking ||
      change.sound ||
      (change.volume !== undefined &&
        change.volume > 0 &&
        state.ticking &&
        (state.timer.state !== "running" || needsVolumeUpdate()))
    ) {
      unlock(true);
    } else if (change.chime) void enableSound();
  }
  useEffect(() => {
    setVolume(f.volume ?? 55);
  }, [f.volume]);
  useEffect(() => () => stopClock(), []);
  useEffect(() => {
    if (f.timer.state !== "running") return;
    const end = f.timer.end;

    let timeout: number;
    function sync() {
      clearTimeout(timeout);
      const time = Date.now();
      setNow(time);
      const state = getData().focus;
      if (state?.timer.state !== "running" || state.timer.end !== end) return;
      const left = end - time;
      if (left <= 0) {
        stopClock();
        saveFocus(advance(state, "expire", time));
        if (state.chime && left > -5000) ring();
        return;
      }
      setAudioOK(f.ticking ? playing() : soundReady());
      timeout = window.setTimeout(sync, document.hidden ? left : ((left - 1) % 1000) + 1);
    }
    sync();
    function restore() {
      sync();
      if (
        !document.hidden &&
        end > Date.now() &&
        (f.ticking ? !playing() : f.chime && !soundReady())
      )
        void unlock();
    }
    document.addEventListener("visibilitychange", restore);
    window.addEventListener("pageshow", restore);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", restore);
      window.removeEventListener("pageshow", restore);
    };
  }, [f.timer, f.ticking, f.chime]);
  return { f, act, settings, active, ms, time: displayTime(ms), audioOK, audioFailed, unlock };
}
const Clock = createContext<ReturnType<typeof useClockState> | null>(null);
export function FocusClock({ children }: { children: ReactNode }) {
  return <Clock.Provider value={useClockState()}>{children}</Clock.Provider>;
}
export function useClock() {
  return useContext(Clock)!;
}
export function ExerciseClock() {
  const { f, active, time, act } = useClock();
  if (!active) return null;
  const paused = f.timer.state === "paused";
  return (
    <button
      className="inline-flex min-h-11 items-center gap-1 text-xs tabular-nums text-primary"
      aria-label={(paused ? "Wznów" : "Wstrzymaj") + " skupienie " + time}
      onClick={() => act(paused ? "start" : "pause")}
    >
      {paused ? <Play size={14} /> : <Pause size={14} />}
      {time}
    </button>
  );
}
