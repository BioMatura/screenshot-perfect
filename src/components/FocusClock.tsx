import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { advance, displayTime, freshFocus, remaining, type Action, type Focus } from "@/lib/focus";
import { getData, saveFocus, useAppData } from "@/lib/store";
import { enableSound, ring, soundReady, tick } from "@/lib/clockAudio";
import { Pause, Play } from "lucide-react";

const initial = freshFocus();
function useClockState() {
  const { data } = useAppData();
  const f = data.focus ?? initial;
  const [now, setNow] = useState(Date.now);
  const [audioOK, setAudioOK] = useState(soundReady);
  const active = f.timer.state === "running" || f.timer.state === "paused";
  const ms = remaining(f, now);
  async function unlock(preview = false) {
    const ok = await enableSound();
    setAudioOK(ok);
    if (preview && ok) tick(0);
  }
  function act(action: Action) {
    const time = Date.now(),
      state = getData().focus ?? initial;
    if (action === "start" && (state.chime || state.ticking)) void unlock();
    setNow(time);
    saveFocus(advance(state, action, time));
  }
  function settings(change: Partial<Pick<Focus, "minutes" | "plant" | "ticking" | "chime">>) {
    const state = getData().focus ?? initial;
    if (change.ticking || change.chime) void unlock(!!change.ticking);
    saveFocus({ ...state, ...change });
  }
  useEffect(() => {
    if (f.timer.state !== "running") return;
    const end = f.timer.end;
    let last = Math.ceil((end - Date.now()) / 1000);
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
      const second = Math.ceil(left / 1000);
      if (second !== last && state.ticking) tick(second);
      last = second;
      setAudioOK(soundReady());
      timeout = window.setTimeout(sync, ((left - 1) % 1000) + 1);
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [f.timer]);
  return { f, act, settings, active, ms, time: displayTime(ms), audioOK, unlock };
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
