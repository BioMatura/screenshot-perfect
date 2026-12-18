import { todayStr } from "./logic";

export const plants = ["Dąb", "Świerk", "Wiśnia"];
type Session = { topic?: number | undefined; day: string; minutes: number; plant: number };
export type Focus = {
  topic?: number | undefined;
  minutes: number;
  plant: number;
  ticking: boolean; // Background enabled (legacy backup key)
  sound?: "rain" | "clock";
  volume?: number;
  chime: boolean;
  timer:
    | { state: "idle" | "finished" }
    | { state: "running"; end: number }
    | { state: "paused"; left: number };
  garden: Session[];
};
export function freshFocus(): Focus {
  return {
    minutes: 25,
    plant: 0,
    ticking: false,
    sound: "rain",
    chime: true,
    timer: { state: "idle" },
    garden: [],
  };
}
export function validFocus(raw: unknown): raw is Focus {
  const f = raw as Focus | undefined;
  const topic = (n?: number) => n === undefined || (Number.isSafeInteger(n) && n > 0);
  const duration = (n: number) => Number.isInteger(n) && n >= 1 && n <= 120;
  const species = (n: number) => Number.isInteger(n) && n >= 0 && n < plants.length;
  if (
    !f ||
    !topic(f.topic) ||
    (f.volume !== undefined && (!Number.isInteger(f.volume) || f.volume < 0 || f.volume > 100)) ||
    (f.sound !== undefined && f.sound !== "rain" && f.sound !== "clock") ||
    !duration(f.minutes) ||
    !species(f.plant) ||
    typeof f.ticking !== "boolean" ||
    typeof f.chime !== "boolean" ||
    !Array.isArray(f.garden) ||
    !f.garden.every(
      (s) =>
        s &&
        topic(s.topic) &&
        duration(s.minutes) &&
        species(s.plant) &&
        typeof s.day === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(s.day),
    )
  )
    return false;
  const t = f.timer;
  switch (t?.state) {
    case "running":
      return Number.isSafeInteger(t.end) && t.end > 0 && t.end < 8640000000000000;
    case "paused":
      return Number.isSafeInteger(t.left) && t.left > 0 && t.left <= f.minutes * 60000;
    case "finished":
      return f.garden.length > 0;
    case "idle":
      return true;
    default:
      return false;
  }
}
export function remaining(f: Focus, now: number) {
  const total = f.minutes * 60000,
    t = f.timer;
  if (t.state === "paused") return t.left;
  if (t.state === "running") return Math.max(0, Math.min(total, t.end - now));
  return t.state === "finished" ? 0 : total;
}
export function displayTime(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
}
export type Action = "start" | "pause" | "reset" | "expire";
export function advance(f: Focus, action: Action, now: number): Focus {
  const t = f.timer;
  if (t.state === "running" && t.end <= now) {
    const session = {
      ...(f.topic ? { topic: f.topic } : {}),
      day: todayStr(new Date(t.end)),
      minutes: f.minutes,
      plant: f.plant,
    };
    return { ...f, timer: { state: "finished" }, garden: [...f.garden, session] };
  }
  if (action === "reset") return { ...f, timer: { state: "idle" } };
  if (action === "start" && (t.state === "idle" || t.state === "paused"))
    return { ...f, timer: { state: "running", end: now + remaining(f, now) } };
  if (action === "pause" && t.state === "running")
    return { ...f, timer: { state: "paused", left: remaining(f, now) } };
  return f;
}
