import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { advance, displayTime, freshFocus, remaining, type Action, type Focus } from "@/lib/focus";
import { getData, saveFocus, useAppData } from "@/lib/store";
import { enableSound, ring, soundReady, playClock, stopClock, setVolume } from "@/lib/clockAudio";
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
  async function unlock(preview = false) {
    const ok = await enableSound();
    setAudioOK(ok);
    setAudioFailed(!ok);
    if (ok) {
      const state = getData().focus ?? initial;
      setVolume(state.volume ?? 55);
      if (preview && state.ticking && state.timer.state !== "running") playClock(state.sound);
    }
  }
  function act(action: Action) {
    const time = Date.now(),
      state = getData().focus ?? initial;
    stopClock();
    if (action === "start" && (state.chime || state.ticking)) void unlock();
    setNow(time);
    saveFocus(advance(state, action, time));
  }
  function settings(
    change: Partial<Pick<Focus, "minutes" | "plant" | "volume" | "sound" | "ticking" | "chime">>,
  ) {
    const state = getData().focus ?? initial;
    if (change.ticking === false) stopClock();
    if (change.ticking || change.chime || change.sound)
      void unlock(!!(change.ticking || change.sound));
    saveFocus({ ...state, ...change });
  }
  useEffect(() => {
    setVolume(f.volume ?? 55);
  }, [f.volume, audioOK]);
  useEffect(() => {
    if (f.timer.state !== "running" || !f.ticking || !audioOK) return;
    const end = f.timer.end;
    return playClock(f.sound, end);
  }, [f.timer, f.ticking, f.sound, audioOK]);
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
        saveFocus(advance(state, "expire", time));
        if (state.chime && left > -5000) ring();
        return;
      }
      setAudioOK(soundReady());
      timeout = window.setTimeout(sync, document.hidden ? left : ((left - 1) % 1000) + 1);
    }
    sync();
    function restore() {
      sync();
      if (!document.hidden && end > Date.now() && (f.ticking || f.chime) && !soundReady())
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
